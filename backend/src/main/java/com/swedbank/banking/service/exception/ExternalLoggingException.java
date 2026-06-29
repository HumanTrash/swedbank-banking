package com.swedbank.banking.service.exception;

/**
 * Thrown when the mandatory pre-debit external logging call fails
 * and the system is configured to fail closed.
 */
public class ExternalLoggingException extends RuntimeException {
    public ExternalLoggingException(String message, Throwable cause) {
        super(message, cause);
    }

    public ExternalLoggingException(String message) {
        super(message);
    }
}
