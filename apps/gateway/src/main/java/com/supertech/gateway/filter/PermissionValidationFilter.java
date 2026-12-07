
package com.supertech.gateway.filter;

import java.io.IOException;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.supertech.gateway.dto.ApiResponse;
import com.supertech.gateway.exception.PermissionServerException;
import com.supertech.gateway.security.PublicRouteMatcher;
import com.supertech.gateway.security.Permission.PermissionValidationService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class PermissionValidationFilter extends OncePerRequestFilter {
    private final PermissionValidationService permissionService;
    private final ObjectMapper objectMapper;
    private static final Map<String, String> ROUTE_MODULES = Map.of("/api/acquisition", "PLANT_MODEL");

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return PublicRouteMatcher.isPublicRoute(request);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        if (!(SecurityContextHolder.getContext()
                .getAuthentication() instanceof JwtAuthenticationToken auth)) {
            chain.doFilter(request, response);
            return;
        }

        String path = request.getServletPath();

        String module = ROUTE_MODULES.entrySet().stream()
                .filter(e -> path.equals(e.getKey()) || path.startsWith(e.getKey() + "/"))
                .map(Map.Entry::getValue)
                .findFirst()
                .orElse(null);

        if (module == null) {
            chain.doFilter(request, response);
            return;
        }

        try {
            Object claim = auth.getToken().getClaims().get("userId");

            if (claim == null) {
                sendError(response, HttpStatus.UNAUTHORIZED, "User ID missing from token.");
                return;
            }

            if (!permissionService.hasAccess(Long.valueOf(claim.toString()), module)) {
                sendError(response, HttpStatus.FORBIDDEN, "You do not have permission to access this module.");
                return;
            }

            chain.doFilter(request, response);

        } catch (NumberFormatException ex) {
            sendError(response, HttpStatus.UNAUTHORIZED, "Invalid user ID in token.");

        } catch (PermissionServerException ex) {
            sendError(response, ex.getHttpStatus(), ex.getMessage());

        } catch (Exception ex) {
            log.error("Permission validation failed for {} {}", request.getMethod(), path, ex);
            sendError(response, HttpStatus.INTERNAL_SERVER_ERROR, "Permission validation failed.");
        }
    }

    private void sendError(HttpServletResponse response, HttpStatus status, String message) throws IOException {
        response.setStatus(status.value());
        response.setContentType("application/json;charset=UTF-8");
        objectMapper.writeValue(response.getWriter(), ApiResponse.error(message, null, status.value()));
    }
}
