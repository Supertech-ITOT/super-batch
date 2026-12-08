package com.supertech.acquisition.opcua.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;

public interface OpcUaServerConfigRepository extends JpaRepository<OpcUaServerConfig, Long> {

}
