package com.supertech.gateway.exception;

import org.springframework.http.HttpStatus;

public class PermissionServerException extends ApplicationException {

    public PermissionServerException(String message, HttpStatus httpStatus) {
        super(message, httpStatus);
    }
}