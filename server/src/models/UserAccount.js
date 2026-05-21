const { DataTypes } = require('sequelize');
const { sequelizeBridge } = require('../config/dbBridge');

// UserAccount represents users, admins, and owners in database
const UserAccount = sequelizeBridge.define(
  'UserAccount',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    full_name: {
      type: DataTypes.STRING(60),
      allowNull: false,
      validate: {
        len: {
          args: [20, 60],
          msg: 'Name must be between 20 and 60 characters.',
        },
      },
    },
    email_address: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: {
        msg: 'This email address is already registered.',
      },
      validate: {
        isEmail: {
          msg: 'Please provide a valid email address.',
        },
      },
    },
    hashed_password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    street_address: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        len: {
          args: [1, 400],
          msg: 'Address cannot exceed 400 characters.',
        },
      },
    },
    account_role: {
      type: DataTypes.ENUM('ADMIN', 'USER', 'OWNER'),
      allowNull: false,
      defaultValue: 'USER',
    },
  },
  {
    tableName: 'user_accounts',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = UserAccount;
