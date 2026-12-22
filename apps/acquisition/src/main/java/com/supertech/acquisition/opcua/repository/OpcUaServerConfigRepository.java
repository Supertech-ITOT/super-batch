package com.supertech.acquisition.opcua.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;

public interface OpcUaServerConfigRepository extends JpaRepository<OpcUaServerConfig, Long> {
    Optional<OpcUaServerConfig> findByIdAndDeletedFalse(Long id);

    List<OpcUaServerConfig> findAllByDeletedFalse();

    List<Long> findAllByIdInAndDeletedFalse(List<Long> ids);
}
