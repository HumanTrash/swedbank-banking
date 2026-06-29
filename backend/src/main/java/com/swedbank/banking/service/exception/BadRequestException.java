package com.swedbank.banking.service.exception;

/**
 * Thrown for client errors such as insufficient funds, currency mismatch
 * or otherwise invalid banking operations.
 */
public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) {
        super(message);
    }
}
