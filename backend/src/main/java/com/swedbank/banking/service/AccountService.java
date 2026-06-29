package com.swedbank.banking.service;

import com.swedbank.banking.domain.Account;
import com.swedbank.banking.domain.Currency;
import com.swedbank.banking.domain.Transaction;
import com.swedbank.banking.domain.TransactionType;
import com.swedbank.banking.domain.User;
import com.swedbank.banking.repository.AccountRepository;
import com.swedbank.banking.repository.TransactionRepository;
import com.swedbank.banking.repository.UserRepository;
import com.swedbank.banking.service.exception.BadRequestException;
import com.swedbank.banking.service.exception.NotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;

@Service
public class AccountService {

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final ExchangeRateService exchangeRateService;
    private final ExternalLoggingService externalLoggingService;

    public AccountService(UserRepository userRepository,
                          AccountRepository accountRepository,
                          TransactionRepository transactionRepository,
                          ExchangeRateService exchangeRateService,
                          ExternalLoggingService externalLoggingService) {
        this.userRepository = userRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.exchangeRateService = exchangeRateService;
        this.externalLoggingService = externalLoggingService;
    }

    // ---------- Users ----------

    @Transactional(readOnly = true)
    public List<User> getUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public User createUser(String firstName, String lastName) {
        if (firstName == null || firstName.isBlank()) {
            throw new BadRequestException("First name must not be blank.");
        }
        if (lastName == null || lastName.isBlank()) {
            throw new BadRequestException("Last name must not be blank.");
        }
        return userRepository.save(new User(firstName.trim(), lastName.trim()));
    }

    @Transactional(readOnly = true)
    public User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User " + userId + " not found."));
    }

    // ---------- Accounts ----------

    @Transactional(readOnly = true)
    public List<Account> getAccountsForUser(Long userId) {
        getUser(userId);
        return accountRepository.findByUserIdOrderByIdAsc(userId);
    }

    @Transactional
    public Account createAccount(Long userId, Currency currency) {
        User user = getUser(userId);
        if (currency == null) {
            throw new BadRequestException("Currency is required.");
        }
        // A user may hold multiple accounts in the same currency.
        return accountRepository.save(new Account(user, currency));
    }

    @Transactional(readOnly = true)
    public Account getAccount(Long accountId) {
        return accountRepository.findById(accountId)
                .orElseThrow(() -> new NotFoundException("Account " + accountId + " not found."));
    }

    @Transactional(readOnly = true)
    public BigDecimal getBalance(Long accountId) {
        return getAccount(accountId).getBalance();
    }

    @Transactional(readOnly = true)
    public Transaction getTransaction(Long transactionId) {
        return transactionRepository.findById(transactionId)
                .orElseThrow(() -> new NotFoundException("Transaction " + transactionId + " not found."));
    }

    @Transactional(readOnly = true)
    public Page<Transaction> getTransactions(Long accountId, int page, int size) {
        getAccount(accountId);
        Pageable pageable = PageRequest.of(page, size);
        return transactionRepository.findByAccountIdOrderByOccurredAtDescIdDesc(accountId, pageable);
    }

    // ---------- Money movements ----------

    @Transactional
    public Transaction deposit(Long accountId, BigDecimal amount, String description) {
        Account account = getAccount(accountId);
        BigDecimal normalized = normalizePositive(amount);
        BigDecimal newBalance = account.getBalance().add(normalized);
        account.setBalance(newBalance);
        return recordTransaction(account, TransactionType.DEPOSIT, normalized, newBalance,
                description != null ? description : "Deposit", null);
    }

    @Transactional
    public Transaction debit(Long accountId, BigDecimal amount, String description) {
        Account account = getAccount(accountId);
        BigDecimal normalized = normalizePositive(amount);

        if (account.getBalance().compareTo(normalized) < 0) {
            throw new BadRequestException("Insufficient funds on account " + accountId + ".");
        }

        // Simulate the mandatory external system call before debiting.
        externalLoggingService.logDebit(accountId, normalized);

        BigDecimal newBalance = account.getBalance().subtract(normalized);
        account.setBalance(newBalance);
        return recordTransaction(account, TransactionType.DEBIT, normalized, newBalance,
                description != null ? description : "Debit", null);
    }

    @Transactional
    public ExchangeResult exchange(Long sourceAccountId, Long targetAccountId, BigDecimal amount) {
        if (targetAccountId == null) {
            throw new BadRequestException("Target account is required.");
        }
        Account source = getAccount(sourceAccountId);
        Account target = getAccount(targetAccountId);

        if (source.getId().equals(target.getId())) {
            throw new BadRequestException("Source and target account must differ.");
        }
        if (!source.getUser().getId().equals(target.getUser().getId())) {
            throw new BadRequestException("Target account must belong to the same user.");
        }
        if (source.getCurrency() == target.getCurrency()) {
            throw new BadRequestException("Source and target currency must differ.");
        }

        BigDecimal normalized = normalizePositive(amount);
        if (source.getBalance().compareTo(normalized) < 0) {
            throw new BadRequestException("Insufficient funds on account " + sourceAccountId + ".");
        }

        // Exchange debits the source account, so run the external logging gate too.
        externalLoggingService.logDebit(sourceAccountId, normalized);

        BigDecimal converted = exchangeRateService.convert(
                source.getCurrency(), target.getCurrency(), normalized);

        BigDecimal sourceNewBalance = source.getBalance().subtract(normalized);
        source.setBalance(sourceNewBalance);
        Transaction outgoing = recordTransaction(source, TransactionType.EXCHANGE_OUT, normalized,
                sourceNewBalance,
                "Exchange to " + target.getCurrency() + " account #" + target.getId(), target.getId());

        BigDecimal targetNewBalance = target.getBalance().add(converted);
        target.setBalance(targetNewBalance);
        Transaction incoming = recordTransaction(target, TransactionType.EXCHANGE_IN, converted,
                targetNewBalance,
                "Exchange from " + source.getCurrency() + " account #" + source.getId(), source.getId());

        return new ExchangeResult(source, target, outgoing, incoming);
    }

    // ---------- Helpers ----------

    private Transaction recordTransaction(Account account,
                                          TransactionType type,
                                          BigDecimal amount,
                                          BigDecimal balanceAfter,
                                          String description,
                                          Long relatedAccountId) {
        Transaction tx = new Transaction(account, type, amount, account.getCurrency(),
                balanceAfter, Instant.now(), description, relatedAccountId);
        return transactionRepository.save(tx);
    }

    private BigDecimal normalizePositive(BigDecimal amount) {
        if (amount == null) {
            throw new BadRequestException("Amount is required.");
        }
        BigDecimal scaled = amount.setScale(4, RoundingMode.HALF_UP);
        if (scaled.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Amount must be positive.");
        }
        return scaled;
    }
}
