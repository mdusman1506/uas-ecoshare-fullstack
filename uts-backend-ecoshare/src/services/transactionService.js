const { Transaction, Item, User, sequelize } = require('../models');
const { Op } = require('sequelize');

const checkAndUpdateOverdue = async (transactions) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to start of day
    let updated = false;

    for (let trx of transactions) {
        if (trx.status === 'active') {
            const endDate = new Date(trx.end_date);
            endDate.setHours(0, 0, 0, 0);
            if (today > endDate) {
                await trx.update({ status: 'overdue' });
                updated = true;
            }
        }
    }
    return updated;
};

const createRental = async (renterId, itemId, startDate, endDate, paymentType = 'full', paymentProofUrl = null) => {
    // Memulai database transaction (Reliabilitas agar data tidak korup) [cite: 38]
    const t = await sequelize.transaction();

    try {
        // 1. Cek ketersediaan barang (sisakan 1 untuk display)
        const item = await Item.findByPk(itemId);
        if (!item || item.stock <= 1) {
            throw new Error('Barang tidak tersedia (hanya tersisa unit display) atau stok habis');
        }

        // 2. Hitung durasi dan total harga
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = Math.abs(end - start);
        const diffDays = (Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 0) + 1; // Include start day
        const totalPrice = diffDays * item.price_per_day;

        // Tentukan jumlah bayar dan status awal
        let paidAmount = 0;
        let paymentStatus = 'pending';
        if (paymentProofUrl) {
            paymentStatus = 'pending_verification';
            if (paymentType === 'full') {
                paidAmount = totalPrice;
            } else if (paymentType === 'installment') {
                paidAmount = item.price_per_day; // DP 1 hari
            }
        }

        // 3. Buat catatan transaksi (Status: Menunggu ACC)
        const transaction = await Transaction.create({
            renter_id: renterId,
            item_id: itemId,
            start_date: startDate,
            end_date: endDate,
            total_price: totalPrice,
            status: 'pending',
            payment_type: paymentType,
            payment_status: paymentStatus,
            paid_amount: paidAmount,
            payment_proof_url: paymentProofUrl
        }, { transaction: t });

        // 4. Kurangi stok barang secara otomatis 
        await item.update({ stock: item.stock - 1 }, { transaction: t });

        // Jika semua oke, simpan permanen
        await t.commit();
        return transaction;

    } catch (error) {
        // Jika ada satu saja yang gagal, batalkan semua perubahan (Rollback) [cite: 38]
        await t.rollback();
        throw error;
    }
};

const getRenterTransactions = async (renterId) => {
    const transactions = await Transaction.findAll({ 
        where: { renter_id: renterId },
        include: [{ 
            model: Item, 
            as: 'item',
            include: ['owner']
        }] 
    });
    const updated = await checkAndUpdateOverdue(transactions);
    
    // If we updated something, fetch again to get fresh data
    if (updated) {
        return await Transaction.findAll({ 
            where: { renter_id: renterId },
            include: [{ 
                model: Item, 
                as: 'item',
                include: ['owner']
            }] 
        });
    }
    return transactions;
};

const getOwnerTransactions = async (ownerId) => {
    const transactions = await Transaction.findAll({ 
        include: [
            { 
                model: Item, 
                as: 'item',
                where: { owner_id: ownerId } 
            },
            {
                model: User,
                as: 'renter',
                attributes: ['name', 'phone'] // Load renter data for owner dashboard
            }
        ] 
    });
    
    const updated = await checkAndUpdateOverdue(transactions);
    
    if (updated) {
        return await Transaction.findAll({ 
            include: [
                { model: Item, as: 'item', where: { owner_id: ownerId } },
                { model: User, as: 'renter', attributes: ['name', 'phone'] }
            ] 
        });
    }
    return transactions;
};

const returnItem = async (transactionId, renterId) => {
    const t = await sequelize.transaction();
    try {
        const transaction = await Transaction.findOne({
            where: { id: transactionId, renter_id: renterId }
        });
        if (!transaction) throw new Error("Transaksi tidak ditemukan atau akses ditolak");
        if (transaction.status === 'returned') throw new Error("Barang sudah dikembalikan");
        
        await transaction.update({ 
            status: 'returned',
            payment_status: 'paid', // Lunas saat dikembalikan
            paid_amount: transaction.total_price 
        }, { transaction: t });
        
        const item = await Item.findByPk(transaction.item_id);
        await item.update({ stock: item.stock + 1 }, { transaction: t });
        
        await t.commit();
        return transaction;
    } catch (error) {
        await t.rollback();
        throw error;
    }
};

const approveTransaction = async (transactionId, ownerId) => {
    const t = await sequelize.transaction();
    try {
        const transaction = await Transaction.findByPk(transactionId, {
            include: [{ model: Item, as: 'item' }]
        });
        if (!transaction || transaction.item.owner_id !== ownerId) throw new Error("Akses ditolak");
        if (transaction.status !== 'pending') throw new Error("Transaksi bukan berstatus pending");

        const newPaymentStatus = transaction.payment_type === 'full' ? 'paid' : 'partial';
        
        await transaction.update({ 
            status: 'active',
            payment_status: newPaymentStatus
        }, { transaction: t });
        
        await t.commit();
        return transaction;
    } catch (error) {
        await t.rollback();
        throw error;
    }
};

const rejectTransaction = async (transactionId, ownerId) => {
    const t = await sequelize.transaction();
    try {
        const transaction = await Transaction.findByPk(transactionId, {
            include: [{ model: Item, as: 'item' }]
        });
        if (!transaction || transaction.item.owner_id !== ownerId) throw new Error("Akses ditolak");
        if (transaction.status !== 'pending') throw new Error("Transaksi bukan berstatus pending");

        await transaction.update({ status: 'rejected' }, { transaction: t });
        
        // Kembalikan stok
        await transaction.item.update({ stock: transaction.item.stock + 1 }, { transaction: t });
        
        await t.commit();
        return transaction;
    } catch (error) {
        await t.rollback();
        throw error;
    }
};

const payInstallment = async (transactionId, renterId, paymentProofUrl) => {
    const transaction = await Transaction.findOne({ where: { id: transactionId, renter_id: renterId } });
    if (!transaction) throw new Error("Transaksi tidak ditemukan");
    if (transaction.payment_type !== 'installment') throw new Error("Bukan transaksi cicilan");
    
    return await transaction.update({
        payment_proof_url: paymentProofUrl,
        payment_status: 'pending_verification'
    });
};

const approveInstallment = async (transactionId, ownerId) => {
    const t = await sequelize.transaction();
    try {
        const transaction = await Transaction.findByPk(transactionId, {
            include: [{ model: Item, as: 'item' }]
        });
        if (!transaction || transaction.item.owner_id !== ownerId) throw new Error("Akses ditolak");
        if (transaction.payment_status !== 'pending_verification') throw new Error("Tidak ada pembayaran tertunda");

        const addedAmount = transaction.item.price_per_day;
        const newPaidAmount = transaction.paid_amount + addedAmount;
        const newPaymentStatus = newPaidAmount >= transaction.total_price ? 'paid' : 'partial';

        await transaction.update({ 
            paid_amount: newPaidAmount,
            payment_status: newPaymentStatus
        }, { transaction: t });
        
        await t.commit();
        return transaction;
    } catch (error) {
        await t.rollback();
        throw error;
    }
};

module.exports = { 
    createRental, 
    getRenterTransactions, 
    getOwnerTransactions, 
    returnItem,
    approveTransaction,
    rejectTransaction,
    payInstallment,
    approveInstallment
};