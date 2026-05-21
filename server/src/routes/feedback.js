const express = require('express');
const router = express.Router();
const authGuard = require('../middleware/authGuard');
const roleGate = require('../middleware/roleGate');
const {
  submitOrUpdateRating,
  getStoreRatingsForOwner,
  getOwnerDashboard,
} = require('../controllers/feedbackController');

// Submit or update a rating - USER only
router.post('/', authGuard, roleGate('USER'), submitOrUpdateRating);

// Owner dashboard - OWNER only
router.get('/my-store', authGuard, roleGate('OWNER'), getOwnerDashboard);

// Get ratings for a specific store - OWNER only
router.get('/store/:storeId', authGuard, roleGate('OWNER'), getStoreRatingsForOwner);

module.exports = router;
