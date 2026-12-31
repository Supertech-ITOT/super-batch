package com.supertech.superbatch.plant.taglog.seed;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Random;
import java.util.Set;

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
public class ConsumptionSampleSeedRunner implements ApplicationRunner {

    private static final int DAYS = 60;
    private static final int READINGS_PER_DAY = 24;
    private static final Set<TagDataType> ALLOWED_TYPES = EnumSet.of(
            TagDataType.DOUBLE, TagDataType.FLOAT, TagDataType.INTEGER);

    private final TagRepository tagRepository;
    private final TagLogRepository tagLogRepository;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        // Uncomment to seed last 60 days of sample Consumption TagLogs on startup
        seed();
    }

    private void seed() {
        List<Tag> tags = tagRepository.findByDeletedFalse().stream()
                .filter(t -> ALLOWED_TYPES.contains(t.getDataType()))
                .toList();
        if (tags.isEmpty()) {
            return;
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime rangeStart = now.toLocalDate().minusDays(DAYS - 1L).atStartOfDay();
        int stepMinutes = (24 * 60) / READINGS_PER_DAY;
        Random random = new Random(42L);
        int created = 0;

        for (int t = 0; t < tags.size(); t++) {
            Tag tag = tags.get(t);
            if (tagLogRepository.findFirstByTagIdOrderByTimestampDesc(tag.getId()).isPresent()) {
                continue;
            }
            boolean isInt = tag.getDataType() == TagDataType.INTEGER;
            double total = 1000.0 + (t * 450.0);
            double baseRate = 12.0 + (t * 5.5);
            List<TagLog> batch = new ArrayList<>(DAYS * READINGS_PER_DAY);

            for (int d = 0; d < DAYS; d++) {
                LocalDateTime day = rangeStart.plusDays(d);
                double dayFactor = day.getDayOfWeek().getValue() >= 6 ? 0.72 : 1.0;
                double trend = 1.0 + Math.sin(d / 6.0) * 0.18;
                for (int r = 0; r < READINGS_PER_DAY; r++) {
                    LocalDateTime ts = day.plusMinutes((long) r * stepMinutes);
                    if (ts.isAfter(now)) {
                        break;
                    }
                    double shift = (ts.getHour() >= 8 && ts.getHour() <= 18) ? 1.35 : 0.75;
                    double delta = Math.max(0.5, (baseRate / (READINGS_PER_DAY / 4.0))
                            * dayFactor * trend * shift * (0.75 + random.nextDouble() * 0.5));
                    total += delta;
                    String val = isInt
                            ? String.valueOf(Math.round(total))
                            : String.valueOf(BigDecimal.valueOf(total).setScale(2, RoundingMode.HALF_UP).doubleValue());
                    batch.add(TagLog.builder()
                            .tag(tag)
                            .value(val)
                            .quality(random.nextDouble() < 0.02 ? "BAD" : "GOOD")
                            .timestamp(ts)
                            .build());
                }
            }
            tagLogRepository.saveAll(batch);
            created += batch.size();
        }
        log.info("[ConsumptionSampleSeed] Inserted {} sample TagLog rows.", created);
    }
}
