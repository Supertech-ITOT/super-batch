package com.supertech.acquisition.opcua.service.impl;

import org.springframework.stereotype.Service;

import com.supertech.acquisition.common.exception.ResourceNotFoundException;
import com.supertech.acquisition.opcua.dto.OpcUaReadResponse;
import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;
import com.supertech.acquisition.opcua.repository.OpcUaServerConfigRepository;
import com.supertech.acquisition.opcua.service.OpcUaReadService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class OpcUaReadServiceImpl implements OpcUaReadService {
    private final OpcUaServerConfigRepository serverConfigRepository;

    @Override
    public OpcUaReadResponse read(Long serverConfigId, String nodeId) {
        OpcUaServerConfig serverConfig = serverConfigRepository.findById(serverConfigId)
                .orElseThrow(() -> new ResourceNotFoundException("OPC UA server not found"));
        return null;
    }

}
