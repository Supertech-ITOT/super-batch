package com.supertech.common.security;

import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import com.supertech.common.exception.UnauthorizedException;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

public class JwtService {

    @Value("${jwt.secret}")
    private String secret;

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }

    public Long extractUserId(String token) {
        return extractAllClaims(token).get("userId", Long.class);
    }

    public String extractRole(String token) {
        return extractAllClaims(token).get("role", String.class);
    }

    public boolean validateToken(String token) {
        try {
            Claims claims = extractAllClaims(token);

            if (claims.getExpiration() == null ||
                    !claims.getExpiration().after(new Date())) {
                throw new UnauthorizedException("TOKEN_EXPIRED");
            }

            return true;

        } catch (ExpiredJwtException e) {
            throw new UnauthorizedException("TOKEN_EXPIRED");

        } catch (UnauthorizedException e) {
            throw e;

        } catch (Exception e) {
            throw new UnauthorizedException("INVALID_TOKEN");
        }
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}