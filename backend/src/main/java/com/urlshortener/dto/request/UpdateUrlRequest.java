package com.urlshortener.dto.request;

import com.urlshortener.validation.ValidUrl;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

public record UpdateUrlRequest(
    @NotBlank(message = "Original URL is required")
    @ValidUrl
    String originalUrl,

    @Future(message = "Expiration date must be in the future")
    LocalDateTime expiresAt
) {
}
