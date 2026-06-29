package com.swedbank.banking.web;

import com.swedbank.banking.domain.Currency;
import com.swedbank.banking.service.ExchangeRateService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/meta")
public class MetaController {

    private final ExchangeRateService exchangeRateService;

    public MetaController(ExchangeRateService exchangeRateService) {
        this.exchangeRateService = exchangeRateService;
    }

    @GetMapping("/currencies")
    public Currency[] currencies() {
        return Currency.values();
    }

    @GetMapping("/exchange-rates")
    public Map<Currency, BigDecimal> exchangeRates() {
        return exchangeRateService.ratesPerEur();
    }
}
