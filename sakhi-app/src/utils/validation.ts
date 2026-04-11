/**
 * Input validation utilities for Sakhi app
 * Fix #14: Centralized validation rules
 */

/** Validates Indian mobile numbers (10 digits, optionally prefixed with +91 or 0) */
export const validatePhone = (phone: string): { valid: boolean; error?: string } => {
  const cleaned = phone.replace(/[\s\-()]/g, '');
  const pattern = /^(\+91|91|0)?[6-9]\d{9}$/;
  if (!cleaned) return { valid: false, error: 'Phone number is required' };
  if (!pattern.test(cleaned)) return { valid: false, error: 'Enter a valid 10-digit Indian mobile number' };
  return { valid: true };
};

/** Validates a 4- or 6-digit numeric PIN */
export const validatePin = (pin: string): { valid: boolean; error?: string } => {
  if (!pin) return { valid: false, error: 'PIN is required' };
  if (!/^\d+$/.test(pin)) return { valid: false, error: 'PIN must contain only numbers' };
  if (pin.length < 4 || pin.length > 6) return { valid: false, error: 'PIN must be 4–6 digits' };
  return { valid: true };
};

/** Validates email address */
export const validateEmail = (email: string): { valid: boolean; error?: string } => {
  if (!email) return { valid: false, error: 'Email is required' };
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(email)) return { valid: false, error: 'Enter a valid email address' };
  return { valid: true };
};

/** Validates a required text field */
export const validateRequired = (value: string, fieldName: string): { valid: boolean; error?: string } => {
  if (!value || !value.trim()) return { valid: false, error: `${fieldName} is required` };
  return { valid: true };
};
