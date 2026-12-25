package com.supertech.superbatch.report.service.impl;

import java.time.Duration;
import java.time.LocalDateTime;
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
import com.supertech.superbatch.report.dto.ConsumptionSampleSeedResponse;
import com.supertech.superbatch.report.dto.OnOffReportRequest;
import com.supertech.superbatch.report.dto.OnOffReportResponse;
import com.supertech.superbatch.report.dto.OnOffSampleSeedRequest;
import com.supertech.superbatch.report.dto.OnOffReportResponse.OnOffBucket;
import com.supertech.superbatch.report.dto.OnOffReportResponse.OnOffPeriodRow;
import com.supertech.superbatch.report.dto.OnOffReportResponse.OnOffSession;
import com.supertech.superbatch.report.dto.OnOffReportResponse.OnOffSummary;
import com.supertech.superbatch.report.dto.OnOffReportResponse.TagOnOffSeries;
import com.supertech.superbatch.report.enums.ConsumptionGranularity;
import com.supertech.superbatch.report.helper.ConsumptionPeriodBucketer;
import com.supertech.superbatch.report.helper.ConsumptionPeriodBucketer.PeriodBucketDef;
import com.supertech.superbatch.report.helper.OnOffCalculator;
import com.supertech.superbatch.report.helper.OnOffCalculator.ComputeResult;
import com.supertech.superbatch.report.helper.OnOffCalculator.ParseResult;
import com.supertech.superbatch.report.helper.OnOffSampleSeeder;
import com.supertech.superbatch.report.service.OnOffReportService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OnOffReportServiceImpl implements OnOffReportService {

    private static final Set<TagDataType> ALLOWED_TYPES = EnumSet.of(
            TagDataType.BOOLEAN);

    private final TagRepository tagRepository;
    private final TagLogRepository tagLogRepository;
    private final OnOffSampleSeeder sampleSeeder;

    @Override
    @Transactional(readOnly = true)
    public OnOffReportResponse generateOnOffReport(OnOffReportRequest req) {
        if (req.getTagIds() == null || req.getTagIds().isEmpty()) {
            throw new BadRequestException("At least one tag must be selected");
        }
        if (req.getEndDate().isBefore(req.getStartDate())) {
            throw new BadRequestException("End date must be on or after start date");
        }

        ConsumptionGranularity granularity = req.getGranularity() != null ? req.getGranularity() : ConsumptionGranularity.DAILY;
        boolean includePrev = Boolean.TRUE.equals(req.getIncludePreviousPeriod());
        boolean goodOnly = Boolean.TRUE.equals(req.getGoodQualityOnly());
        int dayStartHour = req.getDayStartHour() != null ? Math.max(0, Math.min(23, req.getDayStartHour())) : 7;

        long totalDays = ChronoUnit.DAYS.between(req.getStartDate().toLocalDate(), req.getEndDate().toLocalDate()) + 1;
        if (granularity == ConsumptionGranularity.HOURLY && totalDays > 7) {
            throw new BadRequestException("Hourly granularity supports a maximum range of 7 days");
        }

        List<Long> ids = req.getTagIds().stream().distinct().toList();
        List<Tag> tags = fetchOrderedTags(ids);
        if (tags.stream().anyMatch(t -> !ALLOWED_TYPES.contains(t.getDataType()))) {
            throw new BadRequestException("ON-OFF report only supports BOOLEAN data type tags");
        }

        LocalDateTime currStart = req.getStartDate();
        LocalDateTime currEnd = req.getEndDate();
        Duration windowSpan = Duration.between(currStart, currEnd).plusNanos(1);
        LocalDateTime prevStart = currStart.minus(windowSpan);
        LocalDateTime prevEnd = currStart.minusNanos(1);

        Map<Long, List<TagLog>> currByTag = tagLogRepository
                .findByTagIdInAndLoggedAtBetweenOrderByLoggedAtAsc(ids, currStart, currEnd)
                .stream().collect(Collectors.groupingBy(l -> l.getTag().getId()));
        Map<Long, List<TagLog>> prevByTag = includePrev
                ? tagLogRepository.findByTagIdInAndLoggedAtBetweenOrderByLoggedAtAsc(ids, prevStart, prevEnd)
                        .stream().collect(Collectors.groupingBy(l -> l.getTag().getId()))
                : Map.of();

        List<PeriodBucketDef> currDefs = ConsumptionPeriodBucketer.buildClamped(currStart, currEnd, granularity, dayStartHour);
        List<PeriodBucketDef> prevDefs = includePrev ? ConsumptionPeriodBucketer.buildClamped(prevStart, prevEnd, granularity, dayStartHour) : List.of();

        List<TagOnOffSeries> series = new ArrayList<>();
        List<OnOffSession> allSessions = new ArrayList<>();
        int badTotal = 0;
        int skippedTotal = 0;
        long maxSessionSeconds = 0;

        for (Tag tag : tags) {
            Boolean currInitial = resolveInitialState(tag.getId(), currStart);
            ParseResult currParsed = OnOffCalculator.parseLogs(currByTag.getOrDefault(tag.getId(), List.of()), goodOnly);
            badTotal += currParsed.badQualityCount();
            skippedTotal += currParsed.skippedCount();

            ComputeResult currResult = OnOffCalculator.compute(tag, currDefs, currParsed.logs(), currInitial, currStart, currEnd);
            allSessions.addAll(currResult.sessions());
            maxSessionSeconds = Math.max(maxSessionSeconds, currResult.longestSessionSeconds());

            ComputeResult prevResult = null;
            if (includePrev) {
                Boolean prevInitial = resolveInitialState(tag.getId(), prevStart);
                ParseResult prevParsed = OnOffCalculator.parseLogs(prevByTag.getOrDefault(tag.getId(), List.of()), goodOnly);
                prevResult = OnOffCalculator.compute(tag, prevDefs, prevParsed.logs(), prevInitial, prevStart, prevEnd);
            }

            series.add(buildSeries(tag, currResult, prevResult, currParsed.badQualityCount(), includePrev));
        }

        allSessions.sort(Comparator.comparing(OnOffSession::getStartTime).thenComparing(OnOffSession::getName));

        long grandRunSeconds = series.stream().mapToLong(TagOnOffSeries::getTotalRunSeconds).sum();
        series.forEach(s -> s.setSharePercent(grandRunSeconds > 0 ? OnOffCalculator.round((s.getTotalRunSeconds() * 100.0) / grandRunSeconds) : 0.0));

        List<OnOffPeriodRow> rows = buildPeriodRows(currDefs, series, includePrev);
        OnOffSummary summary = buildSummary(series, rows, allSessions, grandRunSeconds, maxSessionSeconds, includePrev, badTotal, skippedTotal);

        return OnOffReportResponse.builder()
                .startDate(currStart)
                .endDate(currEnd)
                .totalDays(totalDays)
                .previousPeriodStart(includePrev ? prevStart : null)
                .previousPeriodEnd(includePrev ? prevEnd : null)
                .granularity(granularity)
                .goodQualityOnly(goodOnly)
                .dayStartHour(dayStartHour)
                .summary(summary)
                .tags(series)
                .rows(rows)
                .sessions(allSessions)
                .build();
    }

    @Override
    @Transactional
    public ConsumptionSampleSeedResponse seedSampleTagLogs(OnOffSampleSeedRequest req) {
        List<Tag> tags = fetchOrderedTags(req.getTagIds().stream().distinct().toList());
        if (tags.stream().anyMatch(t -> !ALLOWED_TYPES.contains(t.getDataType()))) {
            throw new BadRequestException("ON-OFF report only supports BOOLEAN data type tags");
        }
        return sampleSeeder.seed(
                tags,
                req.getDays() != null ? req.getDays() : 30,
                req.getCyclesPerDay() != null ? req.getCyclesPerDay() : 3,
                Boolean.TRUE.equals(req.getReplaceExisting()));
    }

    private Boolean resolveInitialState(Long tagId, LocalDateTime before) {
        return tagLogRepository.findFirstByTagIdAndLoggedAtLessThanOrderByLoggedAtDesc(tagId, before)
                .map(log -> OnOffCalculator.parseState(log.getValue()))
                .orElse(Boolean.FALSE);
    }

    private List<Tag> fetchOrderedTags(List<Long> ids) {
        Map<Long, Tag> map = tagRepository.findAllById(ids).stream().collect(Collectors.toMap(Tag::getId, t -> t));
        if (map.isEmpty()) {
            throw new ResourceNotFoundException("No matching tags found for the provided IDs");
        }
        return ids.stream().filter(map::containsKey).map(map::get).toList();
    }

    private TagOnOffSeries buildSeries(
            Tag tag, ComputeResult curr, ComputeResult prev, int badCount, boolean includePrev) {
        List<OnOffBucket> buckets = curr.buckets();
        if (includePrev && prev != null) {
            for (int i = 0; i < buckets.size() && i < prev.buckets().size(); i++) {
                OnOffBucket b = buckets.get(i);
                long prevSec = prev.buckets().get(i).getRunSeconds();
                b.setPreviousRunSeconds(prevSec);
                b.setChangePercent(OnOffCalculator.changePercent(b.getRunSeconds(), prevSec));
            }
        }
        long span = curr.totalRunSeconds() + curr.totalOffSeconds();
        long avgSession = curr.sessions().isEmpty()
                ? 0L
                : curr.sessions().stream().mapToLong(OnOffSession::getDurationSeconds).sum() / curr.sessions().size();
        Long prevRun = includePrev && prev != null ? prev.totalRunSeconds() : null;

        return TagOnOffSeries.builder()
                .tagId(tag.getId())
                .name(tag.getName())
                .tagName(tag.getTagName())
                .dataType(tag.getDataType().name())
                .controlModuleName(tag.getControlModule() != null ? tag.getControlModule().getName() : null)
                .totalRunSeconds(curr.totalRunSeconds())
                .totalRunHours(OnOffCalculator.roundHours(curr.totalRunSeconds()))
                .totalOffSeconds(curr.totalOffSeconds())
                .utilizationPercent(span > 0 ? OnOffCalculator.round((curr.totalRunSeconds() * 100.0) / span) : 0.0)
                .previousTotalRunSeconds(prevRun)
                .changePercent(includePrev ? OnOffCalculator.changePercent(curr.totalRunSeconds(), prevRun) : null)
                .startCount(curr.totalStarts())
                .averageSessionSeconds(avgSession)
                .longestSessionSeconds(curr.longestSessionSeconds())
                .currentlyOn(curr.endsOn())
                .dataPoints(buckets.stream().mapToInt(OnOffBucket::getDataPoints).sum())
                .badQualityCount(badCount)
                .buckets(buckets)
                .build();
    }

    private List<OnOffPeriodRow> buildPeriodRows(
            List<PeriodBucketDef> defs, List<TagOnOffSeries> series, boolean includePrev) {
        List<OnOffPeriodRow> rows = new ArrayList<>(defs.size());
        for (int i = 0; i < defs.size(); i++) {
            long totalRun = 0;
            long prevRun = 0;
            int starts = 0;
            int points = 0;
            int bad = 0;
            Map<String, Double> tagRunHours = new LinkedHashMap<>();
            for (TagOnOffSeries s : series) {
                OnOffBucket b = s.getBuckets().get(i);
                tagRunHours.put(s.getTagName(), b.getRunHours());
                totalRun += b.getRunSeconds();
                if (includePrev && b.getPreviousRunSeconds() != null) {
                    prevRun += b.getPreviousRunSeconds();
                }
                starts += b.getStartCount();
                points += b.getDataPoints();
                bad += b.getBadQualityCount();
            }
            rows.add(OnOffPeriodRow.builder()
                    .key(defs.get(i).key())
                    .label(defs.get(i).label())
                    .startDate(defs.get(i).startDateTime())
                    .endDate(defs.get(i).endDateTime())
                    .totalRunSeconds(totalRun)
                    .totalRunHours(OnOffCalculator.roundHours(totalRun))
                    .previousTotalRunSeconds(includePrev ? prevRun : null)
                    .changePercent(includePrev ? OnOffCalculator.changePercent(totalRun, prevRun) : null)
                    .startCount(starts)
                    .dataPoints(points)
                    .badQualityCount(bad)
                    .tagRunHours(tagRunHours)
                    .build());
        }
        return rows;
    }

    private OnOffSummary buildSummary(
            List<TagOnOffSeries> series,
            List<OnOffPeriodRow> rows,
            List<OnOffSession> sessions,
            long grandRunSeconds,
            long maxSessionSeconds,
            boolean includePrev,
            int badTotal,
            int skippedTotal) {
        long grandOffSeconds = series.stream().mapToLong(TagOnOffSeries::getTotalOffSeconds).sum();
        long grandSpan = grandRunSeconds + grandOffSeconds;
        Long prevRun = includePrev
                ? series.stream().mapToLong(s -> s.getPreviousTotalRunSeconds() != null ? s.getPreviousTotalRunSeconds() : 0L).sum()
                : null;
        int totalStarts = series.stream().mapToInt(TagOnOffSeries::getStartCount).sum();
        long avgSession = sessions.isEmpty()
                ? 0L
                : sessions.stream().mapToLong(OnOffSession::getDurationSeconds).sum() / sessions.size();
        OnOffPeriodRow peak = rows.stream().max(Comparator.comparingLong(OnOffPeriodRow::getTotalRunSeconds)).orElse(null);
        String peakTag = series.stream().max(Comparator.comparingLong(TagOnOffSeries::getTotalRunSeconds)).map(TagOnOffSeries::getName).orElse(null);

        return OnOffSummary.builder()
                .totalRunSeconds(grandRunSeconds)
                .totalRunHours(OnOffCalculator.roundHours(grandRunSeconds))
                .totalOffSeconds(grandOffSeconds)
                .utilizationPercent(grandSpan > 0 ? OnOffCalculator.round((grandRunSeconds * 100.0) / grandSpan) : 0.0)
                .previousTotalRunSeconds(prevRun)
                .changePercent(includePrev ? OnOffCalculator.changePercent(grandRunSeconds, prevRun) : null)
                .totalStartCount(totalStarts)
                .averageSessionSeconds(avgSession)
                .longestSessionSeconds(maxSessionSeconds)
                .peakBucketSeconds(peak != null ? peak.getTotalRunSeconds() : 0L)
                .peakLabel(peak != null ? peak.getLabel() : "-")
                .peakTagName(peakTag)
                .totalDataPoints(series.stream().mapToInt(TagOnOffSeries::getDataPoints).sum())
                .badQualityCount(badTotal)
                .skippedInvalidCount(skippedTotal)
                .periodCount(rows.size())
                .build();
    }
}
