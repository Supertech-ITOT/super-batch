package com.supertech.superbatch.report.service.impl;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.common.exception.ResourceNotFoundException;
import com.supertech.superbatch.plant.tag.entity.Tag;
import com.supertech.superbatch.plant.tag.enums.TagDataType;
import com.supertech.superbatch.plant.tag.repository.TagRepository;
import com.supertech.superbatch.plant.taglog.entity.TagLog;
import com.supertech.superbatch.plant.taglog.repository.TagLogRepository;
import com.supertech.superbatch.report.dto.ConsumptionReportRequest;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse.ConsumptionBucket;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse.ConsumptionPeriodRow;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse.ConsumptionSummary;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse.TagConsumptionSeries;
import com.supertech.superbatch.report.dto.ConsumptionSampleSeedRequest;
import com.supertech.superbatch.report.dto.ConsumptionSampleSeedResponse;
import com.supertech.superbatch.report.enums.ConsumptionCalculationMode;
import com.supertech.superbatch.report.enums.ConsumptionGranularity;
import com.supertech.superbatch.report.helper.ConsumptionCalculator;
import com.supertech.superbatch.report.helper.ConsumptionCalculator.ParseResult;
import com.supertech.superbatch.report.helper.ConsumptionPeriodBucketer;
import com.supertech.superbatch.report.helper.ConsumptionPeriodBucketer.PeriodBucketDef;
import com.supertech.superbatch.report.helper.ConsumptionSampleSeeder;
import com.supertech.superbatch.report.service.ConsumptionReportService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ConsumptionReportServiceImpl implements ConsumptionReportService {

    private static final Set<TagDataType> ALLOWED_TYPES = EnumSet.of(
            TagDataType.DOUBLE,
            TagDataType.FLOAT,
            TagDataType.INTEGER);

    private final TagRepository tagRepository;
    private final TagLogRepository tagLogRepository;
    private final ConsumptionSampleSeeder sampleSeeder;

    @Override
    @Transactional(readOnly = true)
    public ConsumptionReportResponse generateConsumptionReport(ConsumptionReportRequest req) {
        if (req.getTagIds() == null || req.getTagIds().isEmpty()) {
            throw new BadRequestException("At least one tag must be selected");
        }
        if (req.getEndDate().isBefore(req.getStartDate())) {
            throw new BadRequestException("End date must be on or after start date");
        }

        ConsumptionGranularity granularity = req.getGranularity() != null ? req.getGranularity() : ConsumptionGranularity.DAILY;
        ConsumptionCalculationMode mode = req.getCalculationMode() != null ? req.getCalculationMode() : ConsumptionCalculationMode.TOTALIZER;
        boolean includePrev = Boolean.TRUE.equals(req.getIncludePreviousPeriod());
        boolean goodOnly = Boolean.TRUE.equals(req.getGoodQualityOnly());
        int dayStartHour = req.getDayStartHour() != null ? Math.max(0, Math.min(23, req.getDayStartHour())) : 7;

        long totalDays = ChronoUnit.DAYS.between(req.getStartDate(), req.getEndDate()) + 1;
        if (granularity == ConsumptionGranularity.HOURLY && totalDays > 7) {
            throw new BadRequestException("Hourly granularity supports a maximum range of 7 days");
        }

        List<Long> ids = req.getTagIds().stream().distinct().toList();
        List<Tag> tags = fetchOrderedTags(ids);
        if (tags.stream().anyMatch(t -> !ALLOWED_TYPES.contains(t.getDataType()))) {
            throw new BadRequestException("Consumption report only supports DOUBLE, FLOAT, and INTEGER data type tags");
        }

        LocalDate prevStart = req.getStartDate().minusDays(totalDays);
        LocalDate prevEnd = req.getStartDate().minusDays(1);

        Map<Long, List<TagLog>> currByTag = tagLogRepository
                .findByTagIdInAndLoggedAtBetweenOrderByLoggedAtAsc(
                        ids,
                        ConsumptionPeriodBucketer.rangeStart(req.getStartDate(), dayStartHour),
                        ConsumptionPeriodBucketer.rangeEnd(req.getEndDate(), dayStartHour))
                .stream().collect(Collectors.groupingBy(l -> l.getTag().getId()));
        Map<Long, List<TagLog>> prevByTag = includePrev
                ? tagLogRepository.findByTagIdInAndLoggedAtBetweenOrderByLoggedAtAsc(
                        ids,
                        ConsumptionPeriodBucketer.rangeStart(prevStart, dayStartHour),
                        ConsumptionPeriodBucketer.rangeEnd(prevEnd, dayStartHour))
                        .stream().collect(Collectors.groupingBy(l -> l.getTag().getId()))
                : Map.of();

        List<PeriodBucketDef> currDefs = ConsumptionPeriodBucketer.build(req.getStartDate(), req.getEndDate(), granularity, dayStartHour);
        List<PeriodBucketDef> prevDefs = includePrev ? ConsumptionPeriodBucketer.build(prevStart, prevEnd, granularity, dayStartHour) : List.of();

        List<TagConsumptionSeries> series = new ArrayList<>();
        int badTotal = 0;
        int skippedTotal = 0;

        for (Tag tag : tags) {
            ParseResult currParsed = ConsumptionCalculator.parseLogs(currByTag.getOrDefault(tag.getId(), List.of()), goodOnly);
            ParseResult prevParsed = ConsumptionCalculator.parseLogs(prevByTag.getOrDefault(tag.getId(), List.of()), goodOnly);
            badTotal += currParsed.badQualityCount();
            skippedTotal += currParsed.skippedCount();

            List<ConsumptionBucket> buckets = ConsumptionCalculator.computeBuckets(currDefs, currParsed.logs(), mode, req.getCostPerUnit(), req.getTargetPerPeriod());
            List<ConsumptionBucket> prevBuckets = includePrev ? ConsumptionCalculator.computeBuckets(prevDefs, prevParsed.logs(), mode, null, null) : List.of();
            series.add(buildSeries(tag, buckets, prevBuckets, currParsed.badQualityCount(), includePrev, req.getCostPerUnit()));
        }

        double grandTotal = series.stream().mapToDouble(TagConsumptionSeries::getTotalConsumption).sum();
        series.forEach(s -> s.setSharePercent(grandTotal > 0 ? ConsumptionCalculator.round((s.getTotalConsumption() / grandTotal) * 100.0) : 0.0));

        List<ConsumptionPeriodRow> rows = buildPeriodRows(currDefs, series, grandTotal, includePrev, req.getCostPerUnit(), req.getTargetPerPeriod());
        ConsumptionSummary summary = buildSummary(series, rows, grandTotal, includePrev, req.getCostPerUnit(), badTotal, skippedTotal);

        return ConsumptionReportResponse.builder()
                .startDate(req.getStartDate()).endDate(req.getEndDate()).totalDays(totalDays)
                .previousPeriodStart(includePrev ? prevStart : null).previousPeriodEnd(includePrev ? prevEnd : null)
                .granularity(granularity).calculationMode(mode)
                .unit(req.getUnit() != null && !req.getUnit().isBlank() ? req.getUnit().trim() : null)
                .costPerUnit(req.getCostPerUnit()).targetPerPeriod(req.getTargetPerPeriod()).goodQualityOnly(goodOnly).dayStartHour(dayStartHour)
                .summary(summary).tags(series).rows(rows)
                .build();
    }

    @Override
    @Transactional
    public ConsumptionSampleSeedResponse seedSampleTagLogs(ConsumptionSampleSeedRequest req) {
        List<Tag> tags = fetchOrderedTags(req.getTagIds().stream().distinct().toList());
        return sampleSeeder.seed(
                tags,
                req.getDays() != null ? req.getDays() : 60,
                req.getReadingsPerDay() != null ? req.getReadingsPerDay() : 24,
                req.getCalculationMode() != null ? req.getCalculationMode() : ConsumptionCalculationMode.TOTALIZER,
                Boolean.TRUE.equals(req.getReplaceExisting()));
    }

    private List<Tag> fetchOrderedTags(List<Long> ids) {
        Map<Long, Tag> map = tagRepository.findAllById(ids).stream().collect(Collectors.toMap(Tag::getId, t -> t));
        if (map.isEmpty()) {
            throw new ResourceNotFoundException("No matching tags found for the provided IDs");
        }
        return ids.stream().filter(map::containsKey).map(map::get).toList();
    }

    private TagConsumptionSeries buildSeries(
            Tag tag, List<ConsumptionBucket> buckets, List<ConsumptionBucket> prevBuckets,
            int badCount, boolean includePrev, Double costPerUnit) {
        double total = buckets.stream().mapToDouble(ConsumptionBucket::getConsumption).sum();
        Double prevTotal = includePrev ? ConsumptionCalculator.round(prevBuckets.stream().mapToDouble(ConsumptionBucket::getConsumption).sum()) : null;
        double avg = buckets.isEmpty() ? 0.0 : total / buckets.size();
        for (int i = 0; i < buckets.size(); i++) {
            ConsumptionBucket b = buckets.get(i);
            if (includePrev && i < prevBuckets.size()) {
                b.setPreviousConsumption(ConsumptionCalculator.round(prevBuckets.get(i).getConsumption()));
                b.setChangePercent(ConsumptionCalculator.changePercent(b.getConsumption(), prevBuckets.get(i).getConsumption()));
            }
            b.setSharePercent(total > 0 ? ConsumptionCalculator.round((b.getConsumption() / total) * 100.0) : 0.0);
            b.setVarianceFromAverage(ConsumptionCalculator.round(b.getConsumption() - avg));
        }
        ConsumptionBucket peak = buckets.stream().max(Comparator.comparingDouble(ConsumptionBucket::getConsumption)).orElse(null);
        ConsumptionBucket min = buckets.stream().min(Comparator.comparingDouble(ConsumptionBucket::getConsumption)).orElse(null);
        return TagConsumptionSeries.builder()
                .tagId(tag.getId()).name(tag.getName()).tagName(tag.getTagName())
                .dataType(tag.getDataType().name())
                .controlModuleName(tag.getControlModule() != null ? tag.getControlModule().getName() : null)
                .totalConsumption(ConsumptionCalculator.round(total)).previousTotalConsumption(prevTotal)
                .changePercent(includePrev ? ConsumptionCalculator.changePercent(total, prevTotal) : null)
                .averagePerPeriod(ConsumptionCalculator.round(avg))
                .peakValue(peak != null ? peak.getConsumption() : 0.0).peakLabel(peak != null ? peak.getLabel() : "-")
                .minValue(min != null ? min.getConsumption() : 0.0).minLabel(min != null ? min.getLabel() : "-")
                .totalCost(costPerUnit != null ? ConsumptionCalculator.round(total * costPerUnit) : null)
                .dataPoints(buckets.stream().mapToInt(ConsumptionBucket::getDataPoints).sum()).badQualityCount(badCount)
                .buckets(buckets).build();
    }

    private List<ConsumptionPeriodRow> buildPeriodRows(
            List<PeriodBucketDef> defs, List<TagConsumptionSeries> series, double grandTotal,
            boolean includePrev, Double costPerUnit, Double target) {
        List<ConsumptionPeriodRow> rows = new ArrayList<>(defs.size());
        for (int i = 0; i < defs.size(); i++) {
            double total = 0.0;
            double prev = 0.0;
            int points = 0;
            int bad = 0;
            Map<String, Double> tagValues = new LinkedHashMap<>();
            for (TagConsumptionSeries s : series) {
                ConsumptionBucket b = s.getBuckets().get(i);
                tagValues.put(s.getTagName(), b.getConsumption());
                total += b.getConsumption();
                if (includePrev && b.getPreviousConsumption() != null) prev += b.getPreviousConsumption();
                points += b.getDataPoints();
                bad += b.getBadQualityCount();
            }
            rows.add(ConsumptionPeriodRow.builder()
                    .key(defs.get(i).key()).label(defs.get(i).label())
                    .startDate(defs.get(i).startDate()).endDate(defs.get(i).endDate())
                    .totalConsumption(ConsumptionCalculator.round(total))
                    .previousTotalConsumption(includePrev ? ConsumptionCalculator.round(prev) : null)
                    .changePercent(includePrev ? ConsumptionCalculator.changePercent(total, prev) : null)
                    .sharePercent(grandTotal > 0 ? ConsumptionCalculator.round((total / grandTotal) * 100.0) : 0.0)
                    .cost(costPerUnit != null ? ConsumptionCalculator.round(total * costPerUnit) : null)
                    .dataPoints(points).badQualityCount(bad)
                    .targetExceeded(target != null && total > target).tagValues(tagValues).build());
        }
        return rows;
    }

    private ConsumptionSummary buildSummary(
            List<TagConsumptionSeries> series, List<ConsumptionPeriodRow> rows, double grandTotal,
            boolean includePrev, Double costPerUnit, int badTotal, int skippedTotal) {
        Double prevTotal = includePrev ? ConsumptionCalculator.round(
                series.stream().mapToDouble(s -> s.getPreviousTotalConsumption() != null ? s.getPreviousTotalConsumption() : 0.0).sum()) : null;
        ConsumptionPeriodRow peak = rows.stream().max(Comparator.comparingDouble(ConsumptionPeriodRow::getTotalConsumption)).orElse(null);
        ConsumptionPeriodRow min = rows.stream().min(Comparator.comparingDouble(ConsumptionPeriodRow::getTotalConsumption)).orElse(null);
        String peakTag = series.stream().max(Comparator.comparingDouble(TagConsumptionSeries::getTotalConsumption)).map(TagConsumptionSeries::getName).orElse(null);
        return ConsumptionSummary.builder()
                .totalConsumption(ConsumptionCalculator.round(grandTotal)).previousTotalConsumption(prevTotal)
                .changePercent(includePrev ? ConsumptionCalculator.changePercent(grandTotal, prevTotal) : null)
                .averagePerPeriod(rows.isEmpty() ? 0.0 : ConsumptionCalculator.round(grandTotal / rows.size()))
                .peakValue(peak != null ? peak.getTotalConsumption() : 0.0).peakLabel(peak != null ? peak.getLabel() : "-").peakTagName(peakTag)
                .minValue(min != null ? min.getTotalConsumption() : 0.0).minLabel(min != null ? min.getLabel() : "-")
                .totalCost(costPerUnit != null ? ConsumptionCalculator.round(grandTotal * costPerUnit) : null)
                .totalDataPoints(series.stream().mapToInt(TagConsumptionSeries::getDataPoints).sum())
                .badQualityCount(badTotal).skippedNonNumericCount(skippedTotal)
                .targetExceededCount((int) rows.stream().filter(ConsumptionPeriodRow::isTargetExceeded).count())
                .periodCount(rows.size()).build();
    }
}
