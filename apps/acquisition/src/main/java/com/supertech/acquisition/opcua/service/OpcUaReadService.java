package com.supertech.acquisition.opcua.service;

import com.supertech.acquisition.opcua.dto.OpcUaReadResponse;

public interface OpcUaReadService {
    public OpcUaReadResponse read(Long serverConfigId, String nodeId);
}
