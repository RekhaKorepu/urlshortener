package com.urlshortener;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.urlshortener.controller.RedirectController;
import com.urlshortener.entity.ShortenedUrl;
import com.urlshortener.exception.GlobalExceptionHandler;
import com.urlshortener.exception.InvalidShortCodeException;
import com.urlshortener.exception.UrlExpiredException;
import com.urlshortener.exception.UrlNotFoundException;
import com.urlshortener.repository.ShortenedUrlRepository;
import com.urlshortener.repository.UserRepository;
import com.urlshortener.service.UrlService;
import java.net.URI;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

@ExtendWith(MockitoExtension.class)
class RedirectControllerTest {

    @Mock
    private ShortenedUrlRepository shortenedUrlRepository;

    @Mock
    private UserRepository userRepository;

    private UrlService urlService;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        urlService = new UrlService(shortenedUrlRepository, userRepository);
        RedirectController controller = new RedirectController(urlService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
            .setControllerAdvice(new GlobalExceptionHandler())
            .build();
    }

    @Test
    void redirectReturns302WithLocationAndNoStoreCacheHeader() throws Exception {
        ShortenedUrl url = ShortenedUrl.builder()
            .shortCode("abc12345")
            .originalUrl("https://www.example.com/products/smartphones")
            .expiresAt(LocalDateTime.now().plusDays(1))
            .build();
        when(shortenedUrlRepository.findByShortCode("abc12345")).thenReturn(Optional.of(url));

        mockMvc.perform(get("/r/abc12345"))
            .andExpect(status().isFound())
            .andExpect(header().string(HttpHeaders.LOCATION, "https://www.example.com/products/smartphones"))
            .andExpect(header().string(HttpHeaders.CACHE_CONTROL, "no-store"));
    }

    @Test
    void redirectReturns404WhenShortCodeDoesNotExist() throws Exception {
        when(shortenedUrlRepository.findByShortCode("missing1")).thenReturn(Optional.empty());

        mockMvc.perform(get("/r/missing1"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.status").value(404))
            .andExpect(jsonPath("$.message").value("Shortened URL not found"));
    }

    @Test
    void redirectReturns410WhenUrlIsExpired() throws Exception {
        ShortenedUrl expiredUrl = ShortenedUrl.builder()
            .shortCode("expired1")
            .originalUrl("https://www.example.com/old")
            .expiresAt(LocalDateTime.now().minusMinutes(5))
            .build();
        when(shortenedUrlRepository.findByShortCode("expired1")).thenReturn(Optional.of(expiredUrl));

        mockMvc.perform(get("/r/expired1"))
            .andExpect(status().isGone())
            .andExpect(jsonPath("$.status").value(410))
            .andExpect(jsonPath("$.message").value("This shortened URL has expired"));
    }

    @Test
    void redirectReturns400ForMalformedShortCode() throws Exception {
        mockMvc.perform(get("/r/bad!"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.status").value(400));

        assertThatThrownBy(() -> urlService.resolveOriginalUrl("ab"))
            .isInstanceOf(InvalidShortCodeException.class);
    }

    @Test
    void resolveOriginalUrlAllowsNullExpiration() {
        ShortenedUrl url = ShortenedUrl.builder()
            .shortCode("valid123")
            .originalUrl("https://example.org/docs")
            .expiresAt(null)
            .build();
        when(shortenedUrlRepository.findByShortCode("valid123")).thenReturn(Optional.of(url));

        URI resolved = urlService.resolveOriginalUrl("valid123");
        assertThat(resolved).hasToString("https://example.org/docs");
    }

    @Test
    void resolveOriginalUrlRejectsUnsafeStoredDestination() {
        ShortenedUrl unsafe = ShortenedUrl.builder()
            .shortCode("unsafe12")
            .originalUrl("javascript:alert(1)")
            .build();
        when(shortenedUrlRepository.findByShortCode("unsafe12")).thenReturn(Optional.of(unsafe));

        assertThatThrownBy(() -> urlService.resolveOriginalUrl("unsafe12"))
            .isInstanceOf(UrlNotFoundException.class);
    }

    @Test
    void resolveOriginalUrlThrowsExpiredForPastTimestamp() {
        ShortenedUrl expired = ShortenedUrl.builder()
            .shortCode("past1234")
            .originalUrl("https://example.com")
            .expiresAt(LocalDateTime.now().minusSeconds(1))
            .build();
        when(shortenedUrlRepository.findByShortCode("past1234")).thenReturn(Optional.of(expired));

        assertThatThrownBy(() -> urlService.resolveOriginalUrl("past1234"))
            .isInstanceOf(UrlExpiredException.class);
    }
}
