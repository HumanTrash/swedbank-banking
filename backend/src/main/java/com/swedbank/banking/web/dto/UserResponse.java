package com.swedbank.banking.web.dto;

import com.swedbank.banking.domain.User;

public record UserResponse(Long id, String firstName, String lastName, String name) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getFullName());
    }
}
