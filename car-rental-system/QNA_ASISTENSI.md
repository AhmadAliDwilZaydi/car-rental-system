# 📝 Panduan Tanya Jawab (Q&A) Asistensi Proyek
**Car Rental Management System**

Dokumen ini berisi rangkuman jawaban untuk pertanyaan-pertanyaan yang kemungkinan besar akan ditanyakan oleh dosen/asisten lab saat sesi asistensi.

---

### 1. Di mana dataset (data teks/record) disimpan?
**Jawaban:**
Semua data teks, informasi mobil, data kustomer, profil admin, dan transaksi rental disimpan di **MongoDB** (NoSQL Database).
- **Secara Teknis:** MongoDB berjalan di dalam *container Docker*.
- **Lokasi Fisik File:** Datanya disimpan ke dalam **Docker Volume** bernama `mongo_data` (terdefinisi di `docker-compose.yml`). Ini membuat data bersifat *persisten* (tidak hilang meskipun komputer/server direstart atau container dimatikan).

### 2. Di mana data gambar (foto mobil, profil, dll) disimpan?
**Jawaban:**
Data gambar **tidak disimpan** di database MongoDB, melainkan disimpan secara khusus menggunakan **MinIO**.
- **Apa itu MinIO?** MinIO adalah *Object Storage* (seperti Amazon S3). Sangat cocok dan efisien untuk menyimpan file besar seperti gambar.
- **Lokasi Fisik File:** File gambar disimpan di dalam **Docker Volume** bernama `minio_data` pada bucket yang bernama `car-images`. Sama seperti database, ini membuat gambar tidak hilang saat sistem dimatikan.

### 3. Di mana dan bagaimana program ini dijalankan?
**Jawaban:**
Program ini dijalankan di lingkungan lokal komputer ini (Localhost) menggunakan **Docker Desktop** dengan bantuan orkestrasi **Docker Compose**.
- **Kenapa pakai Docker?** Agar semua sistem (Database Mongo, Storage MinIO, Backend Node.js, dan Frontend Next.js) bisa menyala serentak tanpa perlu menginstall dan mengonfigurasi *environment*-nya satu per satu di laptop. 
- Semuanya berjalan di isolasi *container* yang dikonfigurasi melalui file `docker-compose.yml`.

### 4. Framework dan Bahasa Pemrograman apa saja yang digunakan?
**Jawaban:**
Aplikasi ini adalah *Fullstack Application* yang memisahkan antara frontend dan backend:
- **Frontend (Tampilan Visual):** Menggunakan **React.js** dengan *framework* **Next.js**, dan ditulis menggunakan **TypeScript** (`.tsx`). Styling UI menggunakan CSS modern.
- **Backend (API & Logika Bisnis):** Menggunakan **Node.js** dengan *framework* **Express.js**, ditulis dengan **JavaScript** murni.
- **Integrasi API:** Frontend dan backend saling berkomunikasi menggunakan sistem REST API.

### 5. Bagaimana cara kerja fitur AI "Floating Customer Service"?
**Jawaban:**
Fitur *Floating AI Customer Service* dibangun menggunakan arsitektur LLM (Large Language Model) dari **Ollama**.
- **Model yang Dipakai:** Menggunakan `llama3.2`.
- **Dimana AI dijalankan?:** Model AI **TIDAK** membebani laptop ini. AI dijalankan di server kampus secara terpusat pada endpoint `https://ollama.if.unismuh.ac.id/api/chat`.
- **Bagaimana AI bisa tau konteks sistem?:** Fitur ini menggunakan teknik **System Prompting**, di mana aplikasi memberikan *prompt* instruksi dasar kepada model secara *backend* agar AI bersikap seolah-olah ia adalah CS Rental Mobil yang handal.

### 6. Apakah fitur AI tersebut merusak atau membebani database utama?
**Jawaban:**
**Sama sekali tidak.**
Fitur AI ini dirancang dengan prinsip **Modular dan Non-Destruktif**.
- Komponen AI (`AiChatWidget.tsx`) hanya disuntikkan (*inject*) ke lapisan terluar aplikasi (di file `providers.tsx`).
- Chat history hanya disimpan secara sementara (*temporary*) di *state memory* *browser* pengunjung menggunakan React State (`useState`).
- Data percakapan tidak direkam atau dilempar ke database MongoDB, sehingga struktur tabel dan *routing* aplikasi utama 100% aman dan tak tersentuh.

### 7. Jika saya ingin mengedit kode, apa yang harus saya lakukan agar tidak bentrok dengan port Docker?
**Jawaban:**
Karena Docker sudah memakai *port* bawaan (Frontend di 3000, Backend di 5000), jika kita ingin masuk ke mode *Development* lokal (menggunakan perintah `npm run dev`), kita harus mematikan dulu container app dari Docker.
- *Caranya:* Jalankan `docker stop car-rental-frontend car-rental-backend`.
- Biarkan *container* `mongo` dan `minio` tetap menyala agar database bisa dipakai, lalu kita bisa bebas menggunakan terminal VS Code untuk `npm run dev` dengan fitur *hot-reload*.

---
*(Dokumen ini dapat Anda baca saat persiapan atau ditunjukkan sekilas saat menjelaskan konsep ke dosen/asisten).*
