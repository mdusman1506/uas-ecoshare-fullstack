const { Sequelize } = require('sequelize');
require('dotenv').config();

// Inisialisasi koneksi Sequelize ke MySQL menggunakan data dari .env
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false, // Mematikan log SQL agar terminal tetap bersih
  }
);

// Mengetes koneksi
sequelize.authenticate()
  .then(() => console.log('✅ Koneksi ke database ecoshare_db berhasil!'))
  .catch((err) => console.error('❌ Gagal terkoneksi ke database:', err));

module.exports = sequelize;