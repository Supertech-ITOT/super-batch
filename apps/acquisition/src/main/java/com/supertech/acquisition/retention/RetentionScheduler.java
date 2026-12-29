package com.supertech.acquisition.retention;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class RetentionScheduler {

    private static final Pattern PARTITION_PATTERN = Pattern.compile("^tag_log_y(\\d{4})m(\\d{2})$");
    private static final DateTimeFormatter SUFFIX_FMT = DateTimeFormatter.ofPattern("'y'yyyy'm'MM");

    private final JdbcTemplate jdbcTemplate;

    @EventListener(ApplicationReadyEvent.class)
    public void onStartup() {
        runMaintenance();
    }

    @Scheduled(cron = "${opcua.retention.cron:0 0 2 * * *}")
    public void runMaintenance() {
        try {
            ensureFuturePartitions(3);
            int retentionMonths = getRetentionMonths();
            int dropped = dropExpiredPartitions(retentionMonths);
            jdbcTemplate.update("UPDATE data_retention_config SET last_cleanup_at = NOW(), updated_at = NOW() WHERE id = 1");
            log.info("[RETENTION] Completed | Policy: {} months | Dropped partitions: {}", retentionMonths, dropped);
        } catch (Exception ex) {
            log.warn("[RETENTION] Maintenance failed | Reason: {}", ex.getMessage());
        }
    }

    private void ensureFuturePartitions(int monthsAhead) {
        LocalDate current = LocalDate.now().withDayOfMonth(1);
        for (int i = 0; i <= monthsAhead; i++) {
            LocalDate start = current.plusMonths(i);
            LocalDate end = start.plusMonths(1);
            String name = "tag_log_" + start.format(SUFFIX_FMT);
            String sql = String.format(
                    "CREATE TABLE IF NOT EXISTS %s PARTITION OF tag_log FOR VALUES FROM ('%s') TO ('%s')",
                    name, start, end);
            jdbcTemplate.execute(sql);
        }
    }

    private int getRetentionMonths() {
        Integer months = jdbcTemplate.queryForObject(
                "SELECT retention_months FROM data_retention_config WHERE id = 1",
                Integer.class);
        return months != null && months > 0 ? months : 12;
    }

    private int dropExpiredPartitions(int retentionMonths) {
        LocalDate cutoff = LocalDate.now().withDayOfMonth(1).minusMonths(retentionMonths);
        List<String> partitions = jdbcTemplate.queryForList(
                """
                SELECT child.relname
                FROM pg_inherits i
                JOIN pg_class parent ON parent.oid = i.inhparent
                JOIN pg_class child ON child.oid = i.inhrelid
                WHERE parent.relname = 'tag_log'
                """,
                String.class);

        int dropped = 0;
        for (String name : partitions) {
            Matcher matcher = PARTITION_PATTERN.matcher(name);
            if (!matcher.matches()) {
                continue;
            }
            int year = Integer.parseInt(matcher.group(1));
            int month = Integer.parseInt(matcher.group(2));
            LocalDate partitionMonth = LocalDate.of(year, month, 1);

            if (partitionMonth.isBefore(cutoff)) {
                jdbcTemplate.execute("DROP TABLE IF EXISTS " + name);
                dropped++;
                log.info("[RETENTION] Dropped expired partition | Table: {}", name);
            }
        }
        return dropped;
    }
}
