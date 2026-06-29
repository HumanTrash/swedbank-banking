package com.swedbank.banking.web.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateUserRequest(
        @NotBlank(message = "firstName must not be blank") String firstName,
        @NotBlank(message = "lastName must not be blank") String lastName) {
}
