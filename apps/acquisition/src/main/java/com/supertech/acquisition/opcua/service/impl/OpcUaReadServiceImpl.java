package com.supertech.acquisition.opcua.service.impl;

import java.util.List;

import org.eclipse.milo.opcua.sdk.client.OpcUaClient;
import org.eclipse.milo.opcua.sdk.client.nodes.UaNode;
import org.eclipse.milo.opcua.stack.core.types.builtin.DataValue;
import org.eclipse.milo.opcua.stack.core.types.builtin.NodeId;
import org.eclipse.milo.opcua.stack.core.types.enumerated.TimestampsToReturn;
import org.springframework.stereotype.Service;
import com.supertech.acquisition.common.exception.ResourceNotFoundException;
import com.supertech.acquisition.opcua.client.OpcUaClientManager;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;
import com.supertech.acquisition.opcua.dto.OpcUaReadResponse;
import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;
import com.supertech.acquisition.opcua.mapper.OpcUaReadMapper;
import com.supertech.acquisition.opcua.mapper.OpcUaServerConfigMapper;
import com.supertech.acquisition.opcua.repository.OpcUaServerConfigRepository;
import com.supertech.acquisition.opcua.service.OpcUaReadService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class OpcUaReadServiceImpl implements OpcUaReadService {
    private final OpcUaServerConfigRepository serverConfigRepository;
    private final OpcUaServerConfigMapper configMapper;
    private final OpcUaClientManager clientManager;
    private final OpcUaReadMapper readMapper;

    @Override
    public OpcUaReadResponse read(Long serverConfigId, String nodeId) {
        OpcUaServerConfig serverConfig = serverConfigRepository.findByIdAndDeletedFalse(serverConfigId)
                .orElseThrow(() -> new ResourceNotFoundException("OPC UA server not found"));

        OpcUaConnectionConfig connectionConfig = configMapper.toResponse(serverConfig);

        try {
            OpcUaClient client = clientManager.connect(connectionConfig);
            NodeId opcNodeId = NodeId.parse(nodeId);
            DataValue dataValue = client.readValue(0.0, TimestampsToReturn.Both, opcNodeId);
            UaNode node = client.getAddressSpace().getNode(opcNodeId);
            String browseName = node.getBrowseName().getName();
            String displayName = node.getDisplayName().getText();
            Object value = dataValue.getValue().getValue();
            String dataType = value != null
                    ? value.getClass().getSimpleName()
                    : "Unknown";
            String statusCode = dataValue.getStatusCode().toString();
            return readMapper.toResponse(
                    nodeId,
                    browseName,
                    displayName,
                    value,
                    dataType,
                    statusCode,
                    dataValue.sourceTime(),
                    dataValue.serverTime());

        } catch (Exception e) {
            throw new RuntimeException("Failed to read OPC UA node", e);
        }
    }

    @Override
    public List<DataValue> readValues(Long serverConfigId, List<NodeId> nodeIds) {
        if (nodeIds == null || nodeIds.isEmpty()) {
            return List.of();
        }
        OpcUaClient client = clientManager.getClient(serverConfigId);
        if (client == null) {
            return List.of();
        }
        try {
            return client.readValues(0.0, TimestampsToReturn.Both, nodeIds);
        } catch (Exception e) {
            throw new RuntimeException("Failed to batch read OPC UA nodes", e);
        }
    }

}
