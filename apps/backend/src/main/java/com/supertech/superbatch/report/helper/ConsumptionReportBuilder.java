package com.supertech.superbatch.report.helper;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.supertech.superbatch.plant.tag.entity.Tag;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse.ConsumptionBucket;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse.ConsumptionPeriodRow;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse.ConsumptionSummary;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse.TagConsumptionSeries;
import com.supertech.superbatch.report.helper.ConsumptionPeriodBucketer.PeriodBucketDef;

/**
 * Builds ConsumptionReport DTO structures (tag series, daily rows, summary, unit).
 */
public final class ConsumptionReportBuilder {

    private ConsumptionReportBuilder() {
    }

    public static String resolveReportUnit(List<Tag> tags, String requestedUnit) {
        if (requestedUnit != null && !requestedUnit.isBlank()) {
            return requestedUnit.trim();
        }
        List<String> distinctUnits = tags.stream()
                .map(Tag::getEngineeringUnit)
                .filter(u -> u != null && !u.isBlank())
                .map(String::trim)
                .distinct()
                .toList();
        return distinctUnits.size() == 1 ? distinctUnits.get(0) : null;
    }

    public static TagConsumptionSeries buildSeries(
            Tag tag,
            List<ConsumptionBucket> buckets,
            List<ConsumptionBucket> prevBuckets,
            int badCount,
            boolean includePrev,
            Double costPerUnit,
            boolean showShare,
            boolean showLogs) {
        double total = 0.0;
        int totalPoints = 0;
        ConsumptionBucket peak = null;
        ConsumptionBucket min = null;

        for (ConsumptionBucket b : buckets) {
            total += b.getConsumption();
            if (showLogs) {
                totalPoints += b.getDataPoints();
            }
            if (peak == null || b.getConsumption() > peak.getConsumption()) {
                peak = b;
            }
            if (min == null || b.getConsumption() < min.getConsumption()) {
                min = b;
            }
        }

        Double prevTotal = null;
        if (includePrev) {
            double pSum = 0.0;
            for (ConsumptionBucket pb : prevBuckets) {
                pSum += pb.getConsumption();
            }
            prevTotal = ConsumptionCalculator.round(pSum);
        }

        double avg = buckets.isEmpty() ? 0.0 : total / buckets.size();
        for (int i = 0; i < buckets.size(); i++) {
            ConsumptionBucket b = buckets.get(i);
            if (includePrev && i < prevBuckets.size()) {
                double prevVal = prevBuckets.get(i).getConsumption();
                b.setPreviousConsumption(ConsumptionCalculator.round(prevVal));
                b.setChangePercent(ConsumptionCalculator.changePercent(b.getConsumption(), prevVal));
            }
            if (showShare) {
                b.setSharePercent(total > 0 ? ConsumptionCalculator.round((b.getConsumption() / total) * 100.0) : 0.0);
            }
            b.setVarianceFromAverage(ConsumptionCalculator.round(b.getConsumption() - avg));
        }

        return TagConsumptionSeries.builder()
                .tagId(tag.getId())
                .description(tag.getDescription())
                .tagName(tag.getTagName())
                .dataType(tag.getDataType().name())
                .controlModuleName(tag.getControlModule() != null ? tag.getControlModule().getName() : null)
                .totalConsumption(ConsumptionCalculator.round(total))
                .previousTotalConsumption(prevTotal)
                .changePercent(includePrev ? ConsumptionCalculator.changePercent(total, prevTotal) : null)
                .averagePerPeriod(ConsumptionCalculator.round(avg))
                .peakValue(peak != null ? peak.getConsumption() : 0.0)
                .peakLabel(peak != null ? peak.getLabel() : "-")
                .minValue(min != null ? min.getConsumption() : 0.0)
                .minLabel(min != null ? min.getLabel() : "-")
                .totalCost(costPerUnit != null ? ConsumptionCalculator.round(total * costPerUnit) : null)
                .dataPoints(totalPoints)
                .badQualityCount(badCount)
                .buckets(buckets)
                .build();
    }

