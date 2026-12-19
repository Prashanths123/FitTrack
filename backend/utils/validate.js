const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isBlank = (v) => v === undefined || v === null || String(v).trim() === "";

// Optional number within a range. Returns an error string or null.
function checkNumber(value, field, min, max, { required = false, integer = false } = {}) {
  if (isBlank(value)) return required ? `${field} is required` : null;
  const n = Number(value);
  if (!Number.isFinite(n)) return `${field} must be a number`;
  if (integer && !Number.isInteger(n)) return `${field} must be a whole number`;
  if (n < min || n > max) return `${field} must be between ${min} and ${max}`;
  return null;
}

function validateSignup(body = {}) {
  const errors = [];
  const { name, email, password, height, weight, goal } = body;
  if (isBlank(name)) errors.push("Name is required");
  else if (String(name).trim().length > 60) errors.push("Name must be at most 60 characters");
  if (isBlank(email)) errors.push("Email is required");
  else if (!EMAIL_RE.test(String(email).trim())) errors.push("Email is invalid");
  if (isBlank(password)) errors.push("Password is required");
  else if (String(password).length < 6) errors.push("Password must be at least 6 characters");
  for (const e of [
    checkNumber(height, "Height", 50, 300),
    checkNumber(weight, "Weight", 20, 500),
  ]) if (e) errors.push(e);
  if (!isBlank(goal) && String(goal).length > 100) errors.push("Goal must be at most 100 characters");
  return errors;
}

function validateLogin(body = {}) {
  const errors = [];
  if (isBlank(body.email)) errors.push("Email is required");
  if (isBlank(body.password)) errors.push("Password is required");
  return errors;
}

// partial=true for PATCH-style updates: only validate fields that are present.
function validateWorkout(body = {}, { partial = false } = {}) {
  const errors = [];
  const has = (k) => body[k] !== undefined;
  if (!partial || has("exercise")) {
    if (isBlank(body.exercise)) errors.push("Exercise is required");
    else if (String(body.exercise).trim().length > 60) errors.push("Exercise must be at most 60 characters");
  }
  const rules = [
    ["sets", "Sets", 1, 100],
    ["reps", "Reps", 1, 1000],
    ["duration", "Duration", 1, 600],
  ];
  for (const [key, label, min, max] of rules) {
    if (!partial || has(key)) {
      const e = checkNumber(body[key], label, min, max, { required: true, integer: true });
      if (e) errors.push(e);
    }
  }
  if (has("date") && !isBlank(body.date) && Number.isNaN(new Date(body.date).getTime())) {
    errors.push("Date is invalid");
  }
  return errors;
}

module.exports = { validateSignup, validateLogin, validateWorkout, isBlank };
