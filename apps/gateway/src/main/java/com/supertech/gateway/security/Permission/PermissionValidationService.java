package com.supertech.gateway.security.Permission;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import com.supertech.gateway.exception.PermissionServerException;
import tools.jackson.databind.JsonNode;

@Service
public class PermissionValidationService {
    private final RestClient restClient;
    private final String internalSecret;

    public PermissionValidationService(
            @Value("${gateway.services.backend-url}") String backendUrl,
            @Value("${gateway.services.internal-secret}") String internalSecret) {

        this.restClient = RestClient.builder().baseUrl(backendUrl).build();
        this.internalSecret = internalSecret;
    }

    public boolean hasAccess(Long userId, String module) {

        try {
            JsonNode response = restClient.post()
                    .uri("/internal/permission/check")
                    .header("X-Internal-Service-Secret", internalSecret)
                    .body(Map.of("userId", userId, "module", module))
                    .retrieve()
                    .body(JsonNode.class);

            if (response == null || !response.has("data") || !response.get("data").isBoolean()) {
                throw new PermissionServerException("Invalid response from Main Backend.", HttpStatus.BAD_GATEWAY);
            }

            return response.get("data").asBoolean();

        } catch (RestClientResponseException ex) {
            throw new PermissionServerException("Main Backend permission validation failed.", HttpStatus.BAD_GATEWAY);
        } catch (RestClientException ex) {
            throw new PermissionServerException("Unable to communicate with Main Backend.",
                    HttpStatus.SERVICE_UNAVAILABLE);
        }
    }
}