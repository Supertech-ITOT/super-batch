package com.supertech.superbatch.plant.retention.service.impl;

import java.nio.file.Path;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.supertech.superbatch.audit.dto.BatchAuditRequest;
import com.supertech.superbatch.audit.enums.BatchAuditAction;
import com.supertech.superbatch.audit.service.BatchAuditService;
import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.common.exception.ResourceNotFoundException;
import com.supertech.superbatch.manager.license.annotation.RequiresLicense;
import com.supertech.superbatch.manager.module.enums.EntityType;
import com.supertech.superbatch.manager.module.enums.ModuleType;
import com.supertech.superbatch.manager.permission.annotation.RequiresPermission;
import com.supertech.superbatch.plant.retention.dto.DataRetentionRequest;
import com.supertech.superbatch.plant.retention.dto.DataRetentionResponse;
import com.supertech.superbatch.plant.retention.dto.PartitionStorageResponse;
import com.supertech.superbatch.plant.retention.entity.DataRetentionConfig;
import com.supertech.superbatch.plant.retention.mapper.DataRetentionMapper;
import com.supertech.superbatch.plant.retention.repository.DataRetentionConfigRepository;
import com.supertech.superbatch.plant.retention.service.DataRetentionService;
import com.supertech.superbatch.plant.retention.service.DatabaseBackupService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@RequiresLicense()
@RequiresPermission(ModuleType.PLANT_MODEL)
public class DataRetentionServiceImpl implements DataRetentionService {

    private static final long CONFIG_ID = 1L;
    private static final Set<Integer> ALLOWED_MONTHS = Set.of(3, 6, 12, 24, 36);
    private static final Pattern PARTITION_PATTERN = Pattern.compile("^tag_log_y(\\d{4})m(\\d{2})$");
    private static final DateTimeFormatter MONTH_LABEL_FMT = DateTimeFormatter.ofPattern("MMM yyyy");

    private final DataRetentionConfigRepository configRepository;
    private final DataRetentionMapper configMapper;
    private final DatabaseBackupService databaseBackupService;
    private final BatchAuditService batchAuditService;
    private final JdbcTemplate jdbcTemplate;

    @Override
    public DataRetentionResponse getStatus() {
        DataRetentionConfig config = getConfig();
        Long dbSize = jdbcTemplate.queryForObject("SELECT pg_database_size(current_database())", Long.class);
        long databaseSizeBytes = dbSize != null ? dbSize : 0L;

        LocalDate currentMonth = LocalDate.now().withDayOfMonth(1);
        List<PartitionStorageResponse> queried = jdbcTemplate.query(
                """
                SELECT child.relname AS table_name,
                       pg_total_relation_size(child.oid) AS size_bytes,
                       GREATEST(child.reltuples::bigint, 0) AS est_rows
                FROM pg_inherits i
                JOIN pg_class parent ON parent.oid = i.inhparent
                JOIN pg_namespace ns ON ns.oid = parent.relnamespace
                JOIN pg_class child ON child.oid = i.inhrelid
                WHERE parent.relname = 'tag_log'
                  AND ns.nspname = current_schema()
                """,
                (rs, rowNum) -> {
                    String name = rs.getString("table_name");
                    Matcher matcher = PARTITION_PATTERN.matcher(name);
                    if (!matcher.matches()) {
                        return null;
                    }
                    LocalDate monthDate = LocalDate.of(
                            Integer.parseInt(matcher.group(1)),
                            Integer.parseInt(matcher.group(2)),
                            1);
                    return new PartitionStorageResponse(
                            name,
                            monthDate.format(MONTH_LABEL_FMT),
                            monthDate.toString(),
                            rs.getLong("size_bytes"),
                            rs.getLong("est_rows"),
                            monthDate.equals(currentMonth));
                });

        List<PartitionStorageResponse> partitions = new ArrayList<>();
        long totalTagLogSize = 0L;
        long totalRows = 0L;

        for (PartitionStorageResponse p : queried) {
            if (p == null) continue;
            partitions.add(p);
            totalTagLogSize += p.sizeBytes();
            totalRows += p.estimatedRows();
        }
        partitions.sort(Comparator.comparing(PartitionStorageResponse::periodStart).reversed());

        return configMapper.toResponse(
                config,
                databaseBackupService.getBackupDirectory().toString(),
                databaseSizeBytes,
                totalTagLogSize,
                totalRows,
                partitions,
                databaseBackupService.listBackups());
    }

    @Override
    @Transactional
    public DataRetentionResponse updateRetention(DataRetentionRequest request) {
        if (!ALLOWED_MONTHS.contains(request.retentionMonths())) {
            throw new BadRequestException("Retention period must be one of: 3, 6, 12, 24, or 36 months.");
        }

        DataRetentionConfig config = getConfig();
        int oldMonths = config.getRetentionMonths();
        config.setRetentionMonths(request.retentionMonths());
        configRepository.save(config);

        audit(
                EntityType.DATA_RETENTION,
                BatchAuditAction.UPDATED,
                Map.of("retentionMonths", oldMonths),
                Map.of("retentionMonths", request.retentionMonths()));
        return getStatus();
    }

    @Override
    public DataRetentionResponse createDbBackup() {
        Path created = databaseBackupService.runBackup();
        audit(
                EntityType.DATABASE_BACKUP,
                BatchAuditAction.CREATED,
                null,
                Map.of("fileName", created.getFileName().toString()));
        return getStatus();
    }

    @Override
    public Path getDbBackupFile(String fileName) {
        return databaseBackupService.getBackupFile(fileName);
    }

    @Override
    public DataRetentionResponse deleteDbBackup(String fileName) {
        databaseBackupService.deleteBackupFile(fileName);
        audit(
                EntityType.DATABASE_BACKUP,
                BatchAuditAction.DELETED,
                Map.of("fileName", fileName),
                null);
        return getStatus();
    }

    private void audit(EntityType entity, BatchAuditAction action, Object oldData, Object newData) {
        batchAuditService.save(BatchAuditRequest.builder()
                .entity(entity)
                .module(ModuleType.PLANT_MODEL)
                .action(action)
                .oldData(oldData)
                .newData(newData)
                .build());
    }

    private DataRetentionConfig getConfig() {
        return configRepository.findById(CONFIG_ID)
                .orElseThrow(() -> new ResourceNotFoundException("Data retention configuration not found."));
    }
}
