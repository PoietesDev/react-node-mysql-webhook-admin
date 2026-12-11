# react-node-mysql-webhook-admin

> 🇮🇩 **Bahasa Indonesia:** Baca dokumentasi dan panduan lengkap dalam Bahasa Indonesia di **[README.id.md](./README.id.md)**.

Full-stack Admin Panel starter built with **React**, **TypeScript**, **Vite**, **Node.js**, **Express**, and **Sequelize (MySQL)**. Designed as the full-stack companion to **[node-mysql-production-kit](https://github.com/PoietesDev/node-mysql-production-kit)**—featuring **JWT Access & Refresh Token rotation**, **Role-Based Access Control (RBAC)**, **idempotent transaction creation**, an **HMAC-SHA256 payment webhook simulator**, a **centralized & easy-to-edit frontend API layer**, and a **responsive Admin Panel UI** (desktop sidebar + mobile bottom navigation).

---

## Screenshots

### Desktop / Laptop View (`docs/d*.png`)

| Transactions | Webhook Simulator | Account |
| :---: | :---: | :---: |
| ![Desktop Transactions](./docs/dtransaksi.png) | ![Desktop Webhook Simulator](./docs/dwebhook.png) | ![Desktop Account](./docs/dakun.png) |

### Mobile View (`docs/hp*.png`)

| Transactions | Webhook Simulator | Account |
| :---: | :---: | :---: |
| ![Mobile Transactions](./docs/hptransaksi.png) | ![Mobile Webhook Simulator](./docs/hpwebhook.png) | ![Mobile Account](./docs/hpakun.png) |

---

## Project Structure & File Functions

```text
react-node-mysql-webhook-admin/
├── .gitignore                        # Ignores dependencies, build output, logs, and .env files
├── README.md                         # English documentation and overview
├── README.id.md                      # Indonesian documentation and guide
├── docs/
│   ├── dakun.png                     # Desktop screenshot of Account view
│   ├── dtransaksi.png                # Desktop screenshot of Transactions view
│   ├── dwebhook.png                  # Desktop screenshot of Webhook Simulator view
│   ├── hpakun.png                    # Mobile screenshot of Account view
│   ├── hptransaksi.png               # Mobile screenshot of Transactions view
│   └── hpwebhook.png                 # Mobile screenshot of Webhook Simulator view
├── backend/
│   ├── .env.example                  # Sample backend environment variables
│   ├── .gitignore                    # Ignores backend node_modules, .env, and logs
│   ├── package.json                  # Backend dependencies and npm scripts
│   └── src/
│       ├── config/
│       │   ├── database.js           # Sequelize MySQL connection instance and pool settings
│       │   └── env.js                # Centralized loader for environment variables
│       ├── controllers/
│       │   ├── auth.controller.js    # Register, login, refresh rotation, logout, profile, adminCheck
│       │   ├── health.controller.js  # Health probe checking server uptime and DB connection
│       │   └── transaction.controller.js # List/create transactions and handle payment webhook callbacks
│       ├── middlewares/
│       │   ├── auth.middleware.js    # Bearer access token guard (requireAuth) and RBAC guard (requireRole)
│       │   ├── errorHandler.js       # 404 handler and centralized JSON error formatter
│       │   ├── hmacAuth.middleware.js# Validates X-Api-Key, X-Timestamp window, and HMAC-SHA256 signature
│       │   ├── idempotency.middleware.js # Prevents duplicate writes via Idempotency-Key & replays cached responses
│       │   └── rateLimiter.js        # Per-client request rate limiter with Retry-After header
│       ├── models/
│       │   ├── index.js              # Auto-loads *.js models and runs associate(db)
│       │   ├── IdempotencyRecord.js  # Stores idempotency key, request hash, status, and response payload
│       │   ├── RefreshToken.js       # Stores SHA-256 refresh token hashes, expiry, and revocation state
│       │   ├── Transaction.js        # Transaction model (UUID id, userId, referenceCode, amount, status)
│       │   └── User.js               # User model (UUID id, name, email, passwordHash, role)
│       ├── routes/
│       │   ├── auth.routes.js        # Auth routes (/api/v1/auth/*)
│       │   ├── health.routes.js      # Health route (/api/v1/health)
│       │   ├── index.js              # Aggregates all /api/v1 route modules
│       │   ├── transaction.routes.js # Transaction routes (/api/v1/transactions)
│       │   └── webhook.routes.js     # Webhook callback route (/api/v1/webhooks/payment-callback)
│       ├── utils/
│       │   ├── crypto.js             # SHA-256 hashing, HMAC-SHA256 signing, and timing-safe comparison
│       │   ├── jwt.js                # Access token sign/verify and refresh token generator/expiry
│       │   └── response.js           # Standardized JSON success and error response helpers
│       ├── app.js                    # Express setup, Helmet, CORS, rate limiter, rawBody capture, routes
│       └── server.js                 # DB authentication/sync, HTTP listener, and graceful shutdown
└── frontend/
    ├── .env.example                  # Sample frontend Vite environment variables
    ├── index.html                    # Root HTML mount point for the Vite app
    ├── package.json                  # Frontend dependencies and Vite scripts
    ├── tsconfig.json                 # TypeScript compiler configuration
    ├── vite.config.ts                # Vite build and dev server configuration
    └── src/
        ├── api/
        │   ├── endpoints.ts          # Centralized endpoint paths for easy editing
        │   ├── http.ts               # Token storage, Idempotency-Key generator, fetch wrapper & auto-refresh
        │   ├── authApi.ts            # Auth API calls (register, login, me, logout)
        │   ├── transactionApi.ts     # Transaction API calls (list & idempotent create)
        │   └── webhookApi.ts         # Browser HMAC-SHA256 signer and payment webhook simulator call
        ├── components/
        │   ├── AdminLayout.tsx       # Responsive admin shell (desktop sidebar + mobile bottom menu)
        │   ├── AuthForm.tsx          # Login and registration form card
        │   ├── NavIcons.tsx          # Inline SVG icons for navigation tabs and logout
        │   ├── TransactionSection.tsx# Stats cards, idempotent transaction form, filter, and table
        │   ├── WebhookSimulator.tsx  # HMAC-SHA256 webhook callback form and execution log
        │   └── AccountSection.tsx    # User profile, role/RBAC summary, and session logout
        ├── styles/
        │   └── admin.css             # Admin panel styling, responsive breakpoints, and mobile bottom bar
        ├── types/
        │   └── index.ts              # Shared TypeScript interfaces and union types
        ├── App.tsx                   # Top-level state orchestration across auth and admin tabs
        └── main.tsx                  # React root entry point rendering App
```

---

## Quick Start

### 1. Start Backend (`backend/`)

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Create an empty MySQL database matching `DB_NAME` in `backend/.env` before starting the server. The API runs at `http://localhost:4000/api/v1`.

### 2. Start Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## Related Repositories

- **[node-mysql-production-kit](https://github.com/PoietesDev/node-mysql-production-kit)** — Production-ready REST API backend starter.
- **[node-mysql-kit](https://github.com/PoietesDev/node-mysql-kit)** — Beginner-friendly Node.js + Express + MySQL starter.

---

## License

MIT — Created by **Chevy Tafsir Alamsyach ([PoietesDev](https://github.com/PoietesDev))**.