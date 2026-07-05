const itemService = require('../services/itemService');

const addItem = async (req, res) => {
    try {
        const itemData = { ...req.body };
        if (req.file) {
            itemData.image_url = `/uploads/${req.file.filename}`;
        }
        const item = await itemService.createItem(itemData, req.user.id);
        res.status(201).json({ success: true, data: item });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getItems = async (req, res) => {
    try {
        const filters = {
            search: req.query.search,
            category: req.query.category
        };
        const items = await itemService.getAllItems(filters);
        res.json({ success: true, data: items });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const updateItem = async (req, res) => {
    try {
        const itemData = { ...req.body };
        if (req.file) {
            itemData.image_url = `/uploads/${req.file.filename}`;
        }
        const item = await itemService.updateItem(req.params.id, req.user.id, itemData);
        res.json({ success: true, message: 'Barang berhasil diperbarui', data: item });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

const deleteItem = async (req, res) => {
    try {
        await itemService.deleteItem(req.params.id, req.user.id);
        res.json({ success: true, message: 'Barang berhasil dihapus' });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

module.exports = { addItem, getItems, updateItem, deleteItem };