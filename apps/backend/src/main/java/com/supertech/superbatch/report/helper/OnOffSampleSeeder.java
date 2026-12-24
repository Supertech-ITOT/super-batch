package com.supertech.superbatch.report.helper;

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

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class OnOffSampleSeeder {

    private final TagLogRepository tagLogRepository;

    public ConsumptionSampleSeedResponse seed(
            List<Tag> tags,
            int days,
            int cyclesPerDay,
            boolean replaceExisting) {
        int safeDays = Math.max(1, Math.min(365, days));
        int safeCycles = Math.max(1, Math.min(12, cyclesPerDay));

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime rangeStart = now.toLocalDate().minusDays(safeDays - 1L).atStartOfDay();
        LocalDateTime rangeEnd = now.toLocalDate().atTime(LocalTime.of(23, 59, 59));

        if (replaceExisting) {
            List<Long> ids = tags.stream().map(Tag::getId).toList();
            List<TagLog> existing = tagLogRepository.findByTagIdInAndLoggedAtBetweenOrderByLoggedAtAsc(
                    ids, rangeStart, rangeEnd);
            if (!existing.isEmpty()) {
                tagLogRepository.deleteAllInBatch(existing);
            }
        }

        List<TagLog> toSave = new ArrayList<>();
        Random random = new Random(99L);
        int slotMinutes = Math.max(30, (24 * 60) / safeCycles);

        for (int t = 0; t < tags.size(); t++) {
            Tag tag = tags.get(t);
            for (int d = 0; d < safeDays; d++) {
                LocalDateTime dayStart = rangeStart.plusDays(d);
                for (int c = 0; c < safeCycles; c++) {
                    int baseOffset = (c * slotMinutes) + random.nextInt(Math.max(1, slotMinutes / 3));
                    int runMinutes = 30 + random.nextInt(Math.max(15, Math.min(180, slotMinutes / 2)));

                    LocalDateTime startTs = dayStart.plusMinutes(baseOffset);
                    LocalDateTime stopTs = startTs.plusMinutes(runMinutes);

                    if (startTs.isAfter(now)) {
                        continue;
                    }

                    toSave.add(TagLog.builder()
                            .tag(tag)
                            .value("1")
                            .quality(random.nextDouble() < 0.02 ? "BAD" : "GOOD")
                            .loggedAt(startTs)
                            .build());

                    if (!stopTs.isAfter(now) && !stopTs.isAfter(rangeEnd)) {
                        toSave.add(TagLog.builder()
                                .tag(tag)
                                .value("0")
                                .quality("GOOD")
                                .loggedAt(stopTs)
                                .build());
                    }
                }
            }
        }

        tagLogRepository.saveAll(toSave);
        return ConsumptionSampleSeedResponse.builder()
                .tagsSeeded(tags.size())
                .logsCreated(toSave.size())
                .rangeStart(rangeStart)
                .rangeEnd(now.isBefore(rangeEnd) ? now : rangeEnd)
                .build();
    }
}
