
package com.supertech.gateway.security;

import jakarta.servlet.http.HttpServletRequest;

public final class PublicRouteMatcher {

    private PublicRouteMatcher() {
    }

    public static boolean isPublicRoute(HttpServletRequest request) {

        String path = request.getServletPath();

        return "OPTIONS".equalsIgnoreCase(request.getMethod())
                || path.startsWith("/api/auth/")
                || path.startsWith("/api/users/")
                || path.equals("/api/setup")
                || path.startsWith("/api/setup/")
                || path.equals("/api/license")
                || path.startsWith("/api/license/")
                || path.startsWith("/api/application/")
                || path.equals("/actuator/health");
    }
}
