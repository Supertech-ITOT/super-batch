
package com.supertech.gateway.security;

import jakarta.servlet.http.HttpServletRequest;

public final class PublicRouteMatcher {

    public static boolean isPublicRoute(HttpServletRequest request) {

        String path = request.getServletPath();

        return "OPTIONS".equalsIgnoreCase(request.getMethod())
                || path.equals("/api/auth") || path.startsWith("/api/auth/")
                || path.equals("/api/setup") || path.startsWith("/api/setup/")
                || path.equals("/actuator/health")
                || path.equals("/api/application") || path.startsWith("/api/application/")
                || path.equals("/api/license") || path.startsWith("/api/license/")
                || path.equals("/api/metadata") || path.startsWith("/api/metadata/")
                || path.equals("/api/modules") || path.startsWith("/api/modules/")
                || path.equals("/internal") || path.startsWith("/internal/");
    }
}
