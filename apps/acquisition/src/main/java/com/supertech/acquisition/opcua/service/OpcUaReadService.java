package com.supertech.acquisition.opcua.service;

import java.util.List;

import org.eclipse.milo.opcua.stack.core.types.builtin.DataValue;
import org.eclipse.milo.opcua.stack.core.types.builtin.NodeId;

import com.supertech.acquisition.opcua.dto.OpcUaReadResponse;

public interface OpcUaReadService {
    OpcUaReadResponse read(Long serverConfigId, String nodeId);

    List<DataValue> readValues(Long serverConfigId, List<NodeId> nodeIds);
}
