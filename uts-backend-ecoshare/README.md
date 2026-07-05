# 🌿 Eco-Share API (Backend System)

Eco-Share adalah platform berbasis RESTful API yang memfasilitasi ekonomi berbagi (_sharing economy_) untuk mendukung gaya hidup berkelanjutan. Sistem ini memungkinkan pengguna untuk menyewakan barang (sebagai Owner) atau meminjam barang (sebagai _Renter_).

Proyek ini dibangun untuk memenuhi evaluasi Ujian Tengah Semester (UTS) mata kuliah Pemrograman Fullstack di Universitas Dian Nusantara, dengan mengimplementasikan standar pengembangan perangkat lunak tingkat lanjut (Enterprise-Grade).

---

## 🚀 Fitur Unggulan (Specialist Implementation)

Sistem ini dirancang dengan arsitektur yang aman, berintegritas, dan _scalable_:

1. **Clean Architecture (MVC + Service Layer):** Memisahkan alur _request_ di _Controller_ dan logika bisnis kompleks di _Service Layer_ untuk kode yang lebih modular dan mudah diuji.
2. **Stateless Authentication:** Menggunakan JSON Web Token (JWT) untuk manajemen sesi yang aman tanpa beban memori pada server.
3. **Role-Based Access Control (RBAC):** Implementasi _Middleware Guard_ yang ketat untuk membedakan hak akses fungsional antara _Owner_ dan _Renter_.
4. **Atomic Transactions (ACID):** Menggunakan `sequelize.transaction()` pada proses peminjaman. Menjamin integritas data; jika pembaruan stok gagal, maka seluruh catatan transaksi otomatis dibatalkan (_rollback_).
5. **Auto-Calculated Pricing & Inventory:** Logika perhitungan total harga sewa (berdasarkan durasi hari) dan pembaruan inventaris berjalan secara otomatis di sisi _back-end_.

---

## 🛠️ Tech Stack

- **Runtime Environment:** Node.js
- **Web Framework:** Express.js
- **Database & ORM:** MySQL & Sequelize
- **Security:** BcryptJS (Password Hashing) & JWT (Auth)
- **Development Tools:** Nodemon, Thunder Client / Postman

---

## ⚙️ Panduan Instalasi & Menjalankan Server

### 1. Prasyarat

Pastikan sudah menginstal perangkat lunak berikut:

- **Node.js** (versi 16 atau lebih baru)
- **XAMPP** (Aktifkan modul Apache & MySQL)
- **Git**

### 2. Setup Database

1. Buka browser dan akses `http://localhost/phpmyadmin`.
2. Buat database baru dengan nama: **`ecoshare_db`**.
3. (Opsional) Impor file **`ecoshare_db.sql`** yang tersedia di folder proyek untuk mendapatkan data awal. Jika tidak, skema tabel akan otomatis terbuat saat server pertama kali dijalankan berkat sinkronisasi ORM.

### 3. Setup Project

Buka terminal di folder proyek dan jalankan:

```bash
# Instalasi dependencies
npm install

4. Konfigurasi Environment Variable
Buat file bernama .env di root folder dan sesuaikan konfigurasinya:
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=ecoshare_db
JWT_SECRET=kunci_rahasia_eco_share_123

5. Menjalankan Server
npm run dev

🔗 Dokumentasi Endpoint API

### 1. Autentikasi (Public)
* **[POST]** `/api/auth/register`
  * **Deskripsi:** Mendaftarkan akun baru.
  * **Parameter Body:** `name`, `email`, `password`, `role` (owner / renter)

* **[POST]** `/api/auth/login`
  * **Deskripsi:** Login untuk mendapatkan token JWT.
  * **Parameter Body:** `email`, `password`

### 2. Manajemen Barang (Protected)
* **[GET]** `/api/items`
  * **Hak Akses:** Public
  * **Deskripsi:** Melihat semua daftar barang yang tersedia.

* **[POST]** `/api/items`
  * **Hak Akses:** Khusus **Owner**
  * **Deskripsi:** Menambah barang baru untuk disewakan.
  * **Wajib:** Sertakan `Authorization: Bearer <token>` pada Header.

### 3. Transaksi Peminjaman (Protected)
* **[POST]** `/api/transactions`
  * **Hak Akses:** Khusus **Renter**
  * **Deskripsi:** Melakukan peminjaman barang (Sistem akan otomatis memotong stok dan menghitung total harga).
  * **Wajib:** Sertakan `Authorization: Bearer <token>` pada Header.
  * **Parameter Body:** `item_id`, `start_date`, `end_date`

---
                                         Disusun Oleh:
                                         Muhammad Usman
                         Mahasiswa Teknik Informatika - Universitas Dian Nusantara
                                 Project UTS Pemrograman Fullstack
```
