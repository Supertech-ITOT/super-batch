package com.supertech.gateway.security.License;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import com.supertech.gateway.exception.LicenseServerException;

import tools.jackson.databind.JsonNode;

@Service
public class LicenseValidationService {

    private final RestClient restClient;
    private final String internalSecret;

    public LicenseValidationService(
            @Value("${gateway.services.backend-url}") String backendUrl,
            @Value("${gateway.services.internal-secret}") String internalSecret) {

        this.restClient = RestClient.builder()
                .baseUrl(backendUrl)
                .build();

        this.internalSecret = internalSecret;
    }

    public boolean isLicenseValid() {
        try {
            JsonNode response = restClient.get()
                    .uri("/internal/license/valid")
                    .header("X-Internal-Service-Secret", internalSecret)
                    .retrieve()
                    .body(JsonNode.class);

            if (response == null || !response.has("data") || !response.get("data").isBoolean()) {
                throw new LicenseServerException("Invalid response from Main Backend.", HttpStatus.BAD_GATEWAY);
            }
            return response.get("data").asBoolean();
        } catch (RestClientResponseException ex) {
            throw new LicenseServerException(
                    "Main Backend license validation failed (" + ex.getStatusCode() + ").",
                    HttpStatus.BAD_GATEWAY);
        } catch (RestClientException ex) {
            throw new LicenseServerException("Unable to communicate with Main Backend.",
                    HttpStatus.SERVICE_UNAVAILABLE);
        }
    }
}