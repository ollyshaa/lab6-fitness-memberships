import { ValidatorFn } from '@angular/forms';

export const trimmedTextRange = (min: number, max: number): ValidatorFn => control => {
  const value = String(control.value ?? '').trim();
  return value.length >= min && value.length <= max
    ? null
    : { trimmedRange: { min, max } };
};

export const integerInRange = (min: number, max: number): ValidatorFn => control => {
  const raw = control.value;
  if (raw === null || raw === undefined || raw === '') {
    return { required: true };
  }
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isInteger(num)) {
    return { integer: true };
  }
  if (num < min || num > max) {
    return { range: { min, max } };
  }
  return null;
};

export const priceInRange = (min: number, max: number): ValidatorFn => control => {
  const raw = control.value;
  if (raw === null || raw === undefined || raw === '') {
    return { required: true };
  }
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(num) || num < min || num > max) {
    return { priceRange: { min, max } };
  }
  const cents = Math.round(num * 100);
  if (Math.abs(cents - num * 100) > 1e-6) {
    return { maxDecimals: true };
  }
  return null;
};
