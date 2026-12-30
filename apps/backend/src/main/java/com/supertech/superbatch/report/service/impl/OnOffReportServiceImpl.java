package com.supertech.superbatch.report.service.impl;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.supertech.superbatch.manager.license.annotation.RequiresLicense;
import com.supertech.superbatch.manager.module.enums.ModuleType;
import com.supertech.superbatch.manager.permission.annotation.RequiresPermission;
import com.supertech.superbatch.plant.tag.entity.Tag;
import com.supertech.superbatch.plant.tag.enums.TagDataType;
import com.supertech.superbatch.plant.tag.repository.TagRepository;
import com.supertech.superbatch.plant.taglog.entity.TagLog;
import com.supertech.superbatch.plant.taglog.repository.TagLogRepository;
import com.supertech.superbatch.report.dto.OnOffReportRequest;
import com.supertech.superbatch.report.dto.OnOffReportResponse;
import com.supertech.superbatch.report.dto.OnOffReportResponse.OnOffPeriodRow;
import com.supertech.superbatch.report.dto.OnOffReportResponse.OnOffSession;
import com.supertech.superbatch.report.dto.OnOffReportResponse.OnOffSummary;
import com.supertech.superbatch.report.dto.OnOffReportResponse.TagOnOffSeries;
import com.supertech.superbatch.report.helper.ConsumptionPeriodBucketer;
import com.supertech.superbatch.report.helper.ConsumptionPeriodBucketer.PeriodBucketDef;
import com.supertech.superbatch.report.helper.OnOffCalculator;
import com.supertech.superbatch.report.helper.OnOffCalculator.ComputeResult;
import com.supertech.superbatch.report.helper.OnOffCalculator.ParseResult;
import com.supertech.superbatch.report.helper.OnOffReportBuilder;
import com.supertech.superbatch.report.helper.ReportWindowHelper;
import com.supertech.superbatch.report.helper.ReportWindowHelper.ReportWindow;
import com.supertech.superbatch.report.helper.ReportWindowHelper.SplitTagLogs;
import com.supertech.superbatch.report.service.OnOffReportService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@RequiresPermission(ModuleType.REPORT)
@RequiresLicense()
public class OnOffReportServiceImpl implements OnOffReportService {

    private static final Set<TagDataType> ALLOWED_TYPES = EnumSet.of(TagDataType.BOOLEAN);

    private final TagRepository tagRepository;
    private final TagLogRepository tagLogRepository;

