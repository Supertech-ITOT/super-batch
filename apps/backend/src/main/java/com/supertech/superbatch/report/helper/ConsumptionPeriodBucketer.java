package com.supertech.superbatch.report.helper;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public final class ConsumptionPeriodBucketer {

    private static final DateTimeFormatter DAY_FMT = DateTimeFormatter.ofPattern("dd MMM", Locale.ENGLISH);
    private static final DateTimeFormatter ISO_DATE = DateTimeFormatter.ISO_LOCAL_DATE;

    private ConsumptionPeriodBucketer() {
    }

    public record PeriodBucketDef(
            String key,
            String label,
            LocalDate startDate,
            LocalDate endDate,
            LocalDateTime startDateTime,
            LocalDateTime endDateTime) {
    }

    public static List<PeriodBucketDef> buildDaily(LocalDate startDate, LocalDate endDate, int dayStartHour) {
        int hour = Math.max(0, Math.min(23, dayStartHour));
        List<PeriodBucketDef> buckets = new ArrayList<>();
        for (LocalDate d = startDate; !d.isAfter(endDate); d = d.plusDays(1)) {
            buckets.add(new PeriodBucketDef(
                    d.format(ISO_DATE),
                    d.format(DAY_FMT),
                    d,
                    d,
                    rangeStart(d, hour),
                    rangeEnd(d, hour)));
        }
        return buckets;
    }

    public static List<PeriodBucketDef> buildClamped(LocalDateTime start, LocalDateTime end, int dayStartHour) {
        List<PeriodBucketDef> raw = buildDaily(start.toLocalDate().minusDays(1), end.toLocalDate(), dayStartHour);
        List<PeriodBucketDef> clamped = new ArrayList<>();
        for (PeriodBucketDef def : raw) {
            if (def.endDateTime().isBefore(start) || def.startDateTime().isAfter(end)) {
                continue;
            }
            LocalDateTime bStart = def.startDateTime().isBefore(start) ? start : def.startDateTime();
            LocalDateTime bEnd = def.endDateTime().isAfter(end) ? end : def.endDateTime();
            clamped.add(new PeriodBucketDef(
                    def.key(), def.label(), bStart.toLocalDate(), bEnd.toLocalDate(), bStart, bEnd));
        }
        return clamped;
    }

    public static LocalDateTime rangeStart(LocalDate startDate, int dayStartHour) {
        return startDate.atTime(Math.max(0, Math.min(23, dayStartHour)), 0);
    }

    public static LocalDateTime rangeEnd(LocalDate endDate, int dayStartHour) {
        return endDate.plusDays(1).atTime(Math.max(0, Math.min(23, dayStartHour)), 0).minusNanos(1);
    }
}
