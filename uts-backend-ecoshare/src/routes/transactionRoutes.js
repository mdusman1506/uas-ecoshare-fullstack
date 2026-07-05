const express = require('express');
const router = express.Router();
const { 
    rentItem, 
    getRenterTransactions, 
    getOwnerTransactions, 
    returnItem,
    approveTransaction,
    rejectTransaction,
    payInstallment,
    approveInstallment
} = require('../controllers/transactionController');
const { verifyToken, isRenter, isOwner } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.post('/', verifyToken, isRenter, upload.single('payment_proof'), rentItem);
router.get('/renter', verifyToken, isRenter, getRenterTransactions);
router.get('/owner', verifyToken, isOwner, getOwnerTransactions);
router.put('/:id/return', verifyToken, isRenter, returnItem);

// ACC Routes
router.put('/:id/approve', verifyToken, isOwner, approveTransaction);
router.put('/:id/reject', verifyToken, isOwner, rejectTransaction);
router.put('/:id/pay-installment', verifyToken, isRenter, upload.single('payment_proof'), payInstallment);
router.put('/:id/approve-installment', verifyToken, isOwner, approveInstallment);

module.exports = router;