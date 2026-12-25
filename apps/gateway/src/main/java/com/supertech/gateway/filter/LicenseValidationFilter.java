package com.supertech.gateway.filter;

import java.io.IOException;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.supertech.gateway.dto.ApiResponse;
import com.supertech.gateway.security.PublicRouteMatcher;
import com.supertech.gateway.security.License.LicenseStatusService;
import com.supertech.gateway.security.License.LicenseValidationService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class LicenseValidationFilter extends OncePerRequestFilter {

    private final LicenseStatusService licenseStatusService;
    private final LicenseValidationService licenseValidationService;
    private final ObjectMapper objectMapper;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getServletPath();
        return PublicRouteMatcher.isPublicRoute(request)
                || ("GET".equalsIgnoreCase(request.getMethod()) && "/api/users/me".equals(path));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            filterChain.doFilter(request, response);
            return;
        }

        if (!licenseStatusService.isLicenseValid()) {
            boolean valid = false;
            try {
                valid = licenseValidationService.isLicenseValid();
                licenseStatusService.updateLicenseStatus(valid);
            } catch (Exception e) {
                log.warn("On-demand license validation failed: {}", e.getMessage());
            }

            if (!valid) {
                response.setStatus(HttpStatus.FORBIDDEN.value());
                response.setContentType("application/json;charset=UTF-8");
                objectMapper.writeValue(response.getWriter(),
                        ApiResponse.error("A valid license is required.", null, 403));
                return;
            }
        }

        filterChain.doFilter(request, response);
    }
}