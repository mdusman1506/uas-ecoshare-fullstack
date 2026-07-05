const transactionService = require('../services/transactionService');

const rentItem = async (req, res) => {
    try {
        const { item_id, start_date, end_date, payment_type } = req.body;
        const payment_proof_url = req.file ? `/uploads/${req.file.filename}` : null;
        
        const transaction = await transactionService.createRental(req.user.id, item_id, start_date, end_date, payment_type, payment_proof_url);
        res.status(201).json({ success: true, message: 'Peminjaman berhasil', data: transaction });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const getRenterTransactions = async (req, res) => {
    try {
        const transactions = await transactionService.getRenterTransactions(req.user.id);
        res.json({ success: true, data: transactions });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getOwnerTransactions = async (req, res) => {
    try {
        const transactions = await transactionService.getOwnerTransactions(req.user.id);
        res.json({ success: true, data: transactions });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const returnItem = async (req, res) => {
    try {
        const transactionId = req.params.id;
        const transaction = await transactionService.returnItem(transactionId, req.user.id);
        res.json({ success: true, message: 'Barang berhasil dikembalikan', data: transaction });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const approveTransaction = async (req, res) => {
    try {
        const transaction = await transactionService.approveTransaction(req.params.id, req.user.id);
        res.json({ success: true, message: 'Transaksi di-ACC', data: transaction });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const rejectTransaction = async (req, res) => {
    try {
        const transaction = await transactionService.rejectTransaction(req.params.id, req.user.id);
        res.json({ success: true, message: 'Transaksi ditolak', data: transaction });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const payInstallment = async (req, res) => {
    try {
        const paymentProofUrl = req.file ? `/uploads/${req.file.filename}` : null;
        if (!paymentProofUrl) throw new Error("Bukti pembayaran harus diunggah");
        
        const transaction = await transactionService.payInstallment(req.params.id, req.user.id, paymentProofUrl);
        res.json({ success: true, message: 'Bukti cicilan diunggah', data: transaction });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const approveInstallment = async (req, res) => {
    try {
        const transaction = await transactionService.approveInstallment(req.params.id, req.user.id);
        res.json({ success: true, message: 'Pembayaran cicilan di-ACC', data: transaction });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

module.exports = { 
    rentItem, 
    getRenterTransactions, 
    getOwnerTransactions, 
    returnItem,
    approveTransaction,
    rejectTransaction,
    payInstallment,
    approveInstallment
};