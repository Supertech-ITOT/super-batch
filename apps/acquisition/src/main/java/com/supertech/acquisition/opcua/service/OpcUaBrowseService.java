package com.supertech.acquisition.opcua.service;

import java.util.List;

import com.supertech.acquisition.opcua.dto.OpcUaBrowseResponse;

public interface OpcUaBrowseService {
    public List<OpcUaBrowseResponse> browse(Long serverConfigId, String parentNodeId);
}
