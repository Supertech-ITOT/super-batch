package com.supertech.superbatch.report.helper;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.supertech.superbatch.plant.tag.entity.Tag;
import com.supertech.superbatch.plant.taglog.entity.TagLog;
import com.supertech.superbatch.report.dto.OnOffReportResponse.OnOffBucket;
import com.supertech.superbatch.report.dto.OnOffReportResponse.OnOffSession;
import com.supertech.superbatch.report.helper.ConsumptionPeriodBucketer.PeriodBucketDef;

public final class OnOffCalculator {

    private OnOffCalculator() {
    }

    public record ParsedStateLog(LocalDateTime timestamp, boolean on, boolean badQuality) {
    }

    public record ParseResult(List<ParsedStateLog> logs, int badQualityCount, int skippedCount) {
    }

    public record ComputeResult(
            List<OnOffBucket> buckets,
            List<OnOffSession> sessions,
            long totalRunSeconds,
            long totalOffSeconds,
            int totalStarts,
            int sessionCount,
            long totalSessionSeconds,
            long longestSessionSeconds) {
    }

    public static Boolean parseState(String rawValue) {
        if (rawValue == null) {
            return null;
        }
        String normalized = rawValue.trim().toLowerCase();
        return switch (normalized) {
            case "1", "true", "on", "yes", "running", "start", "started" -> Boolean.TRUE;
            case "0", "false", "off", "no", "stopped", "stop" -> Boolean.FALSE;
            default -> null;
        };
    }

