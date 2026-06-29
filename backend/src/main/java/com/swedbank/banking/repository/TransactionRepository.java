package com.swedbank.banking.repository;

import com.swedbank.banking.domain.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Page<Transaction> findByAccountIdOrderByOccurredAtDescIdDesc(Long accountId, Pageable pageable);
}
