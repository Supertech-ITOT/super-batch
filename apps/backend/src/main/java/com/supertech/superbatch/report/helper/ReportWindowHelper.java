package com.supertech.superbatch.report.helper;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.common.exception.ResourceNotFoundException;
import com.supertech.superbatch.plant.tag.entity.Tag;
import com.supertech.superbatch.plant.tag.enums.TagDataType;
import com.supertech.superbatch.plant.tag.repository.TagRepository;
import com.supertech.superbatch.plant.taglog.entity.TagLog;
import com.supertech.superbatch.plant.taglog.repository.TagLogRepository;

/**
 * Shared request validation, day-window alignment, ordered tag resolution,
 * and single-query contiguous TagLog loading for Consumption and ON-OFF reports.
 */
public final class ReportWindowHelper {

    private ReportWindowHelper() {
    }

    public record ReportWindow(
            LocalDateTime currStart,
            LocalDateTime currEnd,
            LocalDateTime prevStart,
            LocalDateTime prevEnd,
            long totalDays,
            int dayStartHour) {
    }

    public record SplitTagLogs(
            Map<Long, List<TagLog>> currByTag,
            Map<Long, List<TagLog>> prevByTag) {
    }

    public static ReportWindow resolveWindow(
            List<Long> tagIds,
            LocalDateTime startDate,
            LocalDateTime endDate,
            Integer rawDayStartHour) {
        if (tagIds == null || tagIds.isEmpty()) {
            throw new BadRequestException("At least one tag must be selected");
        }
        if (startDate == null || endDate == null) {
            throw new BadRequestException("Start date and end date are required");
        }
        if (endDate.isBefore(startDate)) {
            throw new BadRequestException("End date must be on or after start date");
        }

        int dayStartHour = rawDayStartHour != null ? Math.max(0, Math.min(23, rawDayStartHour)) : 7;
        long totalDays = ChronoUnit.DAYS.between(startDate.toLocalDate(), endDate.toLocalDate()) + 1;

        LocalDateTime currStart = startDate;
        LocalDateTime currEnd = endDate;
        boolean isFullDaySelection = currStart.toLocalTime().equals(LocalTime.MIDNIGHT)
                && currEnd.toLocalTime().getHour() == 23
                && currEnd.toLocalTime().getMinute() == 59;
        if (isFullDaySelection && dayStartHour > 0) {
            currStart = ConsumptionPeriodBucketer.rangeStart(currStart.toLocalDate(), dayStartHour);
            currEnd = ConsumptionPeriodBucketer.rangeEnd(currEnd.toLocalDate(), dayStartHour);
        }

        Duration windowSpan = Duration.between(currStart, currEnd).plusNanos(1);
        LocalDateTime prevStart = currStart.minus(windowSpan);
        LocalDateTime prevEnd = currStart.minusNanos(1);

        return new ReportWindow(currStart, currEnd, prevStart, prevEnd, totalDays, dayStartHour);
    }

    public static List<Tag> fetchOrderedTags(
            TagRepository tagRepository,
            List<Long> rawIds,
            Set<TagDataType> allowedTypes,
            String reportErrorMessage) {
        List<Long> distinctIds = rawIds.stream().distinct().toList();
        Map<Long, Tag> byId = tagRepository.findAllById(distinctIds).stream()
                .collect(Collectors.toMap(Tag::getId, t -> t));
        if (byId.isEmpty()) {
            throw new ResourceNotFoundException("No matching tags found for the provided IDs");
        }
        List<Tag> ordered = new ArrayList<>(byId.size());
        for (Long id : distinctIds) {
            Tag tag = byId.get(id);
            if (tag != null) {
                ordered.add(tag);
            }
        }
        if (ordered.stream().anyMatch(t -> !allowedTypes.contains(t.getDataType()))) {
            throw new BadRequestException(reportErrorMessage);
        }
        return ordered;
    }

    /**
     * Fetches both current and previous period logs in a single contiguous DB query
     * when {@code includePrev} is true, then partitions them in memory in O(n).
     */
    public static SplitTagLogs fetchSplitLogs(
            TagLogRepository tagLogRepository,
            List<Long> tagIds,
            ReportWindow window,
            boolean includePrev) {
        LocalDateTime queryStart = includePrev ? window.prevStart() : window.currStart();
        List<TagLog> allLogs = tagLogRepository.findByTagIdInAndTimestampBetweenOrderByTimestampAsc(
                tagIds, queryStart, window.currEnd());

        Map<Long, List<TagLog>> currByTag = new HashMap<>();
        Map<Long, List<TagLog>> prevByTag = includePrev ? new HashMap<>() : Map.of();

        for (TagLog log : allLogs) {
            Long tagId = log.getTag().getId();
            if (includePrev && log.getTimestamp().isBefore(window.currStart())) {
                prevByTag.computeIfAbsent(tagId, k -> new ArrayList<>()).add(log);
            } else {
                currByTag.computeIfAbsent(tagId, k -> new ArrayList<>()).add(log);
            }
        }
        return new SplitTagLogs(currByTag, prevByTag);
    }
}
