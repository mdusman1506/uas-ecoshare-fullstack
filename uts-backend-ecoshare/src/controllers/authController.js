const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Fitur Register
const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        
        // Cek apakah email sudah terdaftar
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email sudah digunakan' });
        }

        // Mengacak (hash) password demi keamanan
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Simpan user ke database
        const user = await User.create({ name, email, password: hashedPassword, role });
        
        res.status(201).json({ 
            success: true, 
            message: 'Registrasi berhasil', 
            data: { id: user.id, name: user.name, role: user.role } 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Gagal registrasi', error: error.message });
    }
};

// Fitur Login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Cari user berdasarkan email
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ success: false, message: 'Email tidak ditemukan' });
        }

        // Cocokkan password yang diketik dengan yang ada di database
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Password salah' });
        }

        // Jika benar, buatkan Token JWT (kartu akses)
        const token = jwt.sign(
            { id: user.id, role: user.role }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1d' } // Token berlaku 1 hari
        );
        
        res.json({ success: true, message: 'Login berhasil', token });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Gagal login', error: error.message });
    }
};

module.exports = { register, login };