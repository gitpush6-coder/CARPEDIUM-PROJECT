import ContactEnquiry from '../models/ContactEnquiry.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/apiError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const submitEnquiry = asyncHandler(async (req, res) => {
  const { name, email, phone = '', subject, message } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    throw new AppError('Valid name is required', 400);
  }
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    throw new AppError('Valid email is required', 400);
  }
  if (!subject || typeof subject !== 'string' || subject.trim().length < 2) {
    throw new AppError('Subject is required', 400);
  }
  if (!message || typeof message !== 'string' || message.trim().length < 5) {
    throw new AppError('Message must be at least 5 characters', 400);
  }

  const enquiry = await ContactEnquiry.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: String(phone || '').trim(),
    subject: subject.trim(),
    message: message.trim(),
  });

  res.status(201).json({
    success: true,
    message: 'Enquiry recorded successfully',
    data: { id: enquiry._id },
  });
});
