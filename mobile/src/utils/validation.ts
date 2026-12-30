export const isValidEmail = (email: string): boolean => /^\S+@\S+\.\S+$/.test(email.trim());

export const isStrongPassword = (password: string): boolean =>
  password.length >= 8 && password.length <= 128 && /[A-Za-z]/.test(password) && /\d/.test(password);

export const isValidHexColor = (color: string): boolean => /^#[0-9A-Fa-f]{6}$/.test(color.trim());

export const isValidUrl = (url: string): boolean => {
  const v = url.trim();
  if (!v) return true; // optional fields may be blank
  return /^(https?:\/\/|mailto:|tel:)[^\s]+$/i.test(v) || /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/\S*)?$/.test(v);
};