    @Override
    @Transactional(readOnly = true)
    public OnOffReportResponse generateOnOffReport(OnOffReportRequest req) {
        ReportWindow window = ReportWindowHelper.resolveWindow(
                req.getTagIds(), req.getStartDate(), req.getEndDate(), req.getDayStartHour());

        boolean includePrev = Boolean.TRUE.equals(req.getIncludePreviousPeriod());
        boolean goodOnly = Boolean.TRUE.equals(req.getGoodQualityOnly());
        boolean showLogs = !Boolean.FALSE.equals(req.getShowLogs());
        boolean showBadQuality = !Boolean.FALSE.equals(req.getShowBadQuality());
        boolean showSessions = !Boolean.FALSE.equals(req.getShowSessions());

        List<Tag> tags = ReportWindowHelper.fetchOrderedTags(
                tagRepository,
                req.getTagIds(),
                ALLOWED_TYPES,
                "ON-OFF report only supports BOOLEAN data type tags");
        List<Long> validTagIds = tags.stream().map(Tag::getId).toList();

        SplitTagLogs logs = ReportWindowHelper.fetchSplitLogs(tagLogRepository, validTagIds, window, includePrev);
        Map<Long, Boolean> currInitialStates = resolveInitialStates(validTagIds, window.currStart(), goodOnly);
        Map<Long, Boolean> prevInitialStates = includePrev
                ? resolveInitialStates(validTagIds, window.prevStart(), goodOnly)
                : Map.of();

        List<PeriodBucketDef> currDefs = ConsumptionPeriodBucketer.buildClamped(
                window.currStart(), window.currEnd(), window.dayStartHour());
        List<PeriodBucketDef> prevDefs = includePrev
                ? ConsumptionPeriodBucketer.buildClamped(window.prevStart(), window.prevEnd(), window.dayStartHour())
                : List.of();

        List<TagOnOffSeries> series = new ArrayList<>(tags.size());
        List<OnOffSession> allSessions = showSessions ? new ArrayList<>() : List.of();
        int badTotal = 0;
        int skippedTotal = 0;
        int totalSessionCount = 0;
        long totalSessionSeconds = 0;
        long maxSessionSeconds = 0;

        for (Tag tag : tags) {
            ParseResult currParsed = OnOffCalculator.parseLogs(
                    logs.currByTag().getOrDefault(tag.getId(), List.of()), goodOnly, showBadQuality);
            if (showBadQuality) {
                badTotal += currParsed.badQualityCount();
            }
            skippedTotal += currParsed.skippedCount();

            ComputeResult currResult = OnOffCalculator.compute(
                    tag, currDefs, currParsed.logs(),
                    currInitialStates.getOrDefault(tag.getId(), Boolean.FALSE),
                    window.currStart(), window.currEnd(),
                    showLogs, showBadQuality, showSessions);
            if (showSessions) {
                allSessions.addAll(currResult.sessions());
            }
            totalSessionCount += currResult.sessionCount();
            totalSessionSeconds += currResult.totalSessionSeconds();
            maxSessionSeconds = Math.max(maxSessionSeconds, currResult.longestSessionSeconds());

            ComputeResult prevResult = null;
            if (includePrev) {
                ParseResult prevParsed = OnOffCalculator.parseLogs(
                        logs.prevByTag().getOrDefault(tag.getId(), List.of()), goodOnly, false);
                prevResult = OnOffCalculator.compute(
                        tag, prevDefs, prevParsed.logs(),
                        prevInitialStates.getOrDefault(tag.getId(), Boolean.FALSE),
                        window.prevStart(), window.prevEnd(),
                        false, false, false);
            }

            series.add(OnOffReportBuilder.buildSeries(
                    tag, currResult, prevResult,
                    showBadQuality ? currParsed.badQualityCount() : 0,
                    includePrev, showLogs));
        }

        if (showSessions) {
            allSessions.sort(Comparator.comparing(OnOffSession::getStartTime).thenComparing(OnOffSession::getTagName));
        }

        long grandRunSeconds = series.stream().mapToLong(TagOnOffSeries::getTotalRunSeconds).sum();
        series.forEach(s -> s.setSharePercent(
                grandRunSeconds > 0 ? OnOffCalculator.round((s.getTotalRunSeconds() * 100.0) / grandRunSeconds) : 0.0));

        List<OnOffPeriodRow> rows = OnOffReportBuilder.buildPeriodRows(currDefs, series, includePrev, showLogs, showBadQuality);
        long avgSessionSeconds = totalSessionCount > 0 ? totalSessionSeconds / totalSessionCount : 0L;
        OnOffSummary summary = OnOffReportBuilder.buildSummary(
                series, rows, grandRunSeconds, avgSessionSeconds, maxSessionSeconds,
                includePrev, showLogs, showBadQuality ? badTotal : 0, skippedTotal);

        return OnOffReportResponse.builder()
                .startDate(window.currStart())
                .endDate(window.currEnd())
                .totalDays(window.totalDays())
                .previousPeriodStart(includePrev ? window.prevStart() : null)
                .previousPeriodEnd(includePrev ? window.prevEnd() : null)
                .goodQualityOnly(goodOnly)
                .dayStartHour(window.dayStartHour())
                .summary(summary)
                .tags(series)
                .rows(rows)
                .sessions(allSessions)
                .build();
    }

    private Map<Long, Boolean> resolveInitialStates(List<Long> tagIds, LocalDateTime before, boolean goodOnly) {
        List<TagLog> latest = tagLogRepository.findLatestBeforeForTags(tagIds, before, goodOnly);
        Map<Long, Boolean> states = new HashMap<>(latest.size());
        for (TagLog log : latest) {
            Boolean state = OnOffCalculator.parseState(log.getValue());
            states.put(log.getTag().getId(), Boolean.TRUE.equals(state));
        }
        return states;
    }
}