    public static List<ConsumptionPeriodRow> buildPeriodRows(
            List<PeriodBucketDef> defs,
            List<TagConsumptionSeries> series,
            double grandTotal,
            boolean includePrev,
            Double costPerUnit,
            Double target,
            boolean showShare,
            boolean showLogs,
            boolean showBadQuality) {
        List<ConsumptionPeriodRow> rows = new ArrayList<>(defs.size());
        for (int i = 0; i < defs.size(); i++) {
            double total = 0.0;
            double prev = 0.0;
            int points = 0;
            int bad = 0;
            Map<String, Double> tagValues = new LinkedHashMap<>(series.size());
            for (TagConsumptionSeries s : series) {
                ConsumptionBucket b = s.getBuckets().get(i);
                tagValues.put(s.getTagName(), b.getConsumption());
                total += b.getConsumption();
                if (includePrev && b.getPreviousConsumption() != null) {
                    prev += b.getPreviousConsumption();
                }
                if (showLogs) {
                    points += b.getDataPoints();
                }
                if (showBadQuality) {
                    bad += b.getBadQualityCount();
                }
            }
            double roundedTotal = ConsumptionCalculator.round(total);
            rows.add(ConsumptionPeriodRow.builder()
                    .key(defs.get(i).key())
                    .label(defs.get(i).label())
                    .startDate(defs.get(i).startDateTime())
                    .endDate(defs.get(i).endDateTime())
                    .totalConsumption(roundedTotal)
                    .previousTotalConsumption(includePrev ? ConsumptionCalculator.round(prev) : null)
                    .changePercent(includePrev ? ConsumptionCalculator.changePercent(roundedTotal, prev) : null)
                    .sharePercent(showShare && grandTotal > 0 ? ConsumptionCalculator.round((total / grandTotal) * 100.0) : 0.0)
                    .cost(costPerUnit != null ? ConsumptionCalculator.round(roundedTotal * costPerUnit) : null)
                    .dataPoints(points)
                    .badQualityCount(bad)
                    .targetExceeded(target != null && roundedTotal > target)
                    .tagValues(tagValues)
                    .build());
        }
        return rows;
    }

    public static ConsumptionSummary buildSummary(
            List<TagConsumptionSeries> series,
            List<ConsumptionPeriodRow> rows,
            double grandTotal,
            boolean includePrev,
            Double costPerUnit,
            boolean showLogs,
            int badTotal,
            int skippedTotal) {
        Double prevTotal = includePrev ? ConsumptionCalculator.round(
                series.stream().mapToDouble(s -> s.getPreviousTotalConsumption() != null ? s.getPreviousTotalConsumption() : 0.0).sum()) : null;
        ConsumptionPeriodRow peak = rows.stream().max(Comparator.comparingDouble(ConsumptionPeriodRow::getTotalConsumption)).orElse(null);
        ConsumptionPeriodRow min = rows.stream().min(Comparator.comparingDouble(ConsumptionPeriodRow::getTotalConsumption)).orElse(null);
        String peakTag = series.stream().max(Comparator.comparingDouble(TagConsumptionSeries::getTotalConsumption)).map(TagConsumptionSeries::getTagName).orElse(null);
        int totalPoints = showLogs ? series.stream().mapToInt(TagConsumptionSeries::getDataPoints).sum() : 0;
        int exceeded = (int) rows.stream().filter(ConsumptionPeriodRow::isTargetExceeded).count();
        double roundedGrand = ConsumptionCalculator.round(grandTotal);

        return ConsumptionSummary.builder()
                .totalConsumption(roundedGrand)
                .previousTotalConsumption(prevTotal)
                .changePercent(includePrev ? ConsumptionCalculator.changePercent(roundedGrand, prevTotal) : null)
                .averagePerPeriod(rows.isEmpty() ? 0.0 : ConsumptionCalculator.round(grandTotal / rows.size()))
                .peakValue(peak != null ? peak.getTotalConsumption() : 0.0)
                .peakLabel(peak != null ? peak.getLabel() : "-")
                .peakTagName(peakTag)
                .minValue(min != null ? min.getTotalConsumption() : 0.0)
                .minLabel(min != null ? min.getLabel() : "-")
                .totalCost(costPerUnit != null ? ConsumptionCalculator.round(roundedGrand * costPerUnit) : null)
                .totalDataPoints(totalPoints)
                .badQualityCount(badTotal)
                .skippedNonNumericCount(skippedTotal)
                .targetExceededCount(exceeded)
                .periodCount(rows.size())
                .build();
    }
}
