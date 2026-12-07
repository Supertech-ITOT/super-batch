
package com.supertech.gateway.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.supertech.gateway.filter.LicenseValidationFilter;
import com.supertech.gateway.filter.PermissionValidationFilter;
import com.supertech.gateway.security.GatewayJwtAuthenticationConverter;
import com.supertech.gateway.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.web.authentication.BearerTokenAuthenticationFilter;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

        private final GatewayJwtAuthenticationConverter jwtAuthenticationConverter;
        private final LicenseValidationFilter licenseValidationFilter;
        private final PermissionValidationFilter permissionValidationFilter;
        private final ObjectMapper objectMapper;

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
                AuthenticationEntryPoint authenticationEntryPoint = (request, response, authException) -> {
                        response.setStatus(HttpStatus.UNAUTHORIZED.value());
                        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                        objectMapper.writeValue(
                                        response.getWriter(),
                                        ApiResponse.error("Unauthorized", null, HttpStatus.UNAUTHORIZED.value()));
                };

                AccessDeniedHandler accessDeniedHandler = (request, response, accessDeniedException) -> {
                        response.setStatus(HttpStatus.FORBIDDEN.value());
                        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                        objectMapper.writeValue(
                                        response.getWriter(),
                                        ApiResponse.error("Access denied", null, HttpStatus.FORBIDDEN.value()));
                };

                http
                                .csrf(AbstractHttpConfigurer::disable)
                                .cors(Customizer.withDefaults())
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                                .authorizeHttpRequests(auth -> auth
                                                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                                                .requestMatchers("/api/auth/**").permitAll()
                                                .requestMatchers("/api/setup", "/api/setup/**").permitAll()
                                                .requestMatchers("/actuator/health").permitAll()
                                                .requestMatchers("/api/application/**").permitAll()
                                                .requestMatchers("/api/license/**").permitAll()
                                                .anyRequest().authenticated())
                                .oauth2ResourceServer(oauth2 -> oauth2
                                                .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter))
                                                .authenticationEntryPoint(authenticationEntryPoint))
                                .exceptionHandling(exception -> exception
                                                .authenticationEntryPoint(authenticationEntryPoint)
                                                .accessDeniedHandler(accessDeniedHandler))
                                .addFilterAfter(licenseValidationFilter, BearerTokenAuthenticationFilter.class)
                                .addFilterAfter(permissionValidationFilter, LicenseValidationFilter.class);

                return http.build();
        }

        @Bean
        public FilterRegistrationBean<LicenseValidationFilter> licenseFilterRegistration(
                        LicenseValidationFilter filter) {
                FilterRegistrationBean<LicenseValidationFilter> registration = new FilterRegistrationBean<>(filter);
                registration.setEnabled(false);
                return registration;
        }

        @Bean
        public FilterRegistrationBean<PermissionValidationFilter> permissionFilterRegistration(
                        PermissionValidationFilter filter) {
                FilterRegistrationBean<PermissionValidationFilter> registration = new FilterRegistrationBean<>(filter);
                registration.setEnabled(false);
                return registration;
        }
}
