package com.swedbank.banking.web;

import com.swedbank.banking.service.AccountService;
import com.swedbank.banking.web.dto.AccountResponse;
import com.swedbank.banking.web.dto.CreateAccountRequest;
import com.swedbank.banking.web.dto.CreateUserRequest;
import com.swedbank.banking.web.dto.UserResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final AccountService accountService;

    public UserController(AccountService accountService) {
        this.accountService = accountService;
    }

    @GetMapping
    public List<UserResponse> getUsers() {
        return accountService.getUsers().stream().map(UserResponse::from).toList();
    }

    @PostMapping
    public ResponseEntity<UserResponse> createUser(@Valid @RequestBody CreateUserRequest request) {
        UserResponse body = UserResponse.from(
                accountService.createUser(request.firstName(), request.lastName()));
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    @GetMapping("/{userId}/accounts")
    public List<AccountResponse> getAccounts(@PathVariable Long userId) {
        return accountService.getAccountsForUser(userId).stream()
                .map(AccountResponse::from)
                .toList();
    }

    @PostMapping("/{userId}/accounts")
    public ResponseEntity<AccountResponse> createAccount(@PathVariable Long userId,
                                                         @Valid @RequestBody CreateAccountRequest request) {
        AccountResponse body = AccountResponse.from(
                accountService.createAccount(userId, request.currency()));
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }
}
