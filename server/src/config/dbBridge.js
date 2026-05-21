const { Sequelize } = require('sequelize');
require('dotenv').config();

// Sequelize connection configuration
const sequelizeBridge = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USERNAME,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10),
    dialect: process.env.DB_DIALECT || 'postgres',
    logging: false,
    pool: {
      max: 8,
      min: 1,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      underscored: true,
      timestamps: true,
    },
  }
);

// Check database connection
async function verifyConnection() {
  try {
    await sequelizeBridge.authenticate();
    console.log('[DB Bridge] Connection established successfully.');
  } catch (connectionError) {
    console.error('[DB Bridge] Unable to connect:', connectionError.message);
    process.exit(1);
  }
}

module.exports = { sequelizeBridge, verifyConnection };
