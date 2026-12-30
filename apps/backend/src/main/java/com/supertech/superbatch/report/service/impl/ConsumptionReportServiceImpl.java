package com.supertech.superbatch.report.service.impl;

import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.supertech.superbatch.manager.license.annotation.RequiresLicense;
import com.supertech.superbatch.manager.module.enums.ModuleType;
import com.supertech.superbatch.manager.permission.annotation.RequiresPermission;
import com.supertech.superbatch.plant.tag.entity.Tag;
import com.supertech.superbatch.plant.tag.enums.TagDataType;
import com.supertech.superbatch.plant.tag.repository.TagRepository;
import com.supertech.superbatch.plant.taglog.repository.TagLogRepository;
import com.supertech.superbatch.report.dto.ConsumptionReportRequest;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse.ConsumptionBucket;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse.ConsumptionPeriodRow;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse.ConsumptionSummary;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse.TagConsumptionSeries;
import com.supertech.superbatch.report.enums.ConsumptionCalculationMode;
import com.supertech.superbatch.report.helper.ConsumptionCalculator;
import com.supertech.superbatch.report.helper.ConsumptionCalculator.ParseResult;
import com.supertech.superbatch.report.helper.ConsumptionPeriodBucketer;
import com.supertech.superbatch.report.helper.ConsumptionPeriodBucketer.PeriodBucketDef;
import com.supertech.superbatch.report.helper.ConsumptionReportBuilder;
import com.supertech.superbatch.report.helper.ReportWindowHelper;
import com.supertech.superbatch.report.helper.ReportWindowHelper.ReportWindow;
import com.supertech.superbatch.report.helper.ReportWindowHelper.SplitTagLogs;
import com.supertech.superbatch.report.service.ConsumptionReportService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@RequiresPermission(ModuleType.REPORT)
@RequiresLicense()
public class ConsumptionReportServiceImpl implements ConsumptionReportService {

    private static final Set<TagDataType> ALLOWED_TYPES = EnumSet.of(
            TagDataType.DOUBLE,
            TagDataType.FLOAT,
            TagDataType.INTEGER);

    private final TagRepository tagRepository;
    private final TagLogRepository tagLogRepository;

    @Override
    @Transactional(readOnly = true)
    public ConsumptionReportResponse generateConsumptionReport(ConsumptionReportRequest req) {
        ReportWindow window = ReportWindowHelper.resolveWindow(
                req.getTagIds(), req.getStartDate(), req.getEndDate(), req.getDayStartHour());

        ConsumptionCalculationMode mode = req.getCalculationMode() != null
                ? req.getCalculationMode()
                : ConsumptionCalculationMode.TOTALIZER;
        boolean includePrev = Boolean.TRUE.equals(req.getIncludePreviousPeriod());
        boolean goodOnly = Boolean.TRUE.equals(req.getGoodQualityOnly());
        boolean showShare = !Boolean.FALSE.equals(req.getShowShare());
        boolean showLogs = !Boolean.FALSE.equals(req.getShowLogs());
        boolean showBadQuality = !Boolean.FALSE.equals(req.getShowBadQuality());

        List<Tag> tags = ReportWindowHelper.fetchOrderedTags(
                tagRepository,
                req.getTagIds(),
                ALLOWED_TYPES,
                "Consumption report only supports DOUBLE, FLOAT, and INTEGER data type tags");
        List<Long> validTagIds = tags.stream().map(Tag::getId).toList();

        SplitTagLogs logs = ReportWindowHelper.fetchSplitLogs(tagLogRepository, validTagIds, window, includePrev);
        List<PeriodBucketDef> currDefs = ConsumptionPeriodBucketer.buildClamped(
                window.currStart(), window.currEnd(), window.dayStartHour());
        List<PeriodBucketDef> prevDefs = includePrev
                ? ConsumptionPeriodBucketer.buildClamped(window.prevStart(), window.prevEnd(), window.dayStartHour())
                : List.of();

        List<TagConsumptionSeries> series = new ArrayList<>(tags.size());
        int badTotal = 0;
        int skippedTotal = 0;

        for (Tag tag : tags) {
            ParseResult currParsed = ConsumptionCalculator.parseLogs(
                    logs.currByTag().getOrDefault(tag.getId(), List.of()), goodOnly, showBadQuality);
            ParseResult prevParsed = includePrev
                    ? ConsumptionCalculator.parseLogs(logs.prevByTag().getOrDefault(tag.getId(), List.of()), goodOnly, false)
                    : null;
            if (showBadQuality) {
                badTotal += currParsed.badQualityCount();
            }
            skippedTotal += currParsed.skippedCount();

            List<ConsumptionBucket> buckets = ConsumptionCalculator.computeBuckets(
                    currDefs, currParsed.logs(), mode, req.getCostPerUnit(), req.getTargetPerPeriod(), showLogs, showBadQuality);
            List<ConsumptionBucket> prevBuckets = includePrev && prevParsed != null
                    ? ConsumptionCalculator.computeBuckets(prevDefs, prevParsed.logs(), mode, null, null, false, false)
                    : List.of();

            series.add(ConsumptionReportBuilder.buildSeries(
                    tag, buckets, prevBuckets,
                    showBadQuality ? currParsed.badQualityCount() : 0,
                    includePrev, req.getCostPerUnit(), showShare, showLogs));
        }

        double grandTotal = series.stream().mapToDouble(TagConsumptionSeries::getTotalConsumption).sum();
        if (showShare) {
            series.forEach(s -> s.setSharePercent(
                    grandTotal > 0 ? ConsumptionCalculator.round((s.getTotalConsumption() / grandTotal) * 100.0) : 0.0));
        }

        List<ConsumptionPeriodRow> rows = ConsumptionReportBuilder.buildPeriodRows(
                currDefs, series, grandTotal, includePrev, req.getCostPerUnit(),
                req.getTargetPerPeriod(), showShare, showLogs, showBadQuality);
        ConsumptionSummary summary = ConsumptionReportBuilder.buildSummary(
                series, rows, grandTotal, includePrev, req.getCostPerUnit(),
                showLogs, showBadQuality ? badTotal : 0, skippedTotal);

        return ConsumptionReportResponse.builder()
                .startDate(window.currStart())
                .endDate(window.currEnd())
                .totalDays(window.totalDays())
                .previousPeriodStart(includePrev ? window.prevStart() : null)
                .previousPeriodEnd(includePrev ? window.prevEnd() : null)
                .calculationMode(mode)
                .unit(ConsumptionReportBuilder.resolveReportUnit(tags, req.getUnit()))
                .costPerUnit(req.getCostPerUnit())
                .targetPerPeriod(req.getTargetPerPeriod())
                .goodQualityOnly(goodOnly)
                .dayStartHour(window.dayStartHour())
                .summary(summary)
                .tags(series)
                .rows(rows)
                .build();
    }
}
