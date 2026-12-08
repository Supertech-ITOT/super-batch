
package com.supertech.gateway.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.supertech.gateway.filter.LicenseValidationFilter;
import com.supertech.common.security.JwtAuthenticationFilter;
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
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

        private final JwtAuthenticationFilter jwtFilter;
        private final LicenseValidationFilter licenseValidationFilter;
        private final ObjectMapper objectMapper;

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

                AuthenticationEntryPoint authenticationEntryPoint = (request, response, authException) -> {
                        response.setStatus(HttpStatus.UNAUTHORIZED.value());
                        response.setContentType(MediaType.APPLICATION_JSON_VALUE);

                        objectMapper.writeValue(
                                        response.getWriter(),
                                        ApiResponse.error("AUTHENTICATION_REQUIRED", null, 401));
                };

                AccessDeniedHandler accessDeniedHandler = (request, response, accessDeniedException) -> {
                        response.setStatus(HttpStatus.FORBIDDEN.value());
                        response.setContentType(MediaType.APPLICATION_JSON_VALUE);

                        objectMapper.writeValue(
                                        response.getWriter(),
                                        ApiResponse.error("FORBIDDEN", null, 403));
                };

                http
                                .csrf(AbstractHttpConfigurer::disable)
                                .cors(Customizer.withDefaults())
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                                .exceptionHandling(exception -> exception
                                                .authenticationEntryPoint(authenticationEntryPoint)
                                                .accessDeniedHandler(accessDeniedHandler))
                                .authorizeHttpRequests(auth -> auth
                                                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                                                .requestMatchers(
                                                                "/api/auth/**",
                                                                "/api/setup",
                                                                "/api/setup/**",
                                                                "/api/application/**",
                                                                "/api/license/**",
                                                                "/api/metadata/**",
                                                                "/internal/**",
                                                                "/actuator/health")
                                                .permitAll()
                                                .anyRequest().authenticated())
                                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                                .addFilterAfter(licenseValidationFilter, UsernamePasswordAuthenticationFilter.class);

                return http.build();
        }

        @Bean
        public FilterRegistrationBean<LicenseValidationFilter> licenseFilterRegistration(
                        LicenseValidationFilter filter) {

                FilterRegistrationBean<LicenseValidationFilter> registration = new FilterRegistrationBean<>(filter);

                registration.setEnabled(false);
                return registration;
        }
}
