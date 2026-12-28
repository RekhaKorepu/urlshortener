package com.urlshortener.service;

import com.urlshortener.dto.request.CreateUrlRequest;
import com.urlshortener.dto.request.UpdateUrlRequest;
import com.urlshortener.dto.response.UrlResponse;
import com.urlshortener.entity.ShortenedUrl;
import com.urlshortener.entity.User;
import com.urlshortener.exception.DuplicateUrlException;
import com.urlshortener.exception.UrlNotFoundException;
import com.urlshortener.repository.ShortenedUrlRepository;
import com.urlshortener.repository.UserRepository;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@Service
public class UrlService {

    private static final int SHORT_CODE_LENGTH = 8;

    private final ShortenedUrlRepository shortenedUrlRepository;
    private final UserRepository userRepository;

    public UrlService(
        ShortenedUrlRepository shortenedUrlRepository,
        UserRepository userRepository
    ) {
        this.shortenedUrlRepository = shortenedUrlRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public UrlResponse createUrl(String userEmail, CreateUrlRequest request) {
        User user = getUserByEmail(userEmail);
        String originalUrl = request.originalUrl().trim();

        if (shortenedUrlRepository.existsByUserIdAndOriginalUrl(user.getId(), originalUrl)) {
            throw new DuplicateUrlException("You have already shortened this URL");
        }

        ShortenedUrl shortenedUrl = ShortenedUrl.builder()
            .originalUrl(originalUrl)
            .shortCode(generateUniqueShortCode())
            .expiresAt(request.expiresAt())
            .user(user)
            .build();

        ShortenedUrl saved = shortenedUrlRepository.save(shortenedUrl);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<UrlResponse> getAllUrls(String userEmail) {
        User user = getUserByEmail(userEmail);
        return shortenedUrlRepository.findAllByUserIdOrderByCreatedAtDesc(user.getId())
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public UrlResponse getUrlById(String userEmail, UUID id) {
        User user = getUserByEmail(userEmail);
        ShortenedUrl shortenedUrl = shortenedUrlRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new UrlNotFoundException("Shortened URL not found"));
        return toResponse(shortenedUrl);
    }

    @Transactional
    public UrlResponse updateUrl(String userEmail, UUID id, UpdateUrlRequest request) {
        User user = getUserByEmail(userEmail);
        ShortenedUrl shortenedUrl = shortenedUrlRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new UrlNotFoundException("Shortened URL not found"));

        String originalUrl = request.originalUrl().trim();
        if (shortenedUrlRepository.existsByUserIdAndOriginalUrlAndIdNot(user.getId(), originalUrl, id)) {
            throw new DuplicateUrlException("You already have another shortened link for this URL");
        }

        shortenedUrl.setOriginalUrl(originalUrl);
        shortenedUrl.setExpiresAt(request.expiresAt());

        ShortenedUrl updated = shortenedUrlRepository.save(shortenedUrl);
        return toResponse(updated);
    }

    @Transactional
    public void deleteUrl(String userEmail, UUID id) {
        User user = getUserByEmail(userEmail);
        ShortenedUrl shortenedUrl = shortenedUrlRepository.findByIdAndUserId(id, user.getId())
            .orElseThrow(() -> new UrlNotFoundException("Shortened URL not found"));
        shortenedUrlRepository.delete(shortenedUrl);
    }

    private User getUserByEmail(String email) {
        String normalizedEmail = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        return userRepository.findByEmail(normalizedEmail)
            .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }

    private String generateUniqueShortCode() {
        String candidate;
        do {
            candidate = UUID.randomUUID().toString().replace("-", "").substring(0, SHORT_CODE_LENGTH);
        } while (shortenedUrlRepository.existsByShortCode(candidate));
        return candidate;
    }

    private UrlResponse toResponse(ShortenedUrl entity) {
        String shortUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
            .path("/r/{shortCode}")
            .buildAndExpand(entity.getShortCode())
            .toUriString();
        return UrlResponse.from(entity, shortUrl);
    }
}
