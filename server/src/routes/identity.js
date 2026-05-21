const express = require('express');
const router = express.Router();
const authGuard = require('../middleware/authGuard');
const { sanitizeRegistration, sanitizeLogin, sanitizePasswordUpdate } = require('../middleware/inputSanitizer');
const {
  registerNewUser,
  authenticateUser,
  updateCredential,
  fetchMyProfile,
} = require('../controllers/identityController');

// Public routes
router.post('/register', sanitizeRegistration, registerNewUser);
router.post('/authenticate', sanitizeLogin, authenticateUser);

// Protected routes
router.put('/credential', authGuard, sanitizePasswordUpdate, updateCredential);
router.get('/me', authGuard, fetchMyProfile);

module.exports = router;
