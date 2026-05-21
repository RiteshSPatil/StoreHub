const {
  inspectName,
  inspectEmail,
  inspectPassword,
  inspectAddress,
  runInspections,
} = require('../helpers/fieldChecker');

// Middleware to validate request bodies before processing

function sanitizeRegistration(req, res, next) {
  const { full_name, email_address, password, street_address } = req.body;

  const result = runInspections([
    { check: inspectName, value: full_name },
    { check: inspectEmail, value: email_address },
    { check: inspectPassword, value: password },
    { check: inspectAddress, value: street_address },
  ]);

  if (!result.passed) {
    return res.status(400).json({ success: false, issues: result.issues });
  }

  next();
}

function sanitizeLogin(req, res, next) {
  const { email_address, password } = req.body;

  if (!email_address || !password) {
    return res.status(400).json({
      success: false,
      issues: ['Email and password are both required.'],
    });
  }

  next();
}

function sanitizeUserCreation(req, res, next) {
  const { full_name, email_address, password, street_address, account_role } = req.body;

  const result = runInspections([
    { check: inspectName, value: full_name },
    { check: inspectEmail, value: email_address },
    { check: inspectPassword, value: password },
    { check: inspectAddress, value: street_address },
  ]);

  const validRoles = ['ADMIN', 'USER', 'OWNER'];
  if (!account_role || !validRoles.includes(account_role)) {
    result.passed = false;
    result.issues.push(`Role must be one of: ${validRoles.join(', ')}.`);
  }

  if (!result.passed) {
    return res.status(400).json({ success: false, issues: result.issues });
  }

  next();
}

function sanitizeStoreCreation(req, res, next) {
  const { store_name, email_contact, street_address } = req.body;

  const result = runInspections([
    { check: inspectName, value: store_name },
    { check: inspectEmail, value: email_contact },
    { check: inspectAddress, value: street_address },
  ]);

  if (!result.passed) {
    return res.status(400).json({ success: false, issues: result.issues });
  }

  next();
}

function sanitizePasswordUpdate(req, res, next) {
  const { current_password, new_password } = req.body;

  if (!current_password) {
    return res.status(400).json({
      success: false,
      issues: ['Current password is required.'],
    });
  }

  const result = runInspections([
    { check: inspectPassword, value: new_password },
  ]);

  if (!result.passed) {
    return res.status(400).json({ success: false, issues: result.issues });
  }

  next();
}

module.exports = {
  sanitizeRegistration,
  sanitizeLogin,
  sanitizeUserCreation,
  sanitizeStoreCreation,
  sanitizePasswordUpdate,
};
