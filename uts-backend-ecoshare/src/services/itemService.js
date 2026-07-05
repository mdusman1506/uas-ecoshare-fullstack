const { Item } = require('../models');
const { Op } = require('sequelize');

const createItem = async (data, ownerId) => {
    return await Item.create({ ...data, owner_id: ownerId });
};

const getAllItems = async (filters = {}) => {
    const where = {};
    if (filters.search) {
        where.name = { [Op.like]: `%${filters.search}%` };
    }
    if (filters.category && filters.category !== 'Semua') {
        where.category = filters.category;
    }
    return await Item.findAll({ where, include: ['owner'] });
};

const updateItem = async (id, ownerId, data) => {
    const item = await Item.findOne({ where: { id, owner_id: ownerId } });
    if (!item) throw new Error('Barang tidak ditemukan atau akses ditolak');
    return await item.update(data);
};

const deleteItem = async (id, ownerId) => {
    const item = await Item.findOne({ where: { id, owner_id: ownerId } });
    if (!item) throw new Error('Barang tidak ditemukan atau akses ditolak');
    try {
        return await item.destroy();
    } catch (err) {
        throw new Error('Gagal menghapus barang, pastikan tidak ada transaksi aktif yang terkait.');
    }
};

module.exports = { createItem, getAllItems, updateItem, deleteItem };