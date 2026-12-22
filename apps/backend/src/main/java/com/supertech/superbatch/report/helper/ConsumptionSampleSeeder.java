package com.supertech.superbatch.report.helper;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.plant.tag.entity.Tag;
import com.supertech.superbatch.plant.taglog.entity.TagLog;
import com.supertech.superbatch.plant.taglog.repository.TagLogRepository;
import com.supertech.superbatch.report.dto.ConsumptionSampleSeedResponse;
import com.supertech.superbatch.report.enums.ConsumptionCalculationMode;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class ConsumptionSampleSeeder {

    private final TagLogRepository tagLogRepository;

    public ConsumptionSampleSeedResponse seed(
            List<Tag> tags,
            int days,
            int readingsPerDay,
            ConsumptionCalculationMode mode,
            boolean replaceExisting) {
        int safeDays = Math.max(1, Math.min(365, days));
        int safePerDay = Math.max(1, Math.min(24, readingsPerDay));
        int stepMinutes = Math.max(1, (24 * 60) / safePerDay);

        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(safeDays - 1L);
        LocalDateTime rangeStart = startDate.atStartOfDay();
        LocalDateTime rangeEnd = today.atTime(LocalTime.of(23, 59, 59));

        if (replaceExisting) {
            List<Long> ids = tags.stream().map(Tag::getId).toList();
            List<TagLog> existing = tagLogRepository.findByTagIdInAndLoggedAtBetweenOrderByLoggedAtAsc(
                    ids, rangeStart, rangeEnd);
            if (!existing.isEmpty()) {
                tagLogRepository.deleteAllInBatch(existing);
            }
        }

        List<TagLog> toSave = new ArrayList<>();
        Random random = new Random(42L);
        for (int t = 0; t < tags.size(); t++) {
            double total = 1000.0 + (t * 450.0);
            double baseRate = 12.0 + (t * 5.5);
            for (int d = 0; d < safeDays; d++) {
                LocalDate day = startDate.plusDays(d);
                double dayFactor = day.getDayOfWeek().getValue() >= 6 ? 0.72 : 1.0;
                double trend = 1.0 + Math.sin(d / 6.0) * 0.18;
                for (int r = 0; r < safePerDay; r++) {
                    LocalDateTime ts = day.atStartOfDay().plusMinutes((long) r * stepMinutes);
                    double shift = (ts.getHour() >= 8 && ts.getHour() <= 18) ? 1.35 : 0.75;
                    double delta = Math.max(0.5, (baseRate / Math.max(1, safePerDay / 4.0))
                            * dayFactor * trend * shift * (0.75 + random.nextDouble() * 0.5));
                    double value = mode == ConsumptionCalculationMode.TOTALIZER ? (total += delta) : delta;
                    toSave.add(TagLog.builder()
                            .tag(tags.get(t))
                            .value(String.valueOf(ConsumptionCalculator.round(value)))
                            .quality(random.nextDouble() < 0.02 ? "BAD" : "GOOD")
                            .loggedAt(ts)
                            .build());
                }
            }
        }

        tagLogRepository.saveAll(toSave);
        return ConsumptionSampleSeedResponse.builder()
                .tagsSeeded(tags.size())
                .logsCreated(toSave.size())
                .rangeStart(rangeStart)
                .rangeEnd(rangeEnd)
                .build();
    }
}
