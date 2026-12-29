package com.supertech.superbatch.plant.retention.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.supertech.superbatch.plant.retention.entity.DataRetentionConfig;

public interface DataRetentionConfigRepository extends JpaRepository<DataRetentionConfig, Long> {
}
