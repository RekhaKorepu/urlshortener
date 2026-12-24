package com.urlshortener.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(
    String secret,
    long expiration
) {
    public JwtProperties {
        if (expiration <= 0) {
            expiration = 900_000L;
        }
    }
}
