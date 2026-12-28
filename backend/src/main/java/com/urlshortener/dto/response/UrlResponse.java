package com.urlshortener.dto.response;

import com.urlshortener.entity.ShortenedUrl;
import java.time.LocalDateTime;
import java.util.UUID;

public record UrlResponse(
    UUID id,
    String originalUrl,
    String shortCode,
    String shortUrl,
    LocalDateTime createdAt,
    LocalDateTime expiresAt
) {
    public static UrlResponse from(ShortenedUrl entity, String shortUrl) {
        return new UrlResponse(
            entity.getId(),
            entity.getOriginalUrl(),
            entity.getShortCode(),
            shortUrl,
            entity.getCreatedAt(),
            entity.getExpiresAt()
        );
    }
}
