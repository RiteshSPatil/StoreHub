const { DataTypes } = require('sequelize');
const { sequelizeBridge } = require('../config/dbBridge');

// RatingRecord represents user store reviews
const RatingRecord = sequelizeBridge.define(
  'RatingRecord',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'user_accounts',
        key: 'id',
      },
    },
    store_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'store_entities',
        key: 'id',
      },
    },
    score: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: { args: [1], msg: 'Score must be at least 1.' },
        max: { args: [5], msg: 'Score cannot exceed 5.' },
      },
    },
  },
  {
    tableName: 'rating_records',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'store_id'],
        name: 'one_rating_per_user_per_store',
      },
    ],
  }
);

module.exports = RatingRecord;
