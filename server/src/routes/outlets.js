const express = require('express');
const router = express.Router();
const authGuard = require('../middleware/authGuard');
const roleGate = require('../middleware/roleGate');
const { sanitizeStoreCreation } = require('../middleware/inputSanitizer');
const {
  listAllOutlets,
  createOutlet,
  getOutletDetails,
} = require('../controllers/outletController');

// Listing outlets - accessible by ADMIN and USER
router.get('/', authGuard, listAllOutlets);

// Creating outlet - ADMIN only
router.post('/', authGuard, roleGate('ADMIN'), sanitizeStoreCreation, createOutlet);

// Outlet details - any authenticated user
router.get('/:outletId', authGuard, getOutletDetails);

module.exports = router;
