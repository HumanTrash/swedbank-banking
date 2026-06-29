package com.swedbank.banking.repository;

import com.swedbank.banking.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
}
