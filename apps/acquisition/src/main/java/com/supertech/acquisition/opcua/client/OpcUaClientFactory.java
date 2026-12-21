
package com.supertech.acquisition.opcua.client;

import org.eclipse.milo.opcua.sdk.client.OpcUaClient;
import org.springframework.stereotype.Component;

import com.supertech.acquisition.common.exception.BadRequestException;
import com.supertech.acquisition.opcua.dto.OpcUaConnectionConfig;
import com.supertech.acquisition.opcua.enums.OpcUaAuthenticationType;
import com.supertech.acquisition.opcua.enums.OpcUaSecurityPolicy;

@Component
public class OpcUaClientFactory {

    public OpcUaClient create(OpcUaConnectionConfig config) throws Exception {
        validate(config.securityPolicy(), config.authenticationType());
        return createClient(config.endpointUrl());
    }

    private void validate(OpcUaSecurityPolicy securityPolicy, OpcUaAuthenticationType authenticationType) {
        if (securityPolicy != OpcUaSecurityPolicy.NONE) {
            throw new BadRequestException("Unsupported OPC UA security policy: " + securityPolicy);
        }
        if (authenticationType != OpcUaAuthenticationType.ANONYMOUS) {
            throw new BadRequestException("Unsupported OPC UA authentication type: " + authenticationType);
        }
    }

    private OpcUaClient createClient(String endpointUrl) throws Exception {
        return OpcUaClient.create(endpointUrl);
    }
}
