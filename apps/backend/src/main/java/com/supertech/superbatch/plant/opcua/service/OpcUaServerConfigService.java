package com.supertech.superbatch.plant.opcua.service;

import java.util.List;
import com.supertech.superbatch.plant.opcua.dto.OpcUaServerConfigRequest;
import com.supertech.superbatch.plant.opcua.dto.OpcUaServerConfigResponse;

public interface OpcUaServerConfigService {

    void create(OpcUaServerConfigRequest request, Long currentUserId);

    void update(Long id, OpcUaServerConfigRequest request);

    List<OpcUaServerConfigResponse> getAll();

    OpcUaServerConfigResponse getById(Long id);

    void delete(Long id, Long currentUserId);
}