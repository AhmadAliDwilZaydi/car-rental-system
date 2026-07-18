# Car Rental Management System

Aplikasi Full Stack untuk manajemen rental mobil dengan arsitektur modern, clean code, dan siap dijalankan menggunakan Docker Compose.

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT Authentication
- Swagger OpenAPI
- Multer
- MinIO SDK

### Frontend
- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
- Axios
- React Hook Form
- Zod
- TanStack Query

### Infra
- Docker
- Docker Compose
- GitHub Codespaces compatible

## Struktur Proyek

- backend
- frontend
- docker-compose.yml
- README.md

## Menjalankan Dengan Docker (Rekomendasi)

1. Pastikan Docker Desktop aktif.
2. Jalankan dari root proyek:

```bash
docker compose up --build
```

3. Akses service:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api/v1
- Swagger UI: http://localhost:5000/api-docs
- MinIO API: http://localhost:9000
- MinIO Console: http://localhost:9001
- MongoDB: mongodb://localhost:27017

## Menjalankan di GitHub Codespaces

1. Buka repository di GitHub, klik tombol **Code → Codespaces → Create codespace**.
2. Codespace otomatis memakai konfigurasi `.devcontainer/devcontainer.json` (image universal + docker-in-docker).
3. Setelah terminal siap, jalankan:

```bash
cd car-rental-system
docker compose up --build
```

4. Buka tab **Ports**, lalu akses port 3000 (frontend) dan 5000 (backend/Swagger) yang otomatis di-forward.

## Kredensial Default

Admin login:
- Email: admin@carrental.local
- Password: Admin123!

MinIO:
- Access Key: minioadmin
- Secret Key: minioadmin

## Menjalankan Tanpa Docker

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## Environment Variables

### Backend (.env)

- PORT
- NODE_ENV
- MONGO_URI
- JWT_SECRET
- JWT_EXPIRES_IN
- ADMIN_EMAIL
- ADMIN_PASSWORD
- MINIO_ENDPOINT
- MINIO_PORT
- MINIO_USE_SSL
- MINIO_ACCESS_KEY
- MINIO_SECRET_KEY
- MINIO_BUCKET_NAME
- MINIO_PUBLIC_URL

Referensi nilai ada di file backend/.env.example.

### Frontend (.env.local)

- NEXT_PUBLIC_API_URL

Referensi nilai ada di file frontend/.env.example.

## API Endpoints

### Auth
- POST /auth/login
- POST /auth/logout

### Cars
- GET /cars
- GET /cars/:id
- POST /cars
- PUT /cars/:id
- DELETE /cars/:id

### Customers
- GET /customers
- GET /customers/:id
- POST /customers
- PUT /customers/:id
- DELETE /customers/:id

### Rentals
- GET /rentals
- GET /rentals/:id
- POST /rentals
- PUT /rentals/:id
- DELETE /rentals/:id

### Dashboard
- GET /dashboard

Semua endpoint sudah terdaftar otomatis di Swagger UI.

## Fitur Utama

- JWT Authentication untuk admin
- CRUD Cars, Customers, Rentals
- Upload/Replace/Delete image mobil ke MinIO
- Dashboard statistik + tabel rental terbaru
- UI responsif (desktop sidebar, mobile drawer)
- Validasi input backend dan frontend
- Toast notification, loading state, dan konfirmasi delete

## Catatan Implementasi

- MongoDB menyimpan metadata image, URL image berasal dari MinIO.
- Total harga rental dihitung otomatis berdasarkan selisih tanggal dan harga harian mobil.
- Status mobil otomatis diperbarui saat rental dibuat atau diubah.

## GitHub Codespaces

Proyek siap digunakan di Codespaces karena seluruh service dapat dijalankan lewat:

```bash
docker compose up --build
```

Pastikan port 3000, 5000, 9000, 9001 di-forward.
