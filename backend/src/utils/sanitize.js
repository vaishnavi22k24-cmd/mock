// Lightweight input sanitization helpers. React also escapes rendered text on web.
const cleanText = (value, maxLen = 5000) => {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\u0000/g, '')
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .trim()
    .slice(0, maxLen);
};

const cleanUrl = (value) => {
  if (typeof value !== 'string') return '';
  const v = value.trim().slice(0, 500);
  if (!v) return '';
  if (/^(javascript|data|vbscript):/i.test(v)) return '';
  if (/^(https?:\/\/|mailto:|tel:)/i.test(v)) return v;
  // Allow bare domains like github.com/user -> https://github.com/user
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(v)) return `https://${v}`;
  return '';
};

const isStrongPassword = (password) => {
  if (typeof password !== 'string') return false;
  if (password.length < 8 || password.length > 128) return false;
  return /[A-Za-z]/.test(password) && /\d/.test(password);
};

module.exports = { cleanText, cleanUrl, isStrongPassword };
