package com.swedbank.banking.domain;

/**
 * The kind of movement a transaction represents.
 * EXCHANGE_OUT/EXCHANGE_IN are the two legs of a currency exchange between accounts.
 */
public enum TransactionType {
    DEPOSIT,
    DEBIT,
    EXCHANGE_IN,
    EXCHANGE_OUT
}
