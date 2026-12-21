package com.supertech.acquisition.opcua.service.impl;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.eclipse.milo.opcua.sdk.client.OpcUaClient;
import org.eclipse.milo.opcua.stack.core.types.builtin.NodeId;
import org.eclipse.milo.opcua.stack.core.types.enumerated.NodeClass;
import org.eclipse.milo.opcua.stack.core.types.structured.ReferenceDescription;
import org.springframework.stereotype.Service;
import com.supertech.acquisition.common.exception.BadRequestException;
import com.supertech.acquisition.common.exception.ResourceNotFoundException;
import com.supertech.acquisition.opcua.client.OpcUaClientFactory;
import com.supertech.acquisition.opcua.client.OpcUaClientManager;
import com.supertech.acquisition.opcua.dto.OpcUaBrowseResponse;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestRequest;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionTestResponse;
import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;
import com.supertech.acquisition.opcua.mapper.OpcUaServerConfigMapper;
import com.supertech.acquisition.opcua.repository.OpcUaServerConfigRepository;
import com.supertech.acquisition.opcua.service.OpcUaConnectionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class OpcUaConnectionServiceImpl implements OpcUaConnectionService {
    private final OpcUaClientFactory opcUaClientFactory;
    private final OpcUaServerConfigRepository opcUaServerConfigRepository;
    private final OpcUaServerConfigMapper configMapper;
    private final OpcUaClientManager clientManager;

    @Override
    public OpcUaConnectionTestResponse testConnection(OpcUaConnectionTestRequest request) {
        OpcUaClient client = null;
        try {
            client = opcUaClientFactory.create(request);
            client.connect();
            return OpcUaConnectionTestResponse.builder()
                    .connected(true)
                    .message("Successfully connected to OPC UA server")
                    .build();
        } catch (Exception exception) {
            log.error("OPC UA connection test failed", exception);
            return OpcUaConnectionTestResponse.builder()
                    .connected(false)
                    .message(getErrorMessage(exception))
                    .build();

        } finally {
            if (client != null) {
                try {
                    client.disconnect();
                } catch (Exception exception) {
                    log.warn("Failed to disconnect temporary OPC UA client", exception);
                }
            }
        }
    }

    private String getErrorMessage(Throwable exception) {
        Throwable cause = exception;
        while (cause.getCause() != null) {
            cause = cause.getCause();
        }
        String message = cause.getMessage();
        if (message == null || message.isBlank()) {
            return "OPC UA connection failed";
        }
        if (message.contains("description=")) {
            return message.substring(message.indexOf("description=") + 12).trim();
        }
        if (message.contains("message=")) {
            return message.substring(message.indexOf("message=") + 8).trim();
        }
        return message;
    }

    @Override
    public List<OpcUaBrowseResponse> browse(Long serverConfigId) {

        OpcUaServerConfig opcUaServerConfig = opcUaServerConfigRepository.findById(serverConfigId)
                .orElseThrow(() -> new ResourceNotFoundException("OPC UA server not found"));

        OpcUaConnectionConfig connectionConfig = configMapper.toConnectionResponse(opcUaServerConfig);

        try {
            OpcUaClient client = clientManager.connect(connectionConfig);

            // Standard OPC UA Objects folder
            NodeId objectsFolder = new NodeId(0, 85);

            List<OpcUaBrowseResponse> result = new ArrayList<>();
            Set<String> visitedNodes = new HashSet<>();

            browseChildren(client, objectsFolder, result, visitedNodes);

            return result;

        } catch (Exception exception) {
            log.error("OPC UA browse failed. serverConfigId={}", serverConfigId, exception);

            throw new BadRequestException(
                    "Failed to browse OPC UA server: " + exception.getMessage());
        }
    }

    private void browseChildren(
            OpcUaClient client,
            NodeId parentNodeId,
            List<OpcUaBrowseResponse> result,
            Set<String> visitedNodes) throws Exception {

        List<ReferenceDescription> references = client.getAddressSpace().browse(parentNodeId);

        for (ReferenceDescription reference : references) {

            NodeId childNodeId = (NodeId) reference.getNodeId()
                    .toNodeId(client.getNamespaceTable())
                    .orElse(null);

            if (childNodeId == null) {
                continue;
            }

            String nodeId = childNodeId.toParseableString();

            if (!visitedNodes.add(nodeId)) {
                continue;
            }

            if (reference.getNodeClass() == NodeClass.Variable) {

                result.add(new OpcUaBrowseResponse(
                        nodeId,
                        reference.getBrowseName().getName()));

            } else if (reference.getNodeClass() == NodeClass.Object
                    || reference.getNodeClass() == NodeClass.View) {

                browseChildren(client, childNodeId, result, visitedNodes);
            }
        }
    }

}
