const express = require('express');
const router = express.Router();
const { addItem, getItems, updateItem, deleteItem } = require('../controllers/itemController');
const { verifyToken, isOwner } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.get('/', getItems);
router.post('/', verifyToken, isOwner, upload.single('image'), addItem); 
router.put('/:id', verifyToken, isOwner, upload.single('image'), updateItem);
router.delete('/:id', verifyToken, isOwner, deleteItem);

module.exports = router;    