require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelizeBridge, verifyConnection } = require('./config/dbBridge');
const { wireAssociations } = require('./models');

const identityRoutes = require('./routes/identity');
const platformRoutes = require('./routes/platform');
const outletRoutes = require('./routes/outlets');
const feedbackRoutes = require('./routes/feedback');

const app = express();
const PORT = process.env.SERVER_PORT || 5000;

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

app.use('/api/identity', identityRoutes);
app.use('/api/platform', platformRoutes);
app.use('/api/outlets', outletRoutes);
app.use('/api/feedback', feedbackRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Server error.',
  });
});

async function launchServer() {
  try {
    await verifyConnection();
    wireAssociations();
    await sequelizeBridge.sync({ alter: true });
    await seedDefaultAdmin();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Launch failed:', err.message);
    process.exit(1);
  }
}

async function seedDefaultAdmin() {
  const bcrypt = require('bcryptjs');
  const { UserAccount } = require('./models');

  const adminExists = await UserAccount.findOne({
    where: { account_role: 'ADMIN' },
  });

  if (!adminExists) {
    const defaultPassword = await bcrypt.hash('Admin@123456', 12);
    await UserAccount.create({
      full_name: 'System Administrator Default',
      email_address: 'admin@storehub.com',
      hashed_password: defaultPassword,
      street_address: 'StoreHub HQ',
      account_role: 'ADMIN',
    });
    console.log('Default admin seeded.');
  }
}

launchServer();
