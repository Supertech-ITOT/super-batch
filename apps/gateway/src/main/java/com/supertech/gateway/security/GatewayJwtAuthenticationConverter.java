package com.supertech.gateway.security;

import java.util.Collection;
import java.util.List;

import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

@Component
public class GatewayJwtAuthenticationConverter
                implements Converter<Jwt, AbstractAuthenticationToken> {

        @Override
        public AbstractAuthenticationToken convert(Jwt jwt) {

                String role = jwt.getClaimAsString("role");

                if (role == null || role.isBlank()) {
                        throw new IllegalArgumentException("JWT role claim is missing");
                }

                String authority = role.startsWith("ROLE_") ? role : "ROLE_" + role;
                Collection<SimpleGrantedAuthority> authorities = List.of(new SimpleGrantedAuthority(authority));
                return new JwtAuthenticationToken(jwt, authorities, jwt.getSubject());
        }
}