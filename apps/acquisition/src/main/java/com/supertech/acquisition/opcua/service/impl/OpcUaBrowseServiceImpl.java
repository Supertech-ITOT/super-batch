package com.supertech.acquisition.opcua.service.impl;

import java.util.ArrayList;
import java.util.List;

import org.eclipse.milo.opcua.sdk.client.OpcUaClient;
import org.eclipse.milo.opcua.stack.core.types.builtin.NodeId;
import org.eclipse.milo.opcua.stack.core.types.enumerated.NodeClass;
import org.eclipse.milo.opcua.stack.core.types.structured.ReferenceDescription;
import org.springframework.stereotype.Service;

import com.supertech.acquisition.common.exception.BadRequestException;
import com.supertech.acquisition.common.exception.ResourceNotFoundException;
import com.supertech.acquisition.opcua.client.OpcUaClientManager;
import com.supertech.acquisition.opcua.dto.OpcUaBrowseResponse;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;
import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;
import com.supertech.acquisition.opcua.mapper.OpcUaServerConfigMapper;
import com.supertech.acquisition.opcua.repository.OpcUaServerConfigRepository;
import com.supertech.acquisition.opcua.service.OpcUaBrowseService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RequiredArgsConstructor
@Service
public class OpcUaBrowseServiceImpl implements OpcUaBrowseService {
    private final OpcUaServerConfigRepository opcUaServerConfigRepository;
    private final OpcUaClientManager clientManager;
    private final OpcUaServerConfigMapper configMapper;

    @Override
    public List<OpcUaBrowseResponse> browse(Long serverConfigId, String parentNodeId) {
        OpcUaServerConfig opcUaServerConfig = opcUaServerConfigRepository.findByIdAndDeletedFalse(serverConfigId)
                .orElseThrow(() -> new ResourceNotFoundException("OPC UA server not found"));

        OpcUaConnectionConfig connectionConfig = configMapper.toResponse(opcUaServerConfig);

        try {
            OpcUaClient client = clientManager.connect(connectionConfig);

            NodeId nodeId = (parentNodeId == null || parentNodeId.isBlank())
                    ? new NodeId(0, 85)
                    : NodeId.parse(parentNodeId);

            return browseChildren(client, nodeId);

        } catch (Exception exception) {

            log.error(
                    "OPC UA browse failed. serverConfigId={}",
                    serverConfigId,
                    exception);

            throw new BadRequestException("Failed to browse OPC UA server: " + exception.getMessage());
        }
    }

    private List<OpcUaBrowseResponse> browseChildren(OpcUaClient client, NodeId parentNodeId) throws Exception {
        List<OpcUaBrowseResponse> children = new ArrayList<>();
        List<ReferenceDescription> references = client.getAddressSpace().browse(parentNodeId);
        for (ReferenceDescription reference : references) {
            NodeId childNodeId = (NodeId) reference.getNodeId()
                    .toNodeId(client.getNamespaceTable())
                    .orElse(null);

            if (childNodeId == null) {
                continue;
            }
            NodeClass nodeClass = reference.getNodeClass();
            String nodeId = childNodeId.toParseableString();
            children.add(new OpcUaBrowseResponse(
                    nodeId,
                    reference.getBrowseName().getName(),
                    nodeClass.name(),
                    new ArrayList<>()));
        }
        return children;
    }

}
