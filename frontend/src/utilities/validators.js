export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const isValidPhone = (phone) => /^\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/.test(phone);
