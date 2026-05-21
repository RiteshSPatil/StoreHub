// validation rules for forms

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function checkName(value) {
  if (!value || !value.trim()) {
    return { ok: false, note: 'Name is required.' };
  }
  const len = value.trim().length;
  if (len < 20) {
    return { ok: false, note: `Name needs at least 20 characters (currently ${len}).` };
  }
  if (len > 60) {
    return { ok: false, note: 'Name cannot exceed 60 characters.' };
  }
  return { ok: true, note: '' };
}

export function checkEmail(value) {
  if (!value || !value.trim()) {
    return { ok: false, note: 'Email is required.' };
  }
  if (!EMAIL_PATTERN.test(value.trim())) {
    return { ok: false, note: 'Enter a valid email address.' };
  }
  return { ok: true, note: '' };
}

export function checkPassword(value) {
  if (!value) {
    return { ok: false, note: 'Password is required.' };
  }
  if (value.length < 8 || value.length > 16) {
    return { ok: false, note: 'Password must be 8-16 characters long.' };
  }
  if (!/[A-Z]/.test(value)) {
    return { ok: false, note: 'Include at least one uppercase letter.' };
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)) {
    return { ok: false, note: 'Include at least one special character.' };
  }
  return { ok: true, note: '' };
}

export function checkAddress(value) {
  if (!value || !value.trim()) {
    return { ok: false, note: 'Address is required.' };
  }
  if (value.trim().length > 400) {
    return { ok: false, note: 'Address cannot exceed 400 characters.' };
  }
  return { ok: true, note: '' };
}

// helper to run validation checks
export function runAllChecks(checks) {
  const notes = [];
  for (const { rule, value } of checks) {
    const result = rule(value);
    if (!result.ok) {
      notes.push(result.note);
    }
  }
  return { allClear: notes.length === 0, notes };
}