    public static ParseResult parseLogs(List<TagLog> rawLogs, boolean goodQualityOnly, boolean trackBadQuality) {
        List<ParsedStateLog> parsed = new ArrayList<>(rawLogs.size());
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
            Boolean state = parseState(log.getValue());
            if (state == null) {
                skipped++;
                continue;
            }
            parsed.add(new ParsedStateLog(log.getTimestamp(), state, trackBadQuality && isBad));
        }
        return new ParseResult(parsed, bad, skipped);
    }

    public static ComputeResult compute(
            Tag tag,
            List<PeriodBucketDef> defs,
            List<ParsedStateLog> logs,
            Boolean initialState,
            LocalDateTime windowStart,
            LocalDateTime windowEnd,
            boolean showLogs,
            boolean showBadQuality,
            boolean showSessions) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime effectiveEnd = windowEnd.isAfter(now) ? now : windowEnd;
        if (effectiveEnd.isBefore(windowStart)) {
            effectiveEnd = windowStart;
        }

        List<OnOffSession> sessions = showSessions ? new ArrayList<>() : List.of();
        long[] bucketRunSeconds = new long[defs.size()];
        int[] bucketStarts = new int[defs.size()];
        int[] bucketPoints = new int[defs.size()];
        int[] bucketBad = new int[defs.size()];

        boolean isOn = Boolean.TRUE.equals(initialState);
        LocalDateTime activeStart = isOn ? windowStart : null;
        int totalStarts = 0;
        int sessionCount = 0;
        long totalSessionSeconds = 0;
        long longestSessionSeconds = 0;

        int bucketCursor = 0;

        for (ParsedStateLog log : logs) {
            if (log.timestamp().isBefore(windowStart) || log.timestamp().isAfter(effectiveEnd)) {
                continue;
            }
            if (!isOn && log.on()) {
                isOn = true;
                activeStart = log.timestamp();
                totalStarts++;
            } else if (isOn && !log.on()) {
                long duration = Math.max(0, Duration.between(activeStart, log.timestamp()).getSeconds());
                bucketCursor = distributeSession(defs, effectiveEnd, windowStart, initialState, activeStart, log.timestamp(), bucketCursor, bucketRunSeconds, bucketStarts);
                if (showSessions) {
                    sessions.add(OnOffSession.builder()
                            .tagId(tag.getId())
                            .description(tag.getDescription())
                            .tagName(tag.getTagName())
                            .startTime(activeStart)
                            .endTime(log.timestamp())
                            .durationSeconds(duration)
                            .durationHours(roundHours(duration))
                            .running(false)
                            .statusText(resolveStateText(tag.getFalseStateText(), "COMPLETED"))
                            .build());
                }
                sessionCount++;
                totalSessionSeconds += duration;
                longestSessionSeconds = Math.max(longestSessionSeconds, duration);
                isOn = false;
                activeStart = null;
            }
        }

        if (isOn && activeStart != null) {
            long duration = Math.max(0, Duration.between(activeStart, effectiveEnd).getSeconds());
            distributeSession(defs, effectiveEnd, windowStart, initialState, activeStart, effectiveEnd, bucketCursor, bucketRunSeconds, bucketStarts);
            if (showSessions) {
                sessions.add(OnOffSession.builder()
                        .tagId(tag.getId())
                        .description(tag.getDescription())
                        .tagName(tag.getTagName())
                        .startTime(activeStart)
                        .endTime(effectiveEnd)
                        .durationSeconds(duration)
                        .durationHours(roundHours(duration))
                        .running(true)
                        .statusText(resolveStateText(tag.getTrueStateText(), "RUNNING"))
                        .build());
            }
            sessionCount++;
            totalSessionSeconds += duration;
            longestSessionSeconds = Math.max(longestSessionSeconds, duration);
        }

        if (showLogs || showBadQuality) {
            int idx = 0;
            for (ParsedStateLog log : logs) {
                while (idx < defs.size() && log.timestamp().isAfter(defs.get(idx).endDateTime())) {
                    idx++;
                }
                if (idx >= defs.size()) {
                    break;
                }
                if (!log.timestamp().isBefore(defs.get(idx).startDateTime())) {
                    if (showLogs) {
                        bucketPoints[idx]++;
                    }
                    if (showBadQuality && log.badQuality()) {
                        bucketBad[idx]++;
                    }
                }
            }
        }

        List<OnOffBucket> buckets = new ArrayList<>(defs.size());
        long totalRunSeconds = 0;
        long totalOffSeconds = 0;
        for (int i = 0; i < defs.size(); i++) {
            PeriodBucketDef def = defs.get(i);
            LocalDateTime bEnd = def.endDateTime().isAfter(effectiveEnd) ? effectiveEnd : def.endDateTime();
            long bucketSpan = bEnd.isAfter(def.startDateTime())
                    ? Duration.between(def.startDateTime(), bEnd).getSeconds()
                    : 0;
            long runSec = Math.min(bucketRunSeconds[i], bucketSpan);
            long offSec = Math.max(0, bucketSpan - runSec);
            totalRunSeconds += runSec;
            totalOffSeconds += offSec;

            buckets.add(OnOffBucket.builder()
                    .key(def.key())
                    .label(def.label())
                    .startDate(def.startDateTime())
                    .endDate(def.endDateTime())
                    .runSeconds(runSec)
                    .runHours(roundHours(runSec))
                    .offSeconds(offSec)
                    .utilizationPercent(bucketSpan > 0 ? round((runSec * 100.0) / bucketSpan) : 0.0)
                    .startCount(bucketStarts[i])
                    .dataPoints(showLogs ? bucketPoints[i] : 0)
                    .badQualityCount(showBadQuality ? bucketBad[i] : 0)
                    .build());
        }

        return new ComputeResult(buckets, sessions, totalRunSeconds, totalOffSeconds, totalStarts,
                sessionCount, totalSessionSeconds, longestSessionSeconds);
    }

    private static int distributeSession(
            List<PeriodBucketDef> defs,
            LocalDateTime effectiveEnd,
            LocalDateTime windowStart,
            Boolean initialState,
            LocalDateTime sessionStart,
            LocalDateTime sessionEnd,
            int cursor,
            long[] bucketRunSeconds,
            int[] bucketStarts) {
        while (cursor < defs.size() && defs.get(cursor).endDateTime().isBefore(sessionStart)) {
            cursor++;
        }
        int i = cursor;
        while (i < defs.size()) {
            PeriodBucketDef def = defs.get(i);
            LocalDateTime bStart = def.startDateTime();
            if (bStart.isAfter(sessionEnd)) {
                break;
            }
            LocalDateTime bEnd = def.endDateTime().isAfter(effectiveEnd) ? effectiveEnd : def.endDateTime();
            if (bEnd.isAfter(bStart)) {
                if (!sessionStart.isBefore(bStart) && !sessionStart.isAfter(bEnd)) {
                    if (!sessionStart.equals(windowStart) || !Boolean.TRUE.equals(initialState)) {
                        bucketStarts[i]++;
                    }
                }
                LocalDateTime overlapStart = sessionStart.isAfter(bStart) ? sessionStart : bStart;
                LocalDateTime overlapEnd = sessionEnd.isBefore(bEnd) ? sessionEnd : bEnd;
                if (overlapEnd.isAfter(overlapStart)) {
                    bucketRunSeconds[i] += Duration.between(overlapStart, overlapEnd).getSeconds();
                }
            }
            i++;
        }
        return cursor;
    }

    public static Double changePercent(long current, Long previous) {
        if (previous == null || previous == 0L) {
            return null;
        }
        return round(((current - previous) * 100.0) / previous);
    }

    public static double roundHours(long seconds) {
        return round(seconds / 3600.0);
    }

    private static String resolveStateText(String configured, String fallback) {
        return configured != null && !configured.isBlank() ? configured.trim() : fallback;
    }

    public static double round(double value) {
        return Double.isFinite(value)
                ? BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP).doubleValue()
                : 0.0;
    }
}
