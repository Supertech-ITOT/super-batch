package com.supertech.superbatch.plant.retention.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "data_retention_config")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DataRetentionConfig {

    @Id
    private Long id;

    @Column(name = "retention_months", nullable = false)
    private Integer retentionMonths;

    @Column(name = "auto_archive", nullable = false)
    @Builder.Default
    private boolean autoArchive = true;

    @Column(name = "last_cleanup_at")
    private LocalDateTime lastCleanupAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
