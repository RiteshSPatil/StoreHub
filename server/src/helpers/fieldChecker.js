// Validation rules for checking registration fields

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_SHAPE = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;

function inspectName(value) {
  if (!value || typeof value !== 'string') {
    return { valid: false, issue: 'Name is required.' };
  }
  const trimmed = value.trim();
  if (trimmed.length < 20) {
    return { valid: false, issue: 'Name must be at least 20 characters long.' };
  }
  if (trimmed.length > 60) {
    return { valid: false, issue: 'Name cannot exceed 60 characters.' };
  }
  return { valid: true, issue: '' };
}

function inspectEmail(value) {
  if (!value || typeof value !== 'string') {
    return { valid: false, issue: 'Email is required.' };
  }
  if (!EMAIL_SHAPE.test(value.trim())) {
    return { valid: false, issue: 'Please provide a valid email address.' };
  }
  return { valid: true, issue: '' };
}

function inspectPassword(value) {
  if (!value || typeof value !== 'string') {
    return { valid: false, issue: 'Password is required.' };
  }
  if (value.length < 8 || value.length > 16) {
    return { valid: false, issue: 'Password must be between 8 and 16 characters.' };
  }
  if (!/[A-Z]/.test(value)) {
    return { valid: false, issue: 'Password must contain at least one uppercase letter.' };
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)) {
    return { valid: false, issue: 'Password must contain at least one special character.' };
  }
  return { valid: true, issue: '' };
}

function inspectAddress(value) {
  if (!value || typeof value !== 'string') {
    return { valid: false, issue: 'Address is required.' };
  }
  if (value.trim().length > 400) {
    return { valid: false, issue: 'Address cannot exceed 400 characters.' };
  }
  return { valid: true, issue: '' };
}

function inspectScore(value) {
  const numericScore = parseInt(value, 10);
  if (isNaN(numericScore) || numericScore < 1 || numericScore > 5) {
    return { valid: false, issue: 'Rating must be an integer between 1 and 5.' };
  }
  return { valid: true, issue: '' };
}

// Run checks on fields
function runInspections(inspections) {
  const issues = [];
  for (const { check, value } of inspections) {
    const result = check(value);
    if (!result.valid) {
      issues.push(result.issue);
    }
  }
  return { passed: issues.length === 0, issues };
}

module.exports = {
  inspectName,
  inspectEmail,
  inspectPassword,
  inspectAddress,
  inspectScore,
  runInspections,
};
