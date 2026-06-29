package com.swedbank.banking.service;

import com.swedbank.banking.domain.Account;
import com.swedbank.banking.domain.Transaction;

/**
 * The outcome of a currency exchange: the two affected accounts and the two
 * transaction legs that were recorded.
 */
public record ExchangeResult(
        Account sourceAccount,
        Account targetAccount,
        Transaction outgoing,
        Transaction incoming) {
}
