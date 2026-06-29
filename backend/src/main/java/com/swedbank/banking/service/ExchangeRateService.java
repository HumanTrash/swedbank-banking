package com.swedbank.banking.service;

import com.swedbank.banking.domain.Currency;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.EnumMap;
import java.util.Map;

/**
 * Provides fixed currency exchange rates. Rates are expressed as the number of
 * units of a currency that equal one EUR (the internal base currency).
 * Conversion between any two currencies is done by routing through EUR.
 */
@Service
public class ExchangeRateService {

    private static final Map<Currency, BigDecimal> RATES_PER_EUR = new EnumMap<>(Currency.class);

    static {
        RATES_PER_EUR.put(Currency.EUR, new BigDecimal("1.00"));
        RATES_PER_EUR.put(Currency.USD, new BigDecimal("1.08"));
        RATES_PER_EUR.put(Currency.SEK, new BigDecimal("11.30"));
        RATES_PER_EUR.put(Currency.GBP, new BigDecimal("0.85"));
        RATES_PER_EUR.put(Currency.VND, new BigDecimal("27000.00"));
    }

    /**
     * Converts an amount from one currency to another using the fixed rates.
     *
     * @return the converted amount, rounded to 4 decimal places (HALF_UP).
     */
    public BigDecimal convert(Currency from, Currency to, BigDecimal amount) {
        if (from == to) {
            return amount.setScale(4, RoundingMode.HALF_UP);
        }
        BigDecimal amountInEur = amount.divide(RATES_PER_EUR.get(from), 10, RoundingMode.HALF_UP);
        return amountInEur.multiply(RATES_PER_EUR.get(to)).setScale(4, RoundingMode.HALF_UP);
    }

    /**
     * Returns the rate to convert 1 unit of {@code from} into {@code to}.
     */
    public BigDecimal rate(Currency from, Currency to) {
        return convert(from, to, BigDecimal.ONE);
    }

    public Map<Currency, BigDecimal> ratesPerEur() {
        return Map.copyOf(RATES_PER_EUR);
    }
}
