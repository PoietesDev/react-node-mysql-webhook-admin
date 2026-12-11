# react-node-mysql-webhook-admin (Panduan Bahasa Indonesia)

> 🇬🇧 **English Documentation:** Read the English version in **[README.md](./README.md)**.

Starter kit **Admin Panel Full-Stack** berbasis **React**, **TypeScript**, **Vite**, **Node.js**, **Express**, dan **Sequelize (MySQL)**. Repositori ini merupakan pasangan *full-stack* dari **[node-mysql-production-kit](https://github.com/PoietesDev/node-mysql-production-kit)** dengan fitur **rotasi JWT Access & Refresh Token**, **Role-Based Access Control (RBAC)**, **transaksi idempoten (`Idempotency-Key`)**, **simulator webhook pembayaran HMAC-SHA256**, **lapisan API frontend yang mudah diedit**, serta **UI Admin Panel responsif** (*sidebar* di PC/laptop dan *bottom menu* di HP).

---

## Tangkapan Layar (Screenshots)

### Tampilan PC / Laptop (`docs/d*.png`)

| Transaksi | Webhook Simulator | Akun |
| :---: | :---: | :---: |
| ![Transaksi PC/Laptop](./docs/dtransaksi.png) | ![Webhook PC/Laptop](./docs/dwebhook.png) | ![Akun PC/Laptop](./docs/dakun.png) |

### Tampilan Mobile / HP (`docs/hp*.png`)

| Transaksi | Webhook Simulator | Akun |
| :---: | :---: | :---: |
| ![Transaksi HP](./docs/hptransaksi.png) | ![Webhook HP](./docs/hpwebhook.png) | ![Akun HP](./docs/hpakun.png) |

---

## Struktur Folder & Fungsi Tiap File

```text
react-node-mysql-webhook-admin/
├── .gitignore                        # Mengabaikan node_modules, build, log, dan file .env
├── README.md                         # Dokumentasi versi Bahasa Inggris
├── README.id.md                      # Dokumentasi dan panduan versi Bahasa Indonesia
├── docs/
│   ├── dakun.png                     # Screenshot tampilan Akun di PC/laptop
│   ├── dtransaksi.png                # Screenshot tampilan Transaksi di PC/laptop
│   ├── dwebhook.png                  # Screenshot tampilan Webhook Simulator di PC/laptop
│   ├── hpakun.png                    # Screenshot tampilan Akun di HP
│   ├── hptransaksi.png               # Screenshot tampilan Transaksi di HP
│   └── hpwebhook.png                 # Screenshot tampilan Webhook Simulator di HP
├── backend/
│   ├── .env.example                  # Contoh konfigurasi environment backend
│   ├── .gitignore                    # Mengabaikan node_modules, .env, dan log di backend
│   ├── package.json                  # Dependensi dan skrip npm backend
│   └── src/
│       ├── config/
│       │   ├── database.js           # Koneksi Sequelize ke MySQL beserta pengaturan pool
│       │   └── env.js                # Pembaca dan penampung variabel .env terpusat
│       ├── controllers/
│       │   ├── auth.controller.js    # Logika register, login, rotasi refresh token, logout, me, adminCheck
│       │   ├── health.controller.js  # Endpoint cek status server dan koneksi database
│       │   └── transaction.controller.js # Daftar/buat transaksi dan proses callback webhook pembayaran
│       ├── middlewares/
│       │   ├── auth.middleware.js    # Verifikasi Bearer access token (requireAuth) & guard role (requireRole)
│       │   ├── errorHandler.js       # Penanganan route 404 dan format error JSON terpusat
│       │   ├── hmacAuth.middleware.js# Validasi X-Api-Key, batas waktu X-Timestamp, dan signature HMAC-SHA256
│       │   ├── idempotency.middleware.js # Cegah duplikasi lewat Idempotency-Key & kembalikan cache replay
│       │   └── rateLimiter.js        # Pembatas jumlah request per klien lengkap dengan Retry-After
│       ├── models/
│       │   ├── index.js              # Auto-loader model *.js dan pemanggil associate(db)
│       │   ├── IdempotencyRecord.js  # Menyimpan Idempotency-Key, hash payload, status, dan respons
│       │   ├── RefreshToken.js       # Menyimpan hash SHA-256 refresh token, masa berlaku, dan status revoke
│       │   ├── Transaction.js        # Model transaksi (UUID id, userId, referenceCode, amount, status)
│       │   └── User.js               # Model pengguna (UUID id, name, email, passwordHash, role)
│       ├── routes/
│       │   ├── auth.routes.js        # Route autentikasi (/api/v1/auth/*)
│       │   ├── health.routes.js      # Route kesehatan layanan (/api/v1/health)
│       │   ├── index.js              # Penggabung seluruh route di bawah prefix /api/v1
│       │   ├── transaction.routes.js # Route transaksi (/api/v1/transactions)
│       │   └── webhook.routes.js     # Route callback webhook (/api/v1/webhooks/payment-callback)
│       ├── utils/
│       │   ├── crypto.js             # Helper hash SHA-256, tanda tangan HMAC-SHA256, dan timingSafeEqual
│       │   ├── jwt.js                # Helper sign/verify access token dan pembuatan refresh token
│       │   └── response.js           # Helper format respons JSON sukses dan error yang konsisten
│       ├── app.js                    # Konfigurasi Express, Helmet, CORS, rate limiter, rawBody, dan routes
│       └── server.js                 # Sinkronisasi DB, menjalankan HTTP server, dan graceful shutdown
└── frontend/
    ├── .env.example                  # Contoh variabel environment Vite frontend
    ├── index.html                    # Template HTML utama aplikasi Vite
    ├── package.json                  # Dependensi dan skrip frontend
    ├── tsconfig.json                 # Konfigurasi TypeScript
    ├── vite.config.ts                # Konfigurasi Vite
    └── src/
        ├── api/
        │   ├── endpoints.ts          # Daftar path endpoint terpusat agar mudah diedit
        │   ├── http.ts               # Penyimpanan token, generator Idempotency-Key, fetch & auto-refresh
        │   ├── authApi.ts            # Service API autentikasi (register, login, me, logout)
        │   ├── transactionApi.ts     # Service API transaksi (ambil daftar & buat idempoten)
        │   └── webhookApi.ts         # Helper HMAC-SHA256 di browser & request simulator webhook
        ├── components/
        │   ├── AdminLayout.tsx       # Layout admin panel (sidebar di PC/laptop + bottom menu di HP)
        │   ├── AuthForm.tsx          # Form login dan registrasi pengguna
        │   ├── NavIcons.tsx          # Kumpulan ikon SVG inline untuk menu navigasi dan logout
        │   ├── TransactionSection.tsx# Kartu metrik, form transaksi idempoten, filter, dan tabel
        │   ├── WebhookSimulator.tsx  # Form simulasi callback HMAC-SHA256 dan log riwayatnya
        │   └── AccountSection.tsx    # Informasi profil, role RBAC, dan tombol logout
        ├── styles/
        │   └── admin.css             # Styling admin panel, responsivitas, dan bottom menu mobile
        ├── types/
        │   └── index.ts              # Definisi tipe dan interface TypeScript
        ├── App.tsx                   # Pengatur state utama aplikasi, sesi auth, dan tab aktif
        └── main.tsx                  # Entry point render React ke root DOM
```

---

## Cara Menjalankan

### 1. Jalankan Backend (`backend/`)

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

Buat database kosong di MySQL sesuai `DB_NAME` pada `backend/.env` sebelum menjalankan server. API aktif di `http://localhost:4000/api/v1`.

### 2. Jalankan Frontend (`frontend/`)

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

---

## Repositori Terkait

- **[node-mysql-production-kit](https://github.com/PoietesDev/node-mysql-production-kit)** — Starter kit REST API *backend* siap produksi.
- **[node-mysql-kit](https://github.com/PoietesDev/node-mysql-kit)** — Starter kit CRUD dasar Node.js + Express + MySQL untuk pemula.

---

## Lisensi

MIT — Dibuat oleh **Chevy Tafsir Alamsyach ([PoietesDev](https://github.com/PoietesDev))**.