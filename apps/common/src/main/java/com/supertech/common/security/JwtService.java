package com.supertech.common.security;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import com.supertech.common.exception.UnauthorizedException;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtService {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.issuer}")
    private String issuer;

    @Value("${jwt.audience}")
    private String audience;

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(
                secret.getBytes(StandardCharsets.UTF_8));
    }

    public Claims validateToken(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(getSigningKey())
                    .requireIssuer(issuer)
                    .requireAudience(audience)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            if (claims.getExpiration() == null ||
                    !claims.getExpiration().after(new Date())) {
                throw new UnauthorizedException("TOKEN_EXPIRED");
            }

            if (!"ACCESS".equals(claims.get("tokenType", String.class))) {
                throw new UnauthorizedException("INVALID_TOKEN_TYPE");
            }

            if (claims.getSubject() == null ||
                    claims.get("userId") == null ||
                    claims.get("role") == null) {
                throw new UnauthorizedException("INVALID_TOKEN");
            }

            return claims;

        } catch (ExpiredJwtException e) {
            throw new UnauthorizedException("TOKEN_EXPIRED");

        } catch (UnauthorizedException e) {
            throw e;

        } catch (Exception e) {
            throw new UnauthorizedException("INVALID_TOKEN");
        }
    }

    public Long extractUserId(String token) {
        return validateToken(token).get("userId", Long.class);
    }

    public String extractRole(String token) {
        return validateToken(token).get("role", String.class);
    }
}