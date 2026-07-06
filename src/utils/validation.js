import { z } from "zod";

export const emailSchema = z
  .string()
  .email("Invalid email address")
  .min(1, "Email is required");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

export const nameSchema = z
  .string()
  .min(2, "Name must be at least 2 characters")
  .max(100, "Name must not exceed 100 characters");

export const phoneSchema = z
  .string()
  .regex(/^[0-9]{10}$/, "Phone number must be 10 digits");

export const priceSchema = z
  .number()
  .positive("Price must be positive")
  .min(0, "Price cannot be negative");

export const urlSchema = z.string().url("Invalid URL");

export const validateEmail = (email) => {
  try {
    emailSchema.parse(email);
    return true;
  } catch (error) {
    return false;
  }
};

export const validatePassword = (password) => {
  try {
    passwordSchema.parse(password);
    return true;
  } catch (error) {
    return false;
  }
};

export const validateRequired = (value) => {
  return value !== null && value !== undefined && value !== "";
};

export const validateForm = (schema, data) => {
  try {
    schema.parse(data);
    return { success: true, errors: null };
  } catch (error) {
    if (error.errors) {
      const errors = {};
      error.errors.forEach((err) => {
        errors[err.path[0]] = err.message;
      });
      return { success: false, errors };
    }
    return { success: false, errors: { general: error.message } };
  }
};

const validationUtils = {
  emailSchema,
  passwordSchema,
  nameSchema,
  phoneSchema,
  priceSchema,
  urlSchema,
  validateEmail,
  validatePassword,
  validateRequired,
  validateForm,
};

export default validationUtils;
