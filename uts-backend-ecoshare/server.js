const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const sequelize = require('./src/config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// === TAMBAHKAN BAGIAN INI ===
const { User, Item, Transaction } = require('./src/models');
// Sinkronisasi database (Membuat tabel otomatis jika belum ada)
sequelize.sync({ alter: true })
    .then(() => {
        console.log("✅ Tabel database berhasil disinkronisasi!");
    })
    .catch(err => {
        console.error("❌ Gagal sinkronisasi database:", err);
    });
// ===========================

app.use(cors());
app.use(express.json());

const authRoutes = require('./src/routes/authRoutes');
app.use('/api/auth', authRoutes);
const profileRoutes = require('./src/routes/profileRoutes');
app.use('/api/profile', profileRoutes);
const itemRoutes = require('./src/routes/itemRoutes');

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const transactionRoutes = require('./src/routes/transactionRoutes');

app.use('/api/items', itemRoutes);
app.use('/api/transactions', transactionRoutes);

app.get('/', (req, res) => {
    res.json({ message: "Selamat datang di API Eco-Share!" });
});

app.listen(PORT, () => {
    console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
});