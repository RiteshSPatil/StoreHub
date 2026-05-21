const { DataTypes } = require('sequelize');
const { sequelizeBridge } = require('../config/dbBridge');

// StoreEntity represent stores in the database
const StoreEntity = sequelizeBridge.define(
  'StoreEntity',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    store_name: {
      type: DataTypes.STRING(60),
      allowNull: false,
      validate: {
        len: {
          args: [20, 60],
          msg: 'Store name must be between 20 and 60 characters.',
        },
      },
    },
    email_contact: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        isEmail: {
          msg: 'Please provide a valid store email.',
        },
      },
    },
    street_address: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        len: {
          args: [1, 400],
          msg: 'Store address cannot exceed 400 characters.',
        },
      },
    },
    owner_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'user_accounts',
        key: 'id',
      },
    },
  },
  {
    tableName: 'store_entities',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = StoreEntity;
