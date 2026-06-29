package com.swedbank.banking.web;

import com.swedbank.banking.service.AccountService;
import com.swedbank.banking.web.dto.AccountResponse;
import com.swedbank.banking.web.dto.AmountRequest;
import com.swedbank.banking.web.dto.BalanceResponse;
import com.swedbank.banking.web.dto.ExchangeRequest;
import com.swedbank.banking.web.dto.ExchangeResponse;
import com.swedbank.banking.web.dto.PageResponse;
import com.swedbank.banking.web.dto.TransactionResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @GetMapping("/{accountId}")
    public AccountResponse getAccount(@PathVariable Long accountId) {
        return AccountResponse.from(accountService.getAccount(accountId));
    }

    @GetMapping("/{accountId}/balance")
    public BalanceResponse getBalance(@PathVariable Long accountId) {
        return BalanceResponse.from(accountService.getAccount(accountId));
    }

    @PostMapping("/{accountId}/deposit")
    public TransactionResponse deposit(@PathVariable Long accountId,
                                       @Valid @RequestBody AmountRequest request) {
        return TransactionResponse.from(
                accountService.deposit(accountId, request.amount(), request.description()));
    }

    @PostMapping("/{accountId}/debit")
    public TransactionResponse debit(@PathVariable Long accountId,
                                     @Valid @RequestBody AmountRequest request) {
        return TransactionResponse.from(
                accountService.debit(accountId, request.amount(), request.description()));
    }

    @PostMapping("/{accountId}/exchange")
    public ExchangeResponse exchange(@PathVariable Long accountId,
                                     @Valid @RequestBody ExchangeRequest request) {
        return ExchangeResponse.from(
                accountService.exchange(accountId, request.targetAccountId(), request.amount()));
    }

    @GetMapping("/{accountId}/transactions")
    public PageResponse<TransactionResponse> getTransactions(
            @PathVariable Long accountId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return PageResponse.from(
                accountService.getTransactions(accountId, page, size),
                TransactionResponse::from);
    }
}
