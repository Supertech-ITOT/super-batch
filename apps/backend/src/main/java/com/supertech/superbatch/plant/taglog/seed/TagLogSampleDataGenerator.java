package com.supertech.superbatch.plant.taglog.seed;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Random;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.supertech.superbatch.plant.tag.entity.Tag;
import com.supertech.superbatch.plant.tag.enums.TagDataType;
import com.supertech.superbatch.plant.tag.repository.TagRepository;
import com.supertech.superbatch.plant.taglog.entity.TagLog;
import com.supertech.superbatch.plant.taglog.repository.TagLogRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Generates sample TagLog data on startup for all available (non-deleted) numeric tags
 * so Consumption Reports can be tested before OPC-UA acquisition is ready.
 *
 * Disable anytime via: app.sample-data.tag-logs.enabled=false
 * Or simply delete this single file once OPC-UA is live.
 */
@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.sample-data.tag-logs.enabled", havingValue = "true", matchIfMissing = true)
public class TagLogSampleDataGenerator implements ApplicationRunner {

    private static final Set<TagDataType> NUMERIC_TYPES = EnumSet.of(
            TagDataType.INTEGER,
            TagDataType.LONG,
            TagDataType.FLOAT,
            TagDataType.DOUBLE);

    private static final Set<TagDataType> INTEGRAL_TYPES = EnumSet.of(
            TagDataType.INTEGER,
            TagDataType.LONG);

    private final TagRepository tagRepository;
    private final TagLogRepository tagLogRepository;

    @Value("${app.sample-data.tag-logs.days:60}")
    private int days;

    @Value("${app.sample-data.tag-logs.readings-per-day:24}")
    private int readingsPerDay;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        List<Tag> availableTags = tagRepository.findByDeletedFalse().stream()
                .filter(tag -> NUMERIC_TYPES.contains(tag.getDataType()))
                .toList();

        if (availableTags.isEmpty()) {
            log.info("[SampleTagLog] No available numeric tags found; skipping sample data generation.");
            return;
        }

        int safeDays = Math.max(1, Math.min(365, days));
        int safeReadingsPerDay = Math.max(1, Math.min(24, readingsPerDay));
        int intervalMinutes = Math.max(1, (24 * 60) / safeReadingsPerDay);

        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(safeDays - 1L);
        Random random = new Random(42L);

        int tagsSeeded = 0;
        int totalLogsCreated = 0;

        for (int tIdx = 0; tIdx < availableTags.size(); tIdx++) {
            Tag tag = availableTags.get(tIdx);

            // Idempotent: skip tags that already have logged data
            if (tagLogRepository.findFirstByTagIdOrderByLoggedAtDesc(tag.getId()).isPresent()) {
                continue;
            }

            boolean isIntegral = INTEGRAL_TYPES.contains(tag.getDataType());
            double runningTotal = 1000.0 + (tIdx * 450.0);
            double baseRate = 12.0 + (tIdx * 5.5);
            List<TagLog> batch = new ArrayList<>(safeDays * safeReadingsPerDay);

            for (int d = 0; d < safeDays; d++) {
                LocalDate currentDay = startDate.plusDays(d);
                // Slightly lower consumption on weekends + gentle trend wave
                double dayOfWeekFactor = currentDay.getDayOfWeek().getValue() >= 6 ? 0.72 : 1.0;
                double trendFactor = 1.0 + Math.sin(d / 6.0) * 0.18;

                for (int r = 0; r < safeReadingsPerDay; r++) {
                    LocalDateTime ts = currentDay.atStartOfDay().plusMinutes((long) r * intervalMinutes);
                    int hour = ts.getHour();
                    double shiftFactor = (hour >= 8 && hour <= 18) ? 1.35 : 0.75;

                    double delta = Math.max(
                            0.5,
                            (baseRate / Math.max(1.0, safeReadingsPerDay / 4.0))
                                    * dayOfWeekFactor
                                    * trendFactor
                                    * shiftFactor
                                    * (0.75 + random.nextDouble() * 0.5));

                    runningTotal += delta;
                    String formattedValue = isIntegral
                            ? String.valueOf(Math.round(runningTotal))
                            : String.valueOf(round(runningTotal));

                    String quality = random.nextDouble() < 0.02 ? "BAD" : "GOOD";

                    batch.add(TagLog.builder()
                            .tag(tag)
                            .value(formattedValue)
                            .quality(quality)
                            .loggedAt(ts)
                            .build());
                }
            }

            tagLogRepository.saveAll(batch);
            tagsSeeded++;
            totalLogsCreated += batch.size();
        }

        if (tagsSeeded > 0) {
            log.info("[SampleTagLog] Seeded {} readings across {} tag(s) ({} days, {} readings/day).",
                    totalLogsCreated, tagsSeeded, safeDays, safeReadingsPerDay);
        } else {
            log.info("[SampleTagLog] All {} numeric tag(s) already have TagLog data; nothing seeded.",
                    availableTags.size());
        }
    }

    private double round(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }
}
