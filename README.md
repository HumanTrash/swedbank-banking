# Swedbank Banking Demo

A full-stack bank account handling application built as a homework exercise.

- **Part 1 - Backend:** a self-contained REST microservice in **Java 21 / Spring Boot** (Maven), persisting to **PostgreSQL**.
- **Part 2 - Frontend:** an **Angular** single-page application using **NgRx** for state management.

Everything runs with a single `docker compose up`, and a helper script lets you run only the database in Docker while developing the apps locally.

---

## Features

### Backend (REST API)
- Add money to an account (deposit)
- Debit money from an account (same-currency only, no implicit conversion)
- Get account balance
- Currency exchange between accounts at **fixed rates** (EUR, USD, SEK, GBP, VND)
- Retrieve **paginated** transaction history (for infinite scroll)
- A user can have **multiple accounts**, each with **exactly one currency**
- Before every debit, a **simulated external system call** is made (to `https://httpstat.us/200`)
- Data persisted in PostgreSQL, schema managed by **Flyway**

### Frontend (SPA)
- **Home page:** all accounts for the current user with balance & currency; click to open an account. A header dropdown switches the "current user".
- **Account Overview page:** balance & currency, **infinite-scroll** transaction history, and a **line chart** of historical balance over time. Includes deposit / debit / exchange operations.
- **Transaction Overview page:** full details of one transaction with a **"Export PDF"** button that downloads a summary report.
- State management with **NgRx** (store, effects, feature reducers).

---

## Architecture

```
Angular SPA (NgRx)  ──HTTP /api──▶  Spring Boot microservice  ──JDBC──▶  PostgreSQL
                                            │
                                            └──pre-debit call──▶ httpstat.us (external logging)
```

```
swedbank-banking/
├── backend/            # Spring Boot + Maven (Maven Wrapper included)
├── frontend/           # Angular + NgRx
├── scripts/db-only.sh  # start only the database container
└── docker-compose.yaml # db + backend + frontend
```

---

## Prerequisites

- **Docker** + **Docker Compose** (for the containerized setup)
- For local development without containers: **JDK 21+**, **Node.js 22+**

---

## Running everything with Docker (recommended)

From the project root:

```bash
docker compose up --build
```

Then open:

| Service   | URL                              |
|-----------|----------------------------------|
| Frontend  | http://localhost:4200            |
| Backend   | http://localhost:8080/api        |
| Database  | localhost:5432 (banking/banking) |

On first start the backend runs Flyway migrations and seeds demo data (3 users, several accounts, and ~160 dated transactions per account so the infinite scroll and balance chart are populated).

Stop with `Ctrl+C`, or remove everything (including the DB volume) with:

```bash
docker compose down -v
```

---

## Running only the database in Docker (local dev workflow)

Start just Postgres in a container, then run the backend and frontend on your host:

```bash
# 1. Start only the database
./scripts/db-only.sh
#   (equivalent to: docker compose up -d db)

# 2. Run the backend (uses the Maven Wrapper, connects to localhost:5432 by default)
cd backend
./mvnw spring-boot:run

# 3. Run the frontend in another terminal
cd frontend
npm install
npm start        # http://localhost:4200 (proxies /api to localhost:8080)
```

The Angular dev server proxies `/api` to `http://localhost:8080` via `frontend/proxy.conf.json`.

---

## REST API

Base path: `/api`

| Method | Endpoint                                   | Description                                  |
|--------|--------------------------------------------|----------------------------------------------|
| GET    | `/users`                                   | List users                                   |
| POST   | `/users`                                   | Create a user `{ "name": "..." }`            |
| GET    | `/users/{userId}/accounts`                 | List a user's accounts                       |
| POST   | `/users/{userId}/accounts`                 | Add an account `{ "currency": "EUR" }`       |
| GET    | `/accounts/{id}`                           | Get one account                              |
| GET    | `/accounts/{id}/balance`                   | Get account balance                          |
| POST   | `/accounts/{id}/deposit`                   | Add money `{ "amount": 100 }`                |
| POST   | `/accounts/{id}/debit`                     | Debit money `{ "amount": 50 }` (external call first) |
| POST   | `/accounts/{id}/exchange`                  | Exchange `{ "targetCurrency":"USD","amount":100 }` |
| GET    | `/accounts/{id}/transactions?page=0&size=20` | Paginated transaction history              |
| GET    | `/transactions/{id}`                       | Get one transaction                          |
| GET    | `/meta/currencies`                         | Supported currencies                         |
| GET    | `/meta/exchange-rates`                     | Fixed exchange rates (per EUR)               |

### Example

```bash
# Balance
curl http://localhost:8080/api/accounts/1/balance

# Deposit
curl -X POST http://localhost:8080/api/accounts/1/deposit \
  -H 'Content-Type: application/json' -d '{"amount":250,"description":"Salary"}'

# Exchange 100 EUR -> USD
curl -X POST http://localhost:8080/api/accounts/1/exchange \
  -H 'Content-Type: application/json' -d '{"targetCurrency":"USD","amount":100}'
```

---

## Design notes & decisions

- **Money** is handled with `BigDecimal` (scale 4) everywhere to avoid floating-point errors.
- **Currency exchange** debits the source account and credits the user's account in the target
  currency at the fixed rate, recording two linked transactions (`EXCHANGE_OUT` / `EXCHANGE_IN`).
  If the user has no account in the target currency, one is created automatically.
- **External logging gate:** the pre-debit call to `https://httpstat.us/200` defaults to *fail-open*
  (`EXTERNAL_LOGGING_FAIL_OPEN=true`) so the app still works offline; set it to `false` to make a
  failing external call abort the debit.
- Each transaction stores `balanceAfter`, which lets the frontend draw the historical balance chart
  directly from the transaction list.
- **Users / authentication:** the exercise references a "current user" but not login, so there is no
  authentication. A few users are seeded and selectable via the header dropdown.
- **PDF export** is generated client-side with `jsPDF` (no backend dependency).

### Configuration (environment variables, backend)

| Variable                     | Default                                       |
|------------------------------|-----------------------------------------------|
| `SPRING_DATASOURCE_URL`      | `jdbc:postgresql://localhost:5432/banking`    |
| `SPRING_DATASOURCE_USERNAME` | `banking`                                      |
| `SPRING_DATASOURCE_PASSWORD` | `banking`                                      |
| `EXTERNAL_LOGGING_URL`       | `https://httpstat.us/200`                      |
| `EXTERNAL_LOGGING_FAIL_OPEN` | `true`                                         |
| `APP_SEED_ENABLED`           | `true`                                         |
| `APP_CORS_ALLOWED_ORIGINS`   | `*`                                            |

---

## Tech stack

| Layer     | Technology                                            |
|-----------|-------------------------------------------------------|
| Backend   | Java 21, Spring Boot, Spring Data JPA, Flyway, Maven  |
| Database  | PostgreSQL 16                                          |
| Frontend  | Angular, NgRx, Chart.js (ng2-charts), jsPDF           |
| Tooling   | Docker, Docker Compose, nginx (frontend serving)      |
