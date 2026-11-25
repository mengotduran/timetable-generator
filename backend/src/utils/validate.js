const HttpError = require('./HttpError');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const parseId = (value, label = 'id') => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, `Invalid ${label}`);
  return id;
};

const requiredText = (value, label) => {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) throw new HttpError(400, `${label} is required`);
  return text;
};

const optionalText = (value) => (typeof value === 'string' && value.trim() ? value.trim() : null);

const optionalEmail = (value) => {
  const email = optionalText(value)?.toLowerCase() ?? null;
  if (email && !EMAIL_PATTERN.test(email)) throw new HttpError(400, 'Please provide a valid email');
  return email;
};

module.exports = { parseId, requiredText, optionalText, optionalEmail };
