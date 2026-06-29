package com.swedbank.banking.web.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record ExchangeRequest(
        @NotNull(message = "targetAccountId is required") Long targetAccountId,
        @NotNull(message = "amount is required")
        @Positive(message = "amount must be positive")
        BigDecimal amount) {
}
