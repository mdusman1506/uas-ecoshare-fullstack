const sequelize = require('../config/database'); // <-- Tambahkan baris ini
const User = require('./User');
const Item = require('./Item');
const Transaction = require('./Transaction');

// 1. Relasi User (Owner) ke Item
User.hasMany(Item, { foreignKey: 'owner_id', as: 'items' });
Item.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

// 2. Relasi User (Renter) ke Transaction
User.hasMany(Transaction, { foreignKey: 'renter_id', as: 'transactions' });
Transaction.belongsTo(User, { foreignKey: 'renter_id', as: 'renter' });

// 3. Relasi Item ke Transaction
Item.hasMany(Transaction, { foreignKey: 'item_id', as: 'transactions' });
Transaction.belongsTo(Item, { foreignKey: 'item_id', as: 'item' });

// <-- Tambahkan tulisan sequelize di dalam kurung kurawal ini:
module.exports = { User, Item, Transaction, sequelize };