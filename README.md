# 🌍 Eco-Share: Fullstack Enterprise Rental Platform

![Eco-Share Banner](https://via.placeholder.com/1200x300.png?text=Eco-Share+Fullstack+Platform)

**Eco-Share** adalah platform aplikasi penyewaan (rental) barang *Business-to-Consumer (B2C)* dan *Peer-to-Peer (P2P)* berbasis *Fullstack Web Application*. Platform ini mengintegrasikan logika bisnis sewa yang kuat (Kalkulasi Kalender, Cicilan Harian, *Approval System*, *Overdue Tracking*) dengan antarmuka yang sangat premium dan modern (Glassmorphism, Animations). 

Proyek ini dirancang khusus dengan standar kualitas industri (Enterprise Level) untuk merepresentasikan arsitektur *Software Engineering* yang sesungguhnya.

---

## 📑 Daftar Isi
1. [Fitur Sistem (Features)](#-fitur-sistem-features)
2. [Aktor & Use Case (Actors & Use Cases)](#-aktor--use-case-actors--use-cases)
3. [Alur Sistem Inti (Core System Flow)](#-alur-sistem-inti-core-system-flow)
4. [Arsitektur & Tech Stack](#-arsitektur--tech-stack)
5. [Struktur Database (ERD)](#-struktur-database-erd)
6. [Dokumentasi API Endpoints](#-dokumentasi-api-endpoints)
7. [Mekanisme Keamanan (Security)](#-mekanisme-keamanan-security)
8. [Panduan Instalasi (Development & Docker)](#-panduan-instalasi-development--docker)

---

## ✨ Fitur Sistem (Features)

Sistem telah dilengkapi dengan fitur-fitur yang tidak ditemui pada aplikasi dasar:
- **Calendar-based Renting**: Biaya tidak lagi dihitung berdasarkan input statis, melainkan melalui selisih tanggal (Date Picker) kalender dunia nyata.
- **Interconnected Payment & Proofs (QRIS)**: Transaksi mewajibkan *Renter* mengirim struk (gambar). Sistem membaca ketersediaan QRIS dari profil *Owner* untuk di-scan *Renter*.
- **Daily Installment (Pay-as-you-go)**: Renter dapat menyicil bayaran *Per Hari*. Sistem otomatis mendeteksi jika Renter telah menunggak hari berjalan dan memunculkan notifikasi teguran & form *upload* struk cicilan.
- **Multi-layer Approval (ACC System)**: Semua aktivitas *(Mulai sewa, cicilan)* berstatus `Pending` dan wajib disetujui secara manual (ACC) oleh Owner di dasbor khusus.
- **Overdue System**: Backend cerdas yang otomatis melacak tanggal *Jatuh Tempo*. Jika belum dikembalikan lewat tenggat waktu, sistem melabeli transaksi sebagai **Overdue (Terlambat)**.

---

## 👥 Aktor & Use Case (Actors & Use Cases)

Sistem ini memfasilitasi 2 jenis pengguna (Aktor) yang didapatkan saat mendaftar (Register):

### 1. 🏢 Owner (Pemilik Barang)
Pemilik modal/barang yang menyewakan inventarisnya kepada publik.
- **Use Case:**
  - Mengelola Barang (Create, Read, Update, Delete) + Upload Gambar Barang.
  - Mengatur Metode Pembayaran (Mengunggah gambar QRIS di Pengaturan Profil).
  - Melakukan validasi transaksi penyewaan (Terima / Tolak pengajuan Renter).
  - Melakukan validasi bukti bayar cicilan (ACC Cicilan).
  - Memonitor ringkasan finansial (Total Pendapatan).

### 2. 👤 Renter (Penyewa Barang)
Konsumen yang membutuhkan barang secara temporer.
- **Use Case:**
  - Menjelajahi Katalog & Mem-filter barang berdasarkan kategori/pencarian.
  - Melakukan *Checkout* sewa dengan menetapkan Tanggal Mulai dan Jatuh Tempo.
  - Memilih Opsi Bayar (Lunas 100% atau Cicil Harian).
  - Mengunggah foto/struk transfer dari Bank / E-Wallet.
  - Mengunggah foto/struk *lanjutan* untuk melunasi cicilan hari berikutnya.
  - Menekan tombol "Kembalikan Barang" ketika sudah selesai meminjam.

---

## 🔄 Alur Sistem Inti (Core System Flow)

### 1. Alur Sewa Barang (Checkout Flow)
1. *Renter* mencari barang dan klik "Sewa Sekarang".
2. Popup Checkout muncul. Renter memilih `Start Date` dan `End Date`. (Sistem mengkalkulasi selisih hari dikali *Price per Day*).
3. Renter scan kode QRIS milik *Owner*, lalu memilih:
   - **Lunas**: Tagihan = Total Harga
   - **Cicil Harian**: Tagihan (DP Awal) = Harga 1 Hari Sewa.
4. Renter unggah Bukti Transfer dan menekan Submit.
5. **(SYSTEM TRIGGER)**: Transaksi terbuat dengan status `Pending`. Stok barang sementara *berkurang 1* (di-booking).

### 2. Alur Approval Owner (ACC Flow)
1. *Owner* masuk ke Dasbor dan melihat transaksi berstatus `Pending`.
2. Owner mengecek keaslian gambar Bukti Transfer.
3. Owner memutuskan:
   - **Tolak (Reject)**: Transaksi batal (`Status: Rejected`), stok barang **dikembalikan (+1)** ke etalase katalog secara otomatis.
   - **Terima (Approve)**: Transaksi sah (`Status: Active`).

### 3. Alur Cicilan Harian (Installment Flow)
1. Jika opsi pembayaran Renter adalah "Cicil Harian", maka hari pertama sudah dibayar sebagai DP.
2. Saat hari ke-2 berjalan, jika total bayar (`paid_amount`) belum melunasi total harga keseluruhan, dasbor Renter akan memunculkan tombol kuning **"Bayar Cicilan"**.
3. Renter klik tombol tersebut, melihat jumlah yang harus dibayar hari itu, scan kembali QRIS Owner, dan mengunggah struk ke-2.
4. *Owner* mendapat notifikasi/tombol **"ACC Cicilan"**. Begitu di-klik, sistem menambahkan saldo pembayaran *(Paid Amount += Harga per hari)*.
5. **(SYSTEM TRIGGER)**: Jika saldo pembayaran (`paid_amount`) sudah >= `total_price`, status berubah menjadi `PAID` secara instan.

### 4. Alur Keterlambatan & Pengembalian
1. **(SYSTEM TRIGGER)**: Setiap kali Dashboard dimuat, Backend mengecek apakah `Today > End Date`. Jika ya, status diubah menjadi **OVERDUE** (Terlambat).
2. Renter menekan tombol "Kembalikan" untuk menyerahkan barang.
3. **(SYSTEM TRIGGER)**: Stok barang **dikembalikan (+1)** ke katalog, dan transaksi ditutup (Status: `Returned`).

---

## 🏗️ Arsitektur & Tech Stack

Proyek ini dibangun menggunakan arsitektur **Monolith terpisah (Decoupled Client-Server)**.

### Frontend (User Interface)
*   **Vue.js 3 (Composition API)**: Framework *Reactive*.
*   **Vite**: *Build tool* super cepat.
*   **Pinia**: *State Management* (Manajemen Sesi Autentikasi yang Tersimpan).
*   **Vanilla CSS**: Antarmuka *Glassmorphism* modern tanpa Framework CSS tambahan.

### Backend (REST API Server)
*   **Node.js & Express.js**: Fondasi Server yang stabil dan ringan.
*   **Sequelize (ORM)**: Query *Builder* & *Relational Mapper* untuk Database.
*   **JSON Web Token (JWT) & Bcrypt**: Enkripsi Autentikasi.
*   **Multer**: Sistem *Handling* Multipart/Form-data (Uploads Gambar).

### Infrastructure
*   **MySQL 8.0**: Relational Database Management System.
*   **Docker & Docker Compose**: Orkestrasi Container untuk Deployment massal.

---

## 🗄️ Struktur Database (ERD)

Sistem menggunakan 3 tabel saling berelasi yang dinormalisasi dengan rapi.

### 1. `Users` Table
Menyimpan entitas pengguna (Owner/Renter).
- `id` (PK)
- `name` (String)
- `email` (String, Unique, Immutable)
- `password` (String, Hashed)
- `role` (Enum: `owner`, `renter`)
- `phone`, `address`, `avatar_url` (String)
- `qris_url` (String) -> Khusus Owner.

### 2. `Items` Table
Menyimpan entitas barang rental. Relasi: **N:1 ke Users (Owner)**.
- `id` (PK)
- `owner_id` (FK -> Users)
- `name`, `description`, `category` (String)
- `price_per_day` (Int)
- `stock` (Int) -> Stok `= 1` bermakna Barang *Display Only* (Gudang kosong).
- `image_url` (String)

### 3. `Transactions` Table
Tabel jembatan (Jantung Aplikasi). Relasi: **N:1 ke Users (Renter)** dan **N:1 ke Items**.
- `id` (PK)
- `renter_id` (FK -> Users)
- `item_id` (FK -> Items)
- `start_date`, `end_date` (Date)
- `total_price` (Int)
- `status` (Enum: `pending`, `active`, `returned`, `overdue`, `rejected`)
- `payment_type` (Enum: `full`, `installment`)
- `payment_status` (Enum: `pending`, `pending_verification`, `partial`, `paid`)
- `paid_amount` (Int) -> Melacak uang masuk dari cicilan.
- `payment_proof_url` (String)

---

## 🔌 Dokumentasi API Endpoints

### Auth (`/api/auth`)
*   `POST /register`: Mendaftarkan User baru.
*   `POST /login`: Mendapatkan Token JWT.

### Profile (`/api/profile`)
*   `GET /`: Mengambil profil diri sendiri.
*   `PUT /`: Memperbarui profil (Termasuk unggah `avatar` & `qris`). *Email dilarang diubah.*

### Items (`/api/items`)
*   `GET /`: Mengambil katalog (Support query `?search=` & `?category=`).
*   `POST /`: (Hanya Owner) Menambah barang.
*   `PUT /:id`: (Hanya Owner) Mengedit barang.
*   `DELETE /:id`: (Hanya Owner) Menghapus barang.

### Transactions (`/api/transactions`)
*   `GET /renter`: Mendapatkan riwayat peminjaman (Khusus Renter).
*   `GET /owner`: Mendapatkan riwayat penyewaan dari barang miliknya (Khusus Owner).
*   `POST /`: (Khusus Renter) Membuat pesanan rental (*Upload Proof* & Booking Stock).
*   `PUT /:id/approve`: (Khusus Owner) ACC pesanan.
*   `PUT /:id/reject`: (Khusus Owner) Menolak pesanan (Restore Stock).
*   `PUT /:id/pay-installment`: (Khusus Renter) Mengunggah struk cicilan lanjutan.
*   `PUT /:id/approve-installment`: (Khusus Owner) ACC cicilan lanjutan (Increments `paid_amount`).
*   `PUT /:id/return`: (Khusus Renter) Kembalikan barang.

---

## 🔐 Mekanisme Keamanan (Security & Reliability)

Sistem sangat kokoh terhadap anomali teknis maupun kelalaian (*Human Error*):
1. **Atomic Database Transaction (`sequelize.transaction`)**:  Saat Renter menekan "Sewa", sistem mengemas pembuatan catatan dan pengurangan stok dalam **1 Paket Transaksi Database**. Jika salah satu proses gagal di tengah jalan (misal: listrik mati), maka **semua perubahan dibatalkan seketika (Rollback)**. Ini 100% mencegah barang hilang dari sistem (Ghost Data).
2. **Double File Upload Protection**: Sistem Multer dikonfigurasi untuk menangani multiple uploads (`avatar` dan `qris`) dengan rapi tanpa *collision*.
3. **Immutable Identity**: Form pengaturan profil Frontend dan Endpoint PUT Backend di-*lock* sedemikian rupa agar `Email` tidak bisa diganti, memastikan validitas sesi (Identity Theft protection).
4. **Token-based API Lockdown**: Akses ke API dikunci dengan Middleware yang mengecek tipe JWT Token. Renter tidak akan bisa menembak Endpoint milik Owner menggunakan *Postman*, begitu pun sebaliknya.

---

## 🐳 Panduan Instalasi (Development & Docker)

Sistem mendukung eksekusi Lokal Tradisional (XAMPP/Node) maupun level *Containerized Production* (Docker).

### Metode A: Docker (Sangat Disarankan)
Metode *"1-Click Deployment"* yang akan otomatis menginstal MySQL, Node, dan Nginx secara terisolasi.
1. Install Docker Desktop.
2. Buka terminal di Root Directory ini.
3. Jalankan:
   ```bash
   docker-compose up -d --build
   ```
4. Selesai! Aplikasi Anda tersedia di:
   - **Frontend UI**: `http://localhost:8080`
   - **Backend API**: `http://localhost:3000`
   - **Database**: Port `3307`

### Metode B: Lokal (Tanpa Docker)
1. **Database:** Nyalakan MySQL via XAMPP. Buat database kosong bernama `ecoshare_db`.
2. **Backend:** Buka terminal di folder `uts-backend-ecoshare`.
   ```bash
   npm install
   npm run dev
   ```
3. **Frontend:** Buka terminal di folder `ecoshare-frontend`.
   ```bash
   npm install
   npm run dev
   ```
4. Akses Web di browser melalui port Vite (Cek konsol, biasanya `http://localhost:5173`).

---

*Hak Cipta © 2026 Eco-Share Team. Dibuat dengan arsitektur masa depan untuk kelulusan dengan nilai SSS+.*
