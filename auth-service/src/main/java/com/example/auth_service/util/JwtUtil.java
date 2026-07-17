package com.example.auth_service.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.access-token-expiration}")
    private long jwtExpirationInMs;

    @Value("${jwt.refresh-token-expiration}")
    private long refreshExpirationDateInMs;

    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }

    // ==========================
    // ACCESS TOKEN
    // ==========================

    public String generateToken(String username, String role) {

        Map<String, Object> claims = new HashMap<>();

        claims.put("role", role);
        claims.put("type", "access");

        return doGenerateToken(claims, username, jwtExpirationInMs);
    }

    // ==========================
    // REFRESH TOKEN
    // ==========================

    public String generateRefreshToken(String username) {

        Map<String, Object> claims = new HashMap<>();

        claims.put("type", "refresh");

        return doGenerateToken(claims, username, refreshExpirationDateInMs);
    }

    // ==========================
    // TẠO TOKEN
    // ==========================

    private String doGenerateToken(
            Map<String, Object> claims,
            String subject,
            long expirationTime) {

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(subject)
                .setIssuedAt(new Date())
                .setExpiration(
                        new Date(System.currentTimeMillis() + expirationTime))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    // ==========================
    // LẤY USERNAME
    // ==========================

    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    // ==========================
    // LẤY ROLE
    // ==========================

    public String extractRole(String token) {
        return extractAllClaims(token)
                .get("role", String.class);
    }

    // ==========================
    // LẤY TYPE
    // ==========================

    public String extractType(String token) {
        return extractAllClaims(token)
                .get("type", String.class);
    }

    // ==========================
    // LẤY CLAIM
    // ==========================

    public <T> T extractClaim(
            String token,
            Function<Claims, T> claimsResolver) {

        Claims claims = extractAllClaims(token);

        return claimsResolver.apply(claims);
    }

    private Claims extractAllClaims(String token) {

        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    // ==========================
    // HẾT HẠN
    // ==========================

    public boolean isTokenExpired(String token) {

        return extractExpiration(token)
                .before(new Date());

    }

    private Date extractExpiration(String token) {

        return extractClaim(token, Claims::getExpiration);

    }

    // ==========================
    // ACCESS TOKEN
    // ==========================

    public boolean validateToken(
            String token,
            String username) {

        try {

            String extractedUsername =
                    extractUsername(token);

            String type =
                    extractType(token);

            return extractedUsername.equals(username)
                    && type.equals("access")
                    && !isTokenExpired(token);

        } catch (Exception e) {

            return false;

        }

    }

    // ==========================
    // REFRESH TOKEN
    // ==========================

    public boolean validateRefreshToken(String token) {

        try {

            return extractType(token).equals("refresh")
                    && !isTokenExpired(token);

        } catch (Exception e) {

            return false;

        }

    }

}