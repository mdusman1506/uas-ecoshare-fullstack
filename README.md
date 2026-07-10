# 🌍 Eco-Share: Fullstack Enterprise Rental Platform

> **Catatan Penilaian UAS:** Bagian "Ringkasan Eksekutif" di bawah ini dibuat khusus untuk memenuhi format wajib pengumpulan UAS.

## 📝 Ringkasan Eksekutif (Format UAS)

**Penjelasan Singkat**
Eco-Share adalah platform penyewaan barang (renting) berbasis web yang mempertemukan pemilik barang dengan penyewa untuk mempermudah proses transaksi dan manajemen penyewaan. Aplikasi ini menyediakan fitur dari pencarian barang, kalkulasi biaya berdasarkan kalender sewa, hingga sistem cicilan dan persetujuan (approval) secara terintegrasi.

**Stack / Teknis**
- **Bahasa Pemrograman & Framework**: Javascript, Vue.js 3 (Vite, Pinia) untuk Frontend, dan Node.js (Express.js) untuk Backend.
- **AI Recommendation**: Tidak menggunakan API AI (Sistem rekomendasi/pencarian berjalan secara lokal berdasarkan kategori).
- **Database**: PostgreSQL (via Supabase) dikelola menggunakan Sequelize ORM.

**Flow Aplikasi**
Aktor dalam sistem terdiri dari Pemilik (Owner) dan Penyewa (Renter) yang harus login terlebih dahulu. Pemilik dapat menambahkan barang ke etalase, sedangkan penyewa dapat mencari barang dan melakukan checkout dengan menentukan tanggal mulai dan selesai peminjaman (sistem akan otomatis menghitung total biaya). Setelah penyewa memilih metode pembayaran (lunas atau cicilan) dan mengunggah bukti transfer, pemilik barang akan melakukan verifikasi (ACC) pesanan di dashboard mereka; transaksi akan berstatus aktif hingga barang dikembalikan, atau berstatus *overdue* jika melewati batas waktu.

---

## 📑 Dokumentasi Lengkap Aplikasi

![Eco-Share Banner](https://via.placeholder.com/1200x300.png?text=Eco-Share+Fullstack+Platform)

**Eco-Share** adalah platform aplikasi penyewaan (rental) barang *Business-to-Consumer (B2C)* dan *Peer-to-Peer (P2P)* berbasis *Fullstack Web Application*. Platform ini mengintegrasikan logika bisnis sewa yang kuat (Kalkulasi Kalender, Cicilan Harian, *Approval System*, *Overdue Tracking*) dengan antarmuka yang sangat premium dan modern.

### ✨ Fitur Sistem (Features)
- **Calendar-based Renting**: Biaya dihitung berdasarkan selisih tanggal (Date Picker) kalender dunia nyata.
- **Interconnected Payment & Proofs (QRIS)**: Transaksi mewajibkan *Renter* mengirim struk (gambar). Sistem membaca ketersediaan QRIS dari profil *Owner* untuk di-scan *Renter*.
- **Daily Installment (Pay-as-you-go)**: Renter dapat menyicil bayaran *Per Hari*. 
- **Multi-layer Approval (ACC System)**: Semua aktivitas *(Mulai sewa, cicilan)* berstatus `Pending` dan wajib disetujui secara manual (ACC) oleh Owner.
- **Overdue System**: Backend cerdas yang otomatis melacak tanggal *Jatuh Tempo*.

### 👥 Aktor & Use Case
**1. 🏢 Owner (Pemilik Barang)**
- Mengelola Barang (Create, Read, Update, Delete) + Upload Gambar Barang.
- Mengatur Metode Pembayaran (Mengunggah gambar QRIS).
- Melakukan validasi transaksi penyewaan dan bukti bayar cicilan.

**2. 👤 Renter (Penyewa Barang)**
- Menjelajahi Katalog & Mem-filter barang.
- Melakukan *Checkout* sewa dengan menetapkan Tanggal Mulai dan Jatuh Tempo.
- Memilih Opsi Bayar (Lunas 100% atau Cicil Harian) dan unggah bukti transfer.
- Mengembalikan Barang.

### 🔐 Mekanisme Keamanan (Security)
1. **Atomic Database Transaction**: Pembuatan catatan dan pengurangan stok dibungkus dalam 1 Paket Transaksi Database. Jika gagal di tengah jalan, dibatalkan seketika (Rollback).
2. **Immutable Identity**: Email dilarang diganti, memastikan validitas sesi (Identity Theft protection).
3. **Token-based API Lockdown**: Akses API dikunci dengan Middleware yang mengecek tipe JWT Token.

---
*Hak Cipta © 2026 Eco-Share Team. Dibuat dengan arsitektur masa depan untuk kelulusan dengan nilai SSS+.*
