package com.urlshortener.dto.response;

import com.urlshortener.entity.User;
import java.util.UUID;

public record UserResponse(
    UUID id,
    String name,
    String email
) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail());
    }
}
