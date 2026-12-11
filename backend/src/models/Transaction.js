const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Transaction = sequelize.define(
    'Transaction',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false
      },
      referenceCode: {
        type: DataTypes.STRING(80),
        allowNull: false,
        unique: true
      },
      amount: {
        type: DataTypes.DECIMAL(14, 2),
        allowNull: false
      },
      currency: {
        type: DataTypes.STRING(10),
        allowNull: false,
        defaultValue: 'IDR'
      },
      status: {
        type: DataTypes.ENUM('PENDING', 'PAID', 'FAILED'),
        allowNull: false,
        defaultValue: 'PENDING'
      },
      notes: {
        type: DataTypes.STRING(255),
        allowNull: true
      }
    },
    { tableName: 'transactions' }
  );

  Transaction.associate = (models) => {
    Transaction.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });
  };

  return Transaction;
};