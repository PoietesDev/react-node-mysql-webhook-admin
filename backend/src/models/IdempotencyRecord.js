const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const IdempotencyRecord = sequelize.define(
    'IdempotencyRecord',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      idempotencyKey: {
        type: DataTypes.STRING(128),
        allowNull: false,
        unique: true
      },
      requestHash: {
        type: DataTypes.STRING(64),
        allowNull: false
      },
      statusCode: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      responseBody: {
        type: DataTypes.TEXT('long'),
        allowNull: false
      }
    },
    { tableName: 'idempotency_records' }
  );

  return IdempotencyRecord;
};