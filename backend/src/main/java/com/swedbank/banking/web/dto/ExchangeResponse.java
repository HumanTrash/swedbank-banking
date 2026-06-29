package com.swedbank.banking.web.dto;

import com.swedbank.banking.service.ExchangeResult;

public record ExchangeResponse(
        AccountResponse sourceAccount,
        AccountResponse targetAccount,
        TransactionResponse outgoing,
        TransactionResponse incoming) {

    public static ExchangeResponse from(ExchangeResult result) {
        return new ExchangeResponse(
                AccountResponse.from(result.sourceAccount()),
                AccountResponse.from(result.targetAccount()),
                TransactionResponse.from(result.outgoing()),
                TransactionResponse.from(result.incoming()));
    }
}
