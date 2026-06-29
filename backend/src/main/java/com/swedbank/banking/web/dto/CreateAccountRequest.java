package com.swedbank.banking.web.dto;

import com.swedbank.banking.domain.Currency;
import jakarta.validation.constraints.NotNull;

public record CreateAccountRequest(
        @NotNull(message = "currency is required") Currency currency) {
}
