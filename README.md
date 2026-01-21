# Airline Booking System API

A robust, enterprise-grade backend for an airline booking platform, built with **NestJS** and **PostgreSQL**. This system is designed as a **Modular Monolith** to ensure scalability, type safety, and maintainability.

## 🚀 Features

-   **Authentication & Authorization**: JWT-based auth via Passport, with Role-Based Access Control (Admin/Customer).
-   **Flight Management**:
    -   Admin: Manage flight schedules and inventory.
    -   Public: Search flights by source, destination, and date.
    -   **Concurrency Safe**: Uses pessimistic locking (`pessimistic_write`) to prevent overbooking.
-   **Booking System**:
    -   **Transactional**: Atomic operations ensure data integrity.
    -   **Seat Hold Mechanism**: Seats are held for 5 minutes (`TEMPORARY_HOLD`) before expiring or confirming.
    -   **Idempotency**: Prevents duplicate bookings using unique idempotency keys.
    -   **Auto-Expiry**: Background Cron job automatically releases unpaid seats.
-   **Payment Integration**: Mock payment processing module.
-   **Documentation**: Full OpenAPI/Swagger documentation.

## 🛠 Tech Stack

-   **Framework**: [NestJS](https://nestjs.com/)
-   **Database**: PostgreSQL (Dockerized)
-   **ORM**: TypeORM
-   **Validation**: class-validator, Joi
-   **Documentation**: Swagger (`/api`)

## 🏁 Getting Started

### Prerequisites

-   Node.js (v16+)
-   Docker & Docker Compose

### Installation

1.  **Clone the repository**
    ```bash
    git clone <repo-url>
    cd airline_booking
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    Ensure you have a `.env` file in the root directory.
    ```env
    POSTGRES_HOST=localhost
    POSTGRES_PORT=5433
    POSTGRES_USER=airline_user
    POSTGRES_PASSWORD=airline_password
    POSTGRES_DB=airline_db
    PORT=3000
    JWT_SECRET=supersecretkey
    JWT_EXPIRATION=3600s
    ```

### 🐳 Running with Docker

Start the PostgreSQL database and Adminer (DB UI):

```bash
docker-compose up -d
```

-   **PostgreSQL** runs on port `5433`.
-   **Adminer** runs on `http://localhost:8080` (System: PostgreSQL, Server: postgres, Username: airline_user, Password: airline_password, Database: airline_db).

### ▶️ Running the Application

**Development Mode**
```bash
npm run start:dev
```

**Production Build**
```bash
npm run build
npm run start:prod
```

## 📚 API Documentation

Once the application is running, access the interactive Swagger documentation at:

👉 **[http://localhost:3000/api](http://localhost:3000/api)**

You can test all endpoints (Auth, Flight Search, Booking flow) directly from this UI.

## 🧪 Testing

Run the included unit and E2E tests:

```bash
# Unit tests
npm run test

# End-to-end tests
npm run test:e2e
```
