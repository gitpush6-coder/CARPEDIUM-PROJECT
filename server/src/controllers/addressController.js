import Address from '../models/Address.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError, assertValidObjectId } from '../utils/apiError.js';

export const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort({
    isDefault: -1,
    createdAt: -1,
  });
  res.status(200).json({ success: true, data: { items: addresses } });
});

export const createAddress = asyncHandler(async (req, res) => {
  const {
    fullName,
    phone,
    pinCode,
    houseNumber,
    street,
    landmark = '',
    city,
    state,
    country = 'India',
    isDefault = false,
  } = req.body || {};

  if (!fullName || !phone || !pinCode || !houseNumber || !street || !city || !state) {
    throw new AppError('All required address fields must be provided', 400);
  }

  if (isDefault) {
    await Address.updateMany({ user: req.user._id }, { $set: { isDefault: false } });
  }

  const address = await Address.create({
    user: req.user._id,
    fullName,
    phone,
    pinCode,
    houseNumber,
    street,
    landmark,
    city,
    state,
    country,
    isDefault: Boolean(isDefault),
  });

  res.status(201).json({
    success: true,
    message: 'Address saved',
    data: { address },
  });
});

export const updateAddress = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'address ID');
  const address = await Address.findOne({ _id: req.params.id, user: req.user._id });
  if (!address) {
    throw new AppError('Address not found', 404);
  }

  const allowed = [
    'fullName',
    'phone',
    'pinCode',
    'houseNumber',
    'street',
    'landmark',
    'city',
    'state',
    'country',
    'isDefault',
  ];

  if (req.body?.isDefault) {
    await Address.updateMany({ user: req.user._id }, { $set: { isDefault: false } });
  }

  for (const field of allowed) {
    if (req.body?.[field] !== undefined) {
      address[field] = req.body[field];
    }
  }

  await address.save();
  res.status(200).json({ success: true, message: 'Address updated', data: { address } });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'address ID');
  const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!address) {
    throw new AppError('Address not found', 404);
  }
  res.status(200).json({ success: true, message: 'Address deleted' });
});
