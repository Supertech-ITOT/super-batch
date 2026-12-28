package com.supertech.acquisition.opcua.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.eclipse.milo.opcua.stack.core.types.builtin.DataValue;
import org.eclipse.milo.opcua.stack.core.types.builtin.NodeId;
import org.springframework.stereotype.Component;

import com.supertech.acquisition.opcua.entity.OpcUaServerConfig;
import com.supertech.acquisition.opcua.entity.Tag;
import com.supertech.acquisition.opcua.util.OpcUaErrorUtils;
import com.supertech.acquisition.opcua.util.OpcUaLoggingEvaluator;
import com.supertech.acquisition.taglog.dto.TagLogRequest;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class OpcUaHistorianReader {

    private final OpcUaReadService opcUaReadService;
    private final OpcUaLoggingEvaluator loggingEvaluator;

    public List<TagLogRequest> collectLogs(OpcUaServerConfig server, List<Tag> tags, LocalDateTime now) {
        List<Tag> validTags = new ArrayList<>(tags.size());
        List<NodeId> nodeIds = new ArrayList<>(tags.size());

        for (Tag tag : tags) {
            try {
                nodeIds.add(NodeId.parse(tag.getNodeId()));
                validTags.add(tag);
            } catch (Exception ex) {
                log.warn("[OPC UA] Invalid Node ID | Server ID: {} | Tag: {} (ID: {}) | NodeId: {}",
                        server.getId(), tag.getTagName(), tag.getId(), tag.getNodeId());
            }
        }

        if (nodeIds.isEmpty()) {
            return List.of();
        }

        try {
            List<DataValue> values = opcUaReadService.readValues(server.getId(), nodeIds);
            return buildLogRequests(server, validTags, values, now);
        } catch (Exception ex) {
            log.warn("[OPC UA] Read failed | Server ID: {} | Endpoint: {} | Tags: {} | Reason: {}",
                    server.getId(), server.getEndpointUrl(), validTags.size(), OpcUaErrorUtils.getErrorMessage(ex));
            return List.of();
        }
    }

    private List<TagLogRequest> buildLogRequests(
            OpcUaServerConfig server,
            List<Tag> tags,
            List<DataValue> values,
            LocalDateTime now) {
        List<TagLogRequest> results = new ArrayList<>();
        int count = Math.min(tags.size(), values.size());

        for (int i = 0; i < count; i++) {
            Tag tag = tags.get(i);
            DataValue dataValue = values.get(i);
            Object rawValue = dataValue.getValue() != null ? dataValue.getValue().getValue() : null;
            if (rawValue == null) {
                continue;
            }

            String valueString = String.valueOf(rawValue);
            LocalDateTime logTimestamp = loggingEvaluator.resolveLogTimestamp(tag, valueString, now);
            if (logTimestamp == null) {
                continue;
            }

            String quality = loggingEvaluator.formatQuality(dataValue.getStatusCode());
            loggingEvaluator.recordLogged(tag.getId(), valueString, logTimestamp);
            results.add(new TagLogRequest(tag.getId(), valueString, quality, logTimestamp));
        }

        return results;
    }
}
