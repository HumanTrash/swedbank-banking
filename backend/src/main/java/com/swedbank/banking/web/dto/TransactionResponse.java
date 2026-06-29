package com.swedbank.banking.web.dto;

import com.swedbank.banking.domain.Currency;
import com.swedbank.banking.domain.Transaction;
import com.swedbank.banking.domain.TransactionType;

import java.math.BigDecimal;
import java.time.Instant;

public record TransactionResponse(
        Long id,
        Long accountId,
        TransactionType type,
        BigDecimal amount,
        Currency currency,
        BigDecimal balanceAfter,
        Instant occurredAt,
        String description,
        Long relatedAccountId) {

    public static TransactionResponse from(Transaction tx) {
        return new TransactionResponse(
                tx.getId(),
                tx.getAccount().getId(),
                tx.getType(),
                tx.getAmount(),
                tx.getCurrency(),
                tx.getBalanceAfter(),
                tx.getOccurredAt(),
                tx.getDescription(),
                tx.getRelatedAccountId());
    }
}
