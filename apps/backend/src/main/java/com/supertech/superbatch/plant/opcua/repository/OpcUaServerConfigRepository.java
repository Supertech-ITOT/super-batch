package com.supertech.superbatch.plant.opcua.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.supertech.superbatch.plant.opcua.entity.OpcUaServerConfig;

public interface OpcUaServerConfigRepository extends JpaRepository<OpcUaServerConfig, Long> {
    boolean existsByNameIgnoreCaseAndDeletedFalse(String name);

    boolean existsByNameIgnoreCaseAndIdNotAndDeletedFalse(String name, Long id);

    Optional<OpcUaServerConfig> findByIdAndDeletedFalse(Long id);

    List<OpcUaServerConfig> findByIdInAndDeletedFalse(Collection<Long> ids);

    List<OpcUaServerConfig> findAllByDeletedFalseOrderById();
}
