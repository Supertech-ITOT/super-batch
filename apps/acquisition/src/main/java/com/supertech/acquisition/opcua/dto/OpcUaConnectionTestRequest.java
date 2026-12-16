
package com.supertech.acquisition.opcua.dto;

import com.supertech.acquisition.opcua.enums.OpcUaAuthenticationType;
import com.supertech.acquisition.opcua.enums.OpcUaSecurityPolicy;
import com.supertech.acquisition.opcua.validation.OpcUaConnectionTestValidation.ValidOpcUaConnectionTest;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@ValidOpcUaConnectionTest 
public record OpcUaConnectionTestRequest(

                @NotBlank(message = "Endpoint URL is required") String endpointUrl,

                @NotNull(message = "Authentication type is required") OpcUaAuthenticationType authenticationType,

                String username,

                String password,

                @NotNull(message = "Security policy is required") OpcUaSecurityPolicy securityPolicy

) {
}
