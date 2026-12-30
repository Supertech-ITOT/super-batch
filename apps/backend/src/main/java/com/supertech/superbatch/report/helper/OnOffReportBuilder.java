package com.supertech.superbatch.report.helper;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.supertech.superbatch.plant.tag.entity.Tag;
import com.supertech.superbatch.report.dto.OnOffReportResponse.OnOffBucket;
import com.supertech.superbatch.report.dto.OnOffReportResponse.OnOffPeriodRow;
import com.supertech.superbatch.report.dto.OnOffReportResponse.OnOffSummary;
import com.supertech.superbatch.report.dto.OnOffReportResponse.TagOnOffSeries;
import com.supertech.superbatch.report.helper.ConsumptionPeriodBucketer.PeriodBucketDef;
import com.supertech.superbatch.report.helper.OnOffCalculator.ComputeResult;

/**
 * Builds OnOffReport DTO structures (tag series, daily rows, summary).
 */
public final class OnOffReportBuilder {

    private OnOffReportBuilder() {
    }

    public static TagOnOffSeries buildSeries(
            Tag tag,
            ComputeResult curr,
            ComputeResult prev,
            int badCount,
            boolean includePrev,
            boolean showLogs) {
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
        long avgSession = curr.sessionCount() > 0 ? curr.totalSessionSeconds() / curr.sessionCount() : 0L;
        Long prevRun = includePrev && prev != null ? prev.totalRunSeconds() : null;
        int totalPoints = showLogs ? buckets.stream().mapToInt(OnOffBucket::getDataPoints).sum() : 0;

        return TagOnOffSeries.builder()
                .tagId(tag.getId())
                .description(tag.getDescription())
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
                .trueStateText(tag.getTrueStateText())
                .falseStateText(tag.getFalseStateText())
                .dataPoints(totalPoints)
                .badQualityCount(badCount)
                .buckets(buckets)
                .build();
    }

    public static List<OnOffPeriodRow> buildPeriodRows(
            List<PeriodBucketDef> defs,
            List<TagOnOffSeries> series,
            boolean includePrev,
            boolean showLogs,
            boolean showBadQuality) {
        List<OnOffPeriodRow> rows = new ArrayList<>(defs.size());
        for (int i = 0; i < defs.size(); i++) {
            long totalRun = 0;
            long prevRun = 0;
            int starts = 0;
            int points = 0;
            int bad = 0;
            Map<String, Double> tagRunHours = new LinkedHashMap<>(series.size());
            for (TagOnOffSeries s : series) {
                OnOffBucket b = s.getBuckets().get(i);
                tagRunHours.put(s.getTagName(), b.getRunHours());
                totalRun += b.getRunSeconds();
                if (includePrev && b.getPreviousRunSeconds() != null) {
                    prevRun += b.getPreviousRunSeconds();
                }
                starts += b.getStartCount();
                if (showLogs) {
                    points += b.getDataPoints();
                }
                if (showBadQuality) {
                    bad += b.getBadQualityCount();
                }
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

    public static OnOffSummary buildSummary(
            List<TagOnOffSeries> series,
            List<OnOffPeriodRow> rows,
            long grandRunSeconds,
            long avgSessionSeconds,
            long maxSessionSeconds,
            boolean includePrev,
            boolean showLogs,
            int badTotal,
            int skippedTotal) {
        long grandOffSeconds = series.stream().mapToLong(TagOnOffSeries::getTotalOffSeconds).sum();
        long grandSpan = grandRunSeconds + grandOffSeconds;
        Long prevRun = includePrev
                ? series.stream().mapToLong(s -> s.getPreviousTotalRunSeconds() != null ? s.getPreviousTotalRunSeconds() : 0L).sum()
                : null;
        int totalStarts = series.stream().mapToInt(TagOnOffSeries::getStartCount).sum();
        OnOffPeriodRow peak = rows.stream().max(Comparator.comparingLong(OnOffPeriodRow::getTotalRunSeconds)).orElse(null);
        String peakTag = series.stream().max(Comparator.comparingLong(TagOnOffSeries::getTotalRunSeconds)).map(TagOnOffSeries::getTagName).orElse(null);
        int totalPoints = showLogs ? series.stream().mapToInt(TagOnOffSeries::getDataPoints).sum() : 0;

        return OnOffSummary.builder()
                .totalRunSeconds(grandRunSeconds)
                .totalRunHours(OnOffCalculator.roundHours(grandRunSeconds))
                .totalOffSeconds(grandOffSeconds)
                .utilizationPercent(grandSpan > 0 ? OnOffCalculator.round((grandRunSeconds * 100.0) / grandSpan) : 0.0)
                .previousTotalRunSeconds(prevRun)
                .changePercent(includePrev ? OnOffCalculator.changePercent(grandRunSeconds, prevRun) : null)
                .totalStartCount(totalStarts)
                .averageSessionSeconds(avgSessionSeconds)
                .longestSessionSeconds(maxSessionSeconds)
                .peakBucketSeconds(peak != null ? peak.getTotalRunSeconds() : 0L)
                .peakLabel(peak != null ? peak.getLabel() : "-")
                .peakTagName(peakTag)
                .totalDataPoints(totalPoints)
                .badQualityCount(badTotal)
                .skippedInvalidCount(skippedTotal)
                .periodCount(rows.size())
                .build();
    }
}
