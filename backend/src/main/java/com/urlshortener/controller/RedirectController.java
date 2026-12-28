package com.urlshortener.controller;

import com.urlshortener.service.UrlService;
import java.net.URI;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class RedirectController {

    private final UrlService urlService;

    public RedirectController(UrlService urlService) {
        this.urlService = urlService;
    }

    @GetMapping("/r/{shortCode}")
    public ResponseEntity<Void> redirectToOriginalUrl(@PathVariable String shortCode) {
        URI destination = urlService.resolveOriginalUrl(shortCode);
        return ResponseEntity.status(HttpStatus.FOUND)
            .location(destination)
            .cacheControl(CacheControl.noStore())
            .build();
    }
}
