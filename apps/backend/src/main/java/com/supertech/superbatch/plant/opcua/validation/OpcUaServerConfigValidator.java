package com.supertech.superbatch.plant.opcua.validation;

import org.springframework.stereotype.Component;

import com.supertech.superbatch.common.exception.BadRequestException;
import com.supertech.superbatch.plant.opcua.enums.OpcUaAuthenticationType;
import com.supertech.superbatch.plant.opcua.repository.OpcUaServerConfigRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class OpcUaServerConfigValidator {

    private final OpcUaServerConfigRepository repository;

    public void validateName(String name, Long id) {
        boolean exists = id == null
                ? repository.existsByNameIgnoreCaseAndDeletedFalse(name)
                : repository.existsByNameIgnoreCaseAndIdNotAndDeletedFalse(name, id);

        if (exists) {
            throw new BadRequestException("OPC UA server configuration name already exists");
        }
    }

    public void validateAuthentication(OpcUaAuthenticationType authenticationType, String username, String password) {
        if (authenticationType == OpcUaAuthenticationType.ANONYMOUS) {
            if ((username != null && !username.isBlank())
                    || (password != null && !password.isBlank())) {
                throw new BadRequestException("Username and password must be empty for anonymous authentication");
            }
        } else if (authenticationType == OpcUaAuthenticationType.USERNAME_PASSWORD) {
            if (username == null || username.isBlank() || password == null || password.isBlank()) {
                throw new BadRequestException(
                        "Username and password are required for username/password authentication");
            }
        }
    }
}