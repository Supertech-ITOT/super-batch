package com.supertech.gateway.security;

import java.nio.charset.StandardCharsets;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

@Configuration
public class JwtDecoderConfig {

    @Value("${jwt.secret}")
    private String secret;

    @Bean
    public JwtDecoder jwtDecoder() {

        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);

        MacAlgorithm algorithm;
        String keyAlgorithm;

        if (keyBytes.length >= 64) {
            algorithm = MacAlgorithm.HS512;
            keyAlgorithm = "HmacSHA512";
        } else if (keyBytes.length >= 48) {
            algorithm = MacAlgorithm.HS384;
            keyAlgorithm = "HmacSHA384";
        } else if (keyBytes.length >= 32) {
            algorithm = MacAlgorithm.HS256;
            keyAlgorithm = "HmacSHA256";
        } else {
            throw new IllegalStateException("JWT secret must contain at least 32 bytes");
        }

        SecretKey secretKey = new SecretKeySpec(keyBytes, keyAlgorithm);

        NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(secretKey).macAlgorithm(algorithm).build();
        OAuth2TokenValidator<Jwt> timestampValidator = JwtValidators.createDefault();
        OAuth2TokenValidator<Jwt> expirationRequired = jwt -> {
            if (jwt.getExpiresAt() == null) {
                return OAuth2TokenValidatorResult.failure(
                        new OAuth2Error("invalid_token", "JWT expiration claim is missing", null));
            }
            return OAuth2TokenValidatorResult.success();
        };

        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(timestampValidator, expirationRequired));

        return decoder;
    }
}