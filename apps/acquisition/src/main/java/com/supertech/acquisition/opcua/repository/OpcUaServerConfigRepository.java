package com.supertech.acquisition.opcua.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;

public interface OpcUaServerConfigRepository extends JpaRepository<OpcUaServerConfig, Long> {
    Optional<OpcUaServerConfig> findByIdAndDeletedFalse(Long id);

    List<OpcUaServerConfig> findAllByDeletedFalse();

    @Query("SELECT o.id FROM OpcUaServerConfig o WHERE o.deleted = false")
    List<Long> findAllIdsByDeletedFalse();
}
