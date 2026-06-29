package com.swedbank.banking.service;

import com.swedbank.banking.service.exception.ExternalLoggingException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

/**
 * Simulates a call to an external system (external logging) before a debit is
 * performed, as required by the specification. By default the call "fails open":
 * if the external endpoint is unreachable the debit still proceeds (the failure
 * is only logged). Set {@code external.logging.fail-open=false} to make the
 * external call a hard gate that aborts the debit on failure.
 */
@Service
public class ExternalLoggingService {

    private static final Logger log = LoggerFactory.getLogger(ExternalLoggingService.class);

    private final RestClient restClient;
    private final String url;
    private final boolean failOpen;

    public ExternalLoggingService(
            RestClient.Builder restClientBuilder,
            @Value("${external.logging.url:https://httpstat.us/200}") String url,
            @Value("${external.logging.fail-open:true}") boolean failOpen) {
        this.restClient = restClientBuilder.build();
        this.url = url;
        this.failOpen = failOpen;
    }

    /**
     * Performs the simulated external logging call for an upcoming debit.
     *
     * @throws ExternalLoggingException when the call fails and fail-open is disabled.
     */
    public void logDebit(Long accountId, Object amount) {
        try {
            String response = restClient.get()
                    .uri(url)
                    .retrieve()
                    .body(String.class);
            log.info("External logging call succeeded for debit on account {} amount {} (response: {})",
                    accountId, amount, response);
        } catch (Exception ex) {
            log.warn("External logging call failed for debit on account {} amount {}: {}",
                    accountId, amount, ex.getMessage());
            if (!failOpen) {
                throw new ExternalLoggingException(
                        "External logging system is unavailable; debit aborted.", ex);
            }
        }
    }
}
