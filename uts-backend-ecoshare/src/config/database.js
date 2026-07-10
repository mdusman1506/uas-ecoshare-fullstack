const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  },
  logging: false, // Mematikan log SQL agar terminal tetap bersih
});

// Mengetes koneksi
sequelize.authenticate()
  .then(() => console.log('✅ Koneksi ke database Supabase berhasil!'))
  .catch((err) => console.error('❌ Gagal terkoneksi ke database Supabase:', err));

module.exports = sequelize;