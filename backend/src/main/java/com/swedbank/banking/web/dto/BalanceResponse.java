package com.swedbank.banking.web.dto;

import com.swedbank.banking.domain.Account;
import com.swedbank.banking.domain.Currency;

import java.math.BigDecimal;

public record BalanceResponse(Long accountId, Currency currency, BigDecimal balance) {

    public static BalanceResponse from(Account account) {
        return new BalanceResponse(account.getId(), account.getCurrency(), account.getBalance());
    }
}
