package com.supertech.superbatch.plant.taglog.seed;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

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

@Slf4j
@Component
@ConditionalOnProperty(name = "app.seed.sample-tag-logs", havingValue = "true")
@RequiredArgsConstructor
public class OnOffSampleSeedRunner implements ApplicationRunner {

    private static final int DAYS = 30;
    private static final int CYCLES_PER_DAY = 3;

    private final TagRepository tagRepository;
    private final TagLogRepository tagLogRepository;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        // Uncomment to seed last 30 days of sample ON-OFF TagLogs on startup
        seed();
    }

    private void seed() {
        List<Tag> tags = tagRepository.findByDeletedFalse().stream()
                .filter(t -> t.getDataType() == TagDataType.BOOLEAN)
                .toList();
        if (tags.isEmpty()) {
            return;
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime rangeStart = now.toLocalDate().minusDays(DAYS - 1L).atStartOfDay();
        int slotMinutes = Math.max(30, (24 * 60) / CYCLES_PER_DAY);
        Random random = new Random(99L);
        int created = 0;

        for (Tag tag : tags) {
            if (tagLogRepository.findFirstByTagIdOrderByTimestampDesc(tag.getId()).isPresent()) {
                continue;
            }
            List<TagLog> batch = new ArrayList<>();
            for (int d = 0; d < DAYS; d++) {
                LocalDateTime dayStart = rangeStart.plusDays(d);
                for (int c = 0; c < CYCLES_PER_DAY; c++) {
                    int offset = (c * slotMinutes) + random.nextInt(Math.max(1, slotMinutes / 3));
                    int runMinutes = 30 + random.nextInt(Math.max(15, Math.min(180, slotMinutes / 2)));
                    LocalDateTime startTs = dayStart.plusMinutes(offset);
                    LocalDateTime stopTs = startTs.plusMinutes(runMinutes);
                    if (startTs.isAfter(now)) {
                        break;
                    }
                    batch.add(TagLog.builder()
                            .tag(tag)
                            .value("1")
                            .quality(random.nextDouble() < 0.02 ? "BAD" : "GOOD")
                            .timestamp(startTs)
                            .build());
                    if (!stopTs.isAfter(now)) {
                        batch.add(TagLog.builder()
                                .tag(tag)
                                .value("0")
                                .quality(random.nextDouble() < 0.02 ? "BAD" : "GOOD")
                                .timestamp(stopTs)
                                .build());
                    }
                }
            }
            tagLogRepository.saveAll(batch);
            created += batch.size();
        }
        log.info("[OnOffSampleSeed] Inserted {} sample ON-OFF TagLog rows.", created);
    }
}
