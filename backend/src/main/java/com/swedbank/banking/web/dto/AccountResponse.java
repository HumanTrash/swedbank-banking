package com.swedbank.banking.web.dto;

import com.swedbank.banking.domain.Account;
import com.swedbank.banking.domain.Currency;

import java.math.BigDecimal;
import java.time.Instant;

public record AccountResponse(
        Long id,
        Long userId,
        Currency currency,
        BigDecimal balance,
        Instant createdAt) {

    public static AccountResponse from(Account account) {
        return new AccountResponse(
                account.getId(),
                account.getUser().getId(),
                account.getCurrency(),
                account.getBalance(),
                account.getCreatedAt());
    }
}
