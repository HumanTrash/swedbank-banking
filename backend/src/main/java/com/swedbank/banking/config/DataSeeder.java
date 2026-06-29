package com.swedbank.banking.config;

import com.swedbank.banking.domain.Account;
import com.swedbank.banking.domain.Currency;
import com.swedbank.banking.domain.Transaction;
import com.swedbank.banking.domain.TransactionType;
import com.swedbank.banking.domain.User;
import com.swedbank.banking.repository.AccountRepository;
import com.swedbank.banking.repository.TransactionRepository;
import com.swedbank.banking.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Seeds demo data on first startup (only when the database has no users yet).
 * Generates several users, multiple accounts each, and a long history of dated
 * transactions so the frontend's infinite scroll and balance chart are demoable.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final int TRANSACTIONS_PER_ACCOUNT = 160;

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final Random random = new Random(42);

    public DataSeeder(UserRepository userRepository,
                      AccountRepository accountRepository,
                      TransactionRepository transactionRepository) {
        this.userRepository = userRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already contains data; skipping seeding.");
            return;
        }
        log.info("Seeding demo data...");

        // Alice has two EUR accounts to demonstrate multiple accounts in the same currency.
        seedUser("Alice", "Andersson", List.of(Currency.EUR, Currency.EUR, Currency.USD, Currency.SEK));
        seedUser("Bjorn", "Berg", List.of(Currency.SEK, Currency.EUR));
        seedUser("Cecilia", "Carlsson", List.of(Currency.GBP, Currency.EUR, Currency.VND));

        log.info("Seeding complete.");
    }

    private void seedUser(String firstName, String lastName, List<Currency> currencies) {
        User user = userRepository.save(new User(firstName, lastName));
        for (Currency currency : currencies) {
            Account account = accountRepository.save(new Account(user, currency));
            seedTransactions(account);
        }
    }

    private void seedTransactions(Account account) {
        boolean highValue = account.getCurrency() == Currency.VND;
        BigDecimal scale = highValue ? new BigDecimal("25000") : BigDecimal.ONE;

        BigDecimal balance = BigDecimal.ZERO;
        Instant cursor = Instant.now().minus(365, ChronoUnit.DAYS);
        List<Transaction> batch = new ArrayList<>();

        for (int i = 0; i < TRANSACTIONS_PER_ACCOUNT; i++) {
            cursor = cursor.plus(1 + random.nextInt(40), ChronoUnit.HOURS);

            boolean deposit = balance.compareTo(BigDecimal.ZERO) <= 0 || random.nextDouble() < 0.55;
            TransactionType type;
            BigDecimal amount;
            String description;

            if (deposit) {
                type = TransactionType.DEPOSIT;
                amount = money(50 + random.nextInt(2000)).multiply(scale);
                description = pick(DEPOSIT_NOTES);
                balance = balance.add(amount);
            } else {
                BigDecimal max = balance.min(money(10 + random.nextInt(600)).multiply(scale));
                if (max.compareTo(BigDecimal.ZERO) <= 0) {
                    continue;
                }
                type = TransactionType.DEBIT;
                amount = max;
                description = pick(DEBIT_NOTES);
                balance = balance.subtract(amount);
            }

            batch.add(new Transaction(account, type, amount, account.getCurrency(),
                    balance, cursor, description, null));
        }

        transactionRepository.saveAll(batch);
        account.setBalance(balance);
        accountRepository.save(account);
    }

    private BigDecimal money(long value) {
        return new BigDecimal(value).setScale(4, RoundingMode.HALF_UP);
    }

    private String pick(String[] options) {
        return options[random.nextInt(options.length)];
    }

    private static final String[] DEPOSIT_NOTES = {
            "Salary", "Refund", "Transfer in", "Interest", "Gift", "Sale proceeds"
    };

    private static final String[] DEBIT_NOTES = {
            "Groceries", "Rent", "Utilities", "Restaurant", "Online purchase",
            "Subscription", "Travel", "Fuel", "Pharmacy"
    };
}
