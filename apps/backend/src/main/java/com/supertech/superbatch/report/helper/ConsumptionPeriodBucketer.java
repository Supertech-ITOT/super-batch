package com.supertech.superbatch.report.helper;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import com.supertech.superbatch.report.enums.ConsumptionGranularity;

public final class ConsumptionPeriodBucketer {

    private static final DateTimeFormatter DAY_FMT = DateTimeFormatter.ofPattern("dd MMM", Locale.ENGLISH);
    private static final DateTimeFormatter MONTH_FMT = DateTimeFormatter.ofPattern("MMM yyyy", Locale.ENGLISH);
    private static final DateTimeFormatter HOUR_FMT = DateTimeFormatter.ofPattern("dd MMM HH:00", Locale.ENGLISH);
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

    public static List<PeriodBucketDef> build(
            LocalDate startDate,
            LocalDate endDate,
            ConsumptionGranularity granularity,
            int dayStartHour) {
        int hour = Math.max(0, Math.min(23, dayStartHour));
        return switch (granularity) {
            case HOURLY -> buildHourly(startDate, endDate, hour);
            case DAILY -> buildDaily(startDate, endDate, hour);
            case WEEKLY -> buildWeekly(startDate, endDate, hour);
            case MONTHLY -> buildMonthly(startDate, endDate, hour);
        };
    }

    public static List<PeriodBucketDef> buildClamped(
            LocalDateTime start,
            LocalDateTime end,
            ConsumptionGranularity granularity,
            int dayStartHour) {
        List<PeriodBucketDef> raw = build(
                start.toLocalDate().minusDays(1), end.toLocalDate(), granularity, dayStartHour);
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

    private static List<PeriodBucketDef> buildHourly(LocalDate startDate, LocalDate endDate, int hour) {
        List<PeriodBucketDef> buckets = new ArrayList<>();
        LocalDateTime cursor = rangeStart(startDate, hour);
        LocalDateTime limit = rangeEnd(endDate, hour);
        while (!cursor.isAfter(limit)) {
            buckets.add(new PeriodBucketDef(
                    cursor.toString(),
                    cursor.format(HOUR_FMT),
                    cursor.toLocalDate(),
                    cursor.toLocalDate(),
                    cursor,
                    cursor.plusHours(1).minusNanos(1)));
            cursor = cursor.plusHours(1);
        }
        return buckets;
    }

    private static List<PeriodBucketDef> buildDaily(LocalDate startDate, LocalDate endDate, int hour) {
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

    private static List<PeriodBucketDef> buildWeekly(LocalDate startDate, LocalDate endDate, int hour) {
        List<PeriodBucketDef> buckets = new ArrayList<>();
        LocalDate cursor = startDate;
        int week = 1;
        while (!cursor.isAfter(endDate)) {
            LocalDate bucketEnd = cursor.plusDays(6).isAfter(endDate) ? endDate : cursor.plusDays(6);
            String label = "W" + week + " (" + cursor.format(DAY_FMT) + " - " + bucketEnd.format(DAY_FMT) + ")";
            buckets.add(new PeriodBucketDef(
                    "W" + week + "_" + cursor.format(ISO_DATE),
                    label,
                    cursor,
                    bucketEnd,
                    rangeStart(cursor, hour),
                    rangeEnd(bucketEnd, hour)));
            cursor = bucketEnd.plusDays(1);
            week++;
        }
        return buckets;
    }

    private static List<PeriodBucketDef> buildMonthly(LocalDate startDate, LocalDate endDate, int hour) {
        List<PeriodBucketDef> buckets = new ArrayList<>();
        YearMonth endMonth = YearMonth.from(endDate);
        for (YearMonth ym = YearMonth.from(startDate); !ym.isAfter(endMonth); ym = ym.plusMonths(1)) {
            LocalDate s = ym.atDay(1).isBefore(startDate) ? startDate : ym.atDay(1);
            LocalDate e = ym.atEndOfMonth().isAfter(endDate) ? endDate : ym.atEndOfMonth();
            buckets.add(new PeriodBucketDef(
                    ym.toString(),
                    ym.format(MONTH_FMT),
                    s,
                    e,
                    rangeStart(s, hour),
                    rangeEnd(e, hour)));
        }
        return buckets;
    }
}
