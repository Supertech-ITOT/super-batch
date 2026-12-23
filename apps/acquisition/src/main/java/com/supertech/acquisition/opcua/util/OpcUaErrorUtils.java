package com.supertech.acquisition.opcua.util;

import java.net.ConnectException;
import java.net.SocketTimeoutException;
import java.net.UnknownHostException;

public final class OpcUaErrorUtils {

    private OpcUaErrorUtils() {
    }

    public static String getErrorMessage(Throwable exception) {
        Throwable cause = exception;
        while (cause != null) {
            if (cause instanceof ConnectException) {
                return "Unable to connect to OPC UA server. Please verify the server is running and the endpoint URL is correct.";
            }
            if (cause instanceof UnknownHostException) {
                return "OPC UA server host could not be resolved. Please check the endpoint URL.";
            }
            if (cause instanceof SocketTimeoutException) {
                return "Connection to OPC UA server timed out. Please check network connectivity and endpoint URL.";
            }
            String causeMessage = cause.getMessage();
            if (causeMessage != null) {
                if (causeMessage.contains("Connection refused")) {
                    return "Unable to connect to OPC UA server. Please verify the server is running and the endpoint URL is correct.";
                }
                if (causeMessage.contains("timed out")) {
                    return "Connection to OPC UA server timed out. Please check network connectivity and endpoint URL.";
                }
            }
            if (cause.getCause() == null) {
                break;
            }
            cause = cause.getCause();
        }
        String message = cause != null ? cause.getMessage() : null;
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
}
