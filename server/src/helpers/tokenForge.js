const jwt = require('jsonwebtoken');
require('dotenv').config();

const SIGNING_KEY = process.env.TOKEN_SECRET;
const VALIDITY_PERIOD = process.env.TOKEN_LIFESPAN || '24h';

// Generate new JWT token
function mintToken(userRecord) {
  const claims = {
    uid: userRecord.id,
    email: userRecord.email_address,
    role: userRecord.account_role,
  };
  return jwt.sign(claims, SIGNING_KEY, { expiresIn: VALIDITY_PERIOD });
}

// Verify JWT token
const crackToken = token => jwt.verify(token, SIGNING_KEY);

module.exports = { mintToken, crackToken };
