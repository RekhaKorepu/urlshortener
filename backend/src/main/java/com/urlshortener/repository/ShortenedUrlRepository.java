package com.urlshortener.repository;

import com.urlshortener.entity.ShortenedUrl;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShortenedUrlRepository extends JpaRepository<ShortenedUrl, UUID> {

    Optional<ShortenedUrl> findByShortCode(String shortCode);

    List<ShortenedUrl> findAllByUserId(UUID userId);

    List<ShortenedUrl> findAllByUserIdOrderByCreatedAtDesc(UUID userId);

    Optional<ShortenedUrl> findByIdAndUserId(UUID id, UUID userId);

    boolean existsByShortCode(String shortCode);

    boolean existsByUserIdAndOriginalUrl(UUID userId, String originalUrl);

    boolean existsByUserIdAndOriginalUrlAndIdNot(UUID userId, String originalUrl, UUID id);
}
