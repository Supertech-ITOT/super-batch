package com.supertech.superbatch.plant.retention.service;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.common.exception.ResourceNotFoundException;
import com.supertech.superbatch.plant.retention.dto.ArchiveFileResponse;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class DatabaseBackupService {

    private static final Pattern JDBC_URL_PATTERN = Pattern.compile("^jdbc:postgresql://([^:/]+)(?::(\\d+))?/([^?;]+)");
    private static final Pattern BACKUP_FILE_PATTERN = Pattern.compile("^[A-Za-z0-9._-]+\\.backup$");
    private static final DateTimeFormatter FILE_TS_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd_HHmmss_SSS");
    private static final long BACKUP_TIMEOUT_MINUTES = 10L;
    private static final int MAX_LOG_OUTPUT_CHARS = 8192;

    private final String datasourceUrl;
    private final String datasourceUsername;
    private final String datasourcePassword;
    private final String configuredPgDump;

    public DatabaseBackupService(
            @Value("${spring.datasource.url}") String datasourceUrl,
            @Value("${spring.datasource.username}") String datasourceUsername,
            @Value("${spring.datasource.password}") String datasourcePassword,
            @Value("${superbatch.db-backup.pg-dump-path:}") String configuredPgDump) {
        this.datasourceUrl = datasourceUrl;
        this.datasourceUsername = datasourceUsername;
        this.datasourcePassword = datasourcePassword;
        this.configuredPgDump = configuredPgDump;
    }

    /**
     * Runs automatically at 01:30 AM on the 1st day of every month.
     */
    @Scheduled(cron = "${superbatch.db-backup.cron:0 30 1 1 * *}")
    public void scheduledMonthlyBackup() {
        try {
            runBackup();
        } catch (Exception ex) {
            log.warn("[DB BACKUP] Scheduled monthly backup failed: {}", ex.getMessage());
        }
    }

    public synchronized Path runBackup() {
        Matcher matcher = JDBC_URL_PATTERN.matcher(datasourceUrl);
        if (!matcher.find()) {
            throw new BadRequestException("Unsupported PostgreSQL datasource URL format.");
        }

        String host = matcher.group(1);
        String port = matcher.group(2) != null ? matcher.group(2) : "5432";
        String dbName = matcher.group(3);

        Path dir = getBackupDirectory();
        try {
            Files.createDirectories(dir);
        } catch (IOException ex) {
            throw new BadRequestException("Failed to create database backup directory.");
        }

        String fileName = "superbatch_" + LocalDateTime.now().format(FILE_TS_FMT) + ".backup";
        Path target = dir.resolve(fileName);
        Path tempFile = dir.resolve(fileName + ".tmp");
        String pgDump = resolvePgDumpExecutable();

        ProcessBuilder pb = new ProcessBuilder(
                pgDump,
                "-h", host,
                "-p", port,
                "-U", datasourceUsername,
                "--format=custom",
                "--compress=9",
                "--no-owner",
                "--no-privileges",
                "--file=" + tempFile.toAbsolutePath(),
                dbName);
        pb.environment().put("PGPASSWORD", datasourcePassword);
        pb.redirectErrorStream(true);

        Process process = null;
        try {
            process = pb.start();
            StringBuilder output = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    if (output.length() < MAX_LOG_OUTPUT_CHARS) {
                        output.append(line).append('\n');
                    }
                }
            }

            boolean finished = process.waitFor(BACKUP_TIMEOUT_MINUTES, TimeUnit.MINUTES);
            if (!finished) {
                process.destroyForcibly();
                Files.deleteIfExists(tempFile);
                throw new BadRequestException("Database backup timed out after " + BACKUP_TIMEOUT_MINUTES + " minutes.");
            }

            int exitCode = process.exitValue();
            if (exitCode != 0) {
                Files.deleteIfExists(tempFile);
                String reason = output.toString().trim();
                log.warn("[DB BACKUP] pg_dump failed | Exit: {} | Output: {}", exitCode, reason);
                throw new BadRequestException(reason.isEmpty() ? "Database backup failed (pg_dump exit " + exitCode + ")." : reason);
            }

            if (!Files.isRegularFile(tempFile) || Files.size(tempFile) == 0L) {
                Files.deleteIfExists(tempFile);
                throw new BadRequestException("Database backup produced an empty file.");
            }

            try {
                Files.move(tempFile, target, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
            } catch (AtomicMoveNotSupportedException ex) {
                Files.move(tempFile, target, StandardCopyOption.REPLACE_EXISTING);
            }

            log.info("[DB BACKUP] Completed | File: {} | Size: {} bytes", target.getFileName(), Files.size(target));
            return target;
        } catch (BadRequestException ex) {
            throw ex;
        } catch (InterruptedException ex) {
            if (process != null) {
                process.destroyForcibly();
            }
            Thread.currentThread().interrupt();
            safeDelete(tempFile);
            throw new BadRequestException("Database backup was interrupted.");
        } catch (Exception ex) {
            if (process != null) {
                process.destroyForcibly();
            }
            safeDelete(tempFile);
            throw new BadRequestException("Failed to execute pg_dump: " + ex.getMessage());
        }
    }

    public Path getBackupDirectory() {
        String programData = System.getenv("PROGRAMDATA");
        if (programData == null || programData.isBlank()) {
            programData = "C:/ProgramData";
        }
        return Paths.get(programData, "Supertech", "SuperBatch", "Data", "Archive", "Database");
    }

    public List<ArchiveFileResponse> listBackups() {
        Path dir = getBackupDirectory();
        if (!Files.exists(dir)) {
            return List.of();
        }
        try (Stream<Path> stream = Files.list(dir)) {
            return stream
                    .filter(p -> Files.isRegularFile(p) && p.getFileName().toString().endsWith(".backup"))
                    .map(p -> {
                        try {
                            long size = Files.size(p);
                            Instant modified = Files.getLastModifiedTime(p).toInstant();
                            LocalDateTime archivedAt = LocalDateTime.ofInstant(modified, ZoneId.systemDefault());
                            return new ArchiveFileResponse(p.getFileName().toString(), size, archivedAt);
                        } catch (IOException e) {
                            return null;
                        }
                    })
                    .filter(a -> a != null)
                    .sorted(Comparator.comparing(ArchiveFileResponse::fileName).reversed())
                    .toList();
        } catch (IOException e) {
            return List.of();
        }
    }

    public Path getBackupFile(String fileName) {
        if (fileName == null || !BACKUP_FILE_PATTERN.matcher(fileName).matches()) {
            throw new BadRequestException("Invalid backup file name.");
        }
        Path dir = getBackupDirectory().normalize();
        Path filePath = dir.resolve(fileName).normalize();
        if (!filePath.startsWith(dir)) {
            throw new BadRequestException("Invalid backup file path.");
        }
        if (!Files.isRegularFile(filePath)) {
            throw new ResourceNotFoundException("Backup file not found.");
        }
        return filePath;
    }

    private void safeDelete(Path path) {
        try {
            Files.deleteIfExists(path);
        } catch (IOException ignored) {
        }
    }

    public void deleteBackupFile(String fileName) {
        Path filePath = getBackupFile(fileName);
        try {
            Files.deleteIfExists(filePath);
            log.info("[DB BACKUP] Deleted | File: {}", filePath.getFileName());
        } catch (IOException ex) {
            throw new BadRequestException("Failed to delete backup file: " + ex.getMessage());
        }
    }

    private String resolvePgDumpExecutable() {
        if (configuredPgDump != null && !configuredPgDump.isBlank()) {
            return configuredPgDump;
        }
        // Auto-detect on Windows under C:\Program Files\PostgreSQL\*\bin\pg_dump.exe
        Path pgRoot = Paths.get("C:", "Program Files", "PostgreSQL");
        if (Files.isDirectory(pgRoot)) {
            try (Stream<Path> versions = Files.list(pgRoot)) {
                List<Path> found = versions
                        .map(v -> v.resolve("bin").resolve("pg_dump.exe"))
                        .filter(Files::isRegularFile)
                        .sorted(Comparator.reverseOrder())
                        .toList();
                if (!found.isEmpty()) {
                    return found.get(0).toAbsolutePath().toString();
                }
            } catch (IOException ignored) {
            }
        }
        return "pg_dump";
    }
}
