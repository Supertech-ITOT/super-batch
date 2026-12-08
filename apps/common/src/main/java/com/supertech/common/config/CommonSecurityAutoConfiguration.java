
package com.supertech.common.config;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.supertech.common.security.JwtAuthenticationFilter;
import com.supertech.common.security.JwtService;

import tools.jackson.databind.ObjectMapper;

@AutoConfiguration
@EnableMethodSecurity
public class CommonSecurityAutoConfiguration {

        @Bean
        @ConditionalOnMissingBean(JwtService.class)
        public JwtService jwtService() {
                return new JwtService();
        }

        @Bean
        @ConditionalOnMissingBean(JwtAuthenticationFilter.class)
        public JwtAuthenticationFilter jwtAuthenticationFilter(
                        JwtService jwtService,
                        ObjectMapper objectMapper) {

                return new JwtAuthenticationFilter(jwtService, objectMapper);
        }

        @Bean
        @ConditionalOnMissingBean(SecurityFilterChain.class)
        public SecurityFilterChain commonSecurityFilterChain(
                        HttpSecurity http,
                        JwtAuthenticationFilter jwtFilter) throws Exception {

                http
                                .csrf(AbstractHttpConfigurer::disable)
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                                .authorizeHttpRequests(auth -> auth
                                                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                                                .requestMatchers("/actuator/health").permitAll()
                                                .anyRequest().authenticated())
                                .addFilterBefore(
                                                jwtFilter,
                                                UsernamePasswordAuthenticationFilter.class);

                return http.build();
        }
}
