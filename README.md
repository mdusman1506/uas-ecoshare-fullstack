# Eco-Share

## Penjelasan Singkat
Eco-Share adalah platform penyewaan barang (renting) berbasis web yang mempertemukan pemilik barang dengan penyewa untuk mempermudah proses transaksi dan manajemen penyewaan. Aplikasi ini menyediakan fitur dari pencarian barang, kalkulasi biaya berdasarkan kalender sewa, hingga sistem cicilan dan persetujuan (approval) secara terintegrasi.

## Stack / Teknis
- **Bahasa Pemrograman & Framework**: Javascript, Vue.js 3 (Vite, Pinia) untuk Frontend, dan Node.js (Express.js) untuk Backend.
- **AI Recommendation**: Tidak menggunakan API AI (Sistem rekomendasi/pencarian berjalan secara lokal berdasarkan kategori).
- **Database**: PostgreSQL (via Supabase) dikelola menggunakan Sequelize ORM.

## Flow Aplikasi
Aktor dalam sistem terdiri dari Pemilik (Owner) dan Penyewa (Renter) yang harus login terlebih dahulu. Pemilik dapat menambahkan barang ke etalase, sedangkan penyewa dapat mencari barang dan melakukan checkout dengan menentukan tanggal mulai dan selesai peminjaman (sistem akan otomatis menghitung total biaya). Setelah penyewa memilih metode pembayaran (lunas atau cicilan) dan mengunggah bukti transfer, pemilik barang akan melakukan verifikasi (ACC) pesanan di dashboard mereka; transaksi akan berstatus aktif hingga barang dikembalikan, atau berstatus *overdue* jika melewati batas waktu.
