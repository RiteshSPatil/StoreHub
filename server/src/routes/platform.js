const express = require('express');
const router = express.Router();
const authGuard = require('../middleware/authGuard');
const roleGate = require('../middleware/roleGate');
const { sanitizeUserCreation } = require('../middleware/inputSanitizer');
const {
  getDashboardSnapshot,
  listAllPeople,
  getPersonDetails,
  createPerson,
} = require('../controllers/platformController');

// All routes require ADMIN role
router.use(authGuard, roleGate('ADMIN'));

router.get('/snapshot', getDashboardSnapshot);
router.get('/people', listAllPeople);
router.get('/people/:personId', getPersonDetails);
router.post('/people', sanitizeUserCreation, createPerson);

module.exports = router;
