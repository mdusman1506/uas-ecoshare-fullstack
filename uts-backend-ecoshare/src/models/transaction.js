const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Transaction = sequelize.define('Transaction', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    end_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    total_price: {
        type: DataTypes.FLOAT,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('pending', 'active', 'returned', 'overdue', 'rejected'),
        defaultValue: 'pending'
    },
    payment_type: {
        type: DataTypes.ENUM('full', 'installment'),
        allowNull: false,
        defaultValue: 'full'
    },
    payment_status: {
        type: DataTypes.ENUM('pending', 'partial', 'paid', 'pending_verification'),
        defaultValue: 'pending'
    },
    paid_amount: {
        type: DataTypes.FLOAT,
        defaultValue: 0
    },
    payment_proof_url: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    tableName: 'transactions',
    timestamps: true
});

module.exports = Transaction;