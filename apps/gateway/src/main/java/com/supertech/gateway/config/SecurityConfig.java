
package com.supertech.gateway.config;

import com.supertech.gateway.filter.LicenseValidationFilter;
import com.supertech.common.security.JwtAuthenticationFilter;
import com.supertech.common.security.handler.CommonAccessDeniedHandler;
import com.supertech.common.security.handler.CommonAuthenticationEntryPoint;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

        private final JwtAuthenticationFilter jwtFilter;
        private final LicenseValidationFilter licenseValidationFilter;
        private final CommonAuthenticationEntryPoint authenticationEntryPoint;
        private final CommonAccessDeniedHandler accessDeniedHandler;

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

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
                                                                "/api/modules/**",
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
