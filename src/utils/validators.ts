export const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

export const isValidSriLankanPhone = (phone: string): boolean => {
  return /^07\d{8}$/.test(phone.replace(/\s+/g, ''));
};

export const isStrongPassword = (password: string): boolean => {
  return password.length >= 6;
};

export const validateImageFile = (file: File, maxSizeMB = 5): string | null => {
  if (!file.type.startsWith('image/')) {
    return 'Please select a valid image file (JPG, PNG, or WebP).';
  }
  if (file.size > maxSizeMB * 1024 * 1024) {
    return `Image size must be under ${maxSizeMB} MB.`;
  }
  return null;
};