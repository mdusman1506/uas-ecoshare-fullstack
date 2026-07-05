const jwt = require('jsonwebtoken');
require('dotenv').config();

// 1. Satpam Pengecek Token (Apakah user sudah login?)
const verifyToken = (req, res, next) => {
    // Mengambil token dari header request
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format standar: "Bearer <token_acak>"

    if (!token) {
        return res.status(401).json({ success: false, message: 'Akses ditolak! Token tidak ditemukan, silakan login.' });
    }

    // Memverifikasi keaslian token
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({ success: false, message: 'Token tidak valid atau sudah kadaluarsa!' });
        }
        // Jika token sah, simpan data user (id dan role) ke dalam request untuk dipakai nanti
        req.user = decoded; 
        next(); // Persilakan masuk ke controller
    });
};

// 2. Satpam Pengecek Role: Khusus Owner
const isOwner = (req, res, next) => {
    if (req.user.role !== 'owner') {
        return res.status(403).json({ success: false, message: 'Akses dilarang! Hanya pemilik barang (owner) yang diizinkan.' });
    }
    next();
};

// 3. Satpam Pengecek Role: Khusus Renter
const isRenter = (req, res, next) => {
    if (req.user.role !== 'renter') {
        return res.status(403).json({ success: false, message: 'Akses dilarang! Hanya penyewa (renter) yang diizinkan.' });
    }
    next();
};

module.exports = { verifyToken, isOwner, isRenter };