package com.supertech.superbatch.report.helper;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.supertech.superbatch.plant.taglog.entity.TagLog;
import com.supertech.superbatch.report.dto.ConsumptionReportResponse.ConsumptionBucket;
import com.supertech.superbatch.report.enums.ConsumptionCalculationMode;
import com.supertech.superbatch.report.helper.ConsumptionPeriodBucketer.PeriodBucketDef;

public final class ConsumptionCalculator {

    private ConsumptionCalculator() {
    }

    public record ParsedLog(LocalDateTime timestamp, double value, boolean badQuality) {
    }

    public record ParseResult(List<ParsedLog> logs, int badQualityCount, int skippedCount) {
    }

    public static ParseResult parseLogs(List<TagLog> rawLogs, boolean goodQualityOnly, boolean trackBadQuality) {
        List<ParsedLog> parsed = new ArrayList<>(rawLogs.size());
        int bad = 0;
        int skipped = 0;
        boolean checkQuality = goodQualityOnly || trackBadQuality;
        for (TagLog log : rawLogs) {
            boolean isBad = false;
            if (checkQuality) {
                isBad = log.getQuality() != null
                        && !log.getQuality().equalsIgnoreCase("GOOD")
                        && !log.getQuality().equalsIgnoreCase("OK");
                if (isBad) {
                    if (trackBadQuality) {
                        bad++;
                    }
                    if (goodQualityOnly) {
                        continue;
                    }
                }
            }
            try {
                double val = Double.parseDouble(log.getValue().trim());
                if (Double.isFinite(val)) {
                    parsed.add(new ParsedLog(log.getTimestamp(), val, trackBadQuality && isBad));
                } else {
                    skipped++;
                }
            } catch (NumberFormatException | NullPointerException ex) {
                skipped++;
            }
        }
        return new ParseResult(parsed, bad, skipped);
    }

    public static List<ConsumptionBucket> computeBuckets(
            List<PeriodBucketDef> defs,
            List<ParsedLog> logs,
            ConsumptionCalculationMode mode,
            Double costPerUnit,
            Double targetPerPeriod,
            boolean showLogs,
            boolean showBadQuality) {
        Map<Integer, List<ParsedLog>> grouped = groupByBucket(defs, logs);
        List<ConsumptionBucket> result = new ArrayList<>(defs.size());
        Double prevClosing = null;

        for (int i = 0; i < defs.size(); i++) {
            PeriodBucketDef def = defs.get(i);
            List<ParsedLog> bucketLogs = grouped.getOrDefault(i, List.of());
            double consumption = 0.0;
            Double opening = null;
            Double closing = null;

            if (!bucketLogs.isEmpty()) {
                opening = bucketLogs.get(0).value();
                closing = bucketLogs.get(bucketLogs.size() - 1).value();
                consumption = mode == ConsumptionCalculationMode.TOTALIZER
                        ? sumTotalizer(bucketLogs, prevClosing != null ? prevClosing : opening)
                        : bucketLogs.stream().mapToDouble(ParsedLog::value).sum();
                if (mode == ConsumptionCalculationMode.TOTALIZER) {
                    prevClosing = closing;
                }
            }

            double rounded = round(consumption);
            int badCount = 0;
            if (showBadQuality && !bucketLogs.isEmpty()) {
                for (ParsedLog l : bucketLogs) {
                    if (l.badQuality()) {
                        badCount++;
                    }
                }
            }
            result.add(ConsumptionBucket.builder()
                    .key(def.key())
                    .label(def.label())
                    .startDate(def.startDateTime())
                    .endDate(def.endDateTime())
                    .openingValue(opening != null ? round(opening) : null)
                    .closingValue(closing != null ? round(closing) : null)
                    .consumption(rounded)
                    .cost(costPerUnit != null ? round(rounded * costPerUnit) : null)
                    .dataPoints(showLogs ? bucketLogs.size() : 0)
                    .badQualityCount(badCount)
                    .targetExceeded(targetPerPeriod != null && rounded > targetPerPeriod)
                    .build());
        }
        return result;
    }

    private static double sumTotalizer(List<ParsedLog> logs, double startBaseline) {
        double total = 0.0;
        double prev = startBaseline;
        for (ParsedLog log : logs) {
            double curr = log.value();
            if (curr >= prev) {
                total += (curr - prev);
            } else if (curr >= 0) {
                total += curr; // meter reset / rollover
            }
            prev = curr;
        }
        return total;
    }

    private static Map<Integer, List<ParsedLog>> groupByBucket(List<PeriodBucketDef> defs, List<ParsedLog> logs) {
        Map<Integer, List<ParsedLog>> map = new HashMap<>();
        int idx = 0;
        for (ParsedLog log : logs) {
            while (idx < defs.size() && log.timestamp().isAfter(defs.get(idx).endDateTime())) {
                idx++;
            }
            if (idx >= defs.size()) {
                break;
            }
            if (!log.timestamp().isBefore(defs.get(idx).startDateTime())) {
                map.computeIfAbsent(idx, k -> new ArrayList<>()).add(log);
            }
        }
        return map;
    }

    public static Double changePercent(double current, Double previous) {
        if (previous == null || previous == 0.0) {
            return null;
        }
        return round(((current - previous) / previous) * 100.0);
    }

    public static double round(double value) {
        return Double.isFinite(value)
                ? BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP).doubleValue()
                : 0.0;
    }
}
