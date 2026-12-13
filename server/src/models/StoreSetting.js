import mongoose from 'mongoose';

const storeSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'default',
    },
    storeName: {
      type: String,
      trim: true,
      default: 'CARPE DIEM',
    },
    tagline: {
      type: String,
      trim: true,
      default: 'Custom Printing & Luxury Streetwear Atelier',
    },
    supportEmail: {
      type: String,
      trim: true,
      default: 'studio@carpediem.example',
    },
    supportPhone: {
      type: String,
      trim: true,
      default: '+91 98000 00000',
    },
    currency: {
      type: String,
      default: 'INR',
    },
    freeShippingThreshold: {
      type: Number,
      min: 0,
      default: 2500,
    },
    defaultShippingFee: {
      type: Number,
      min: 0,
      default: 99,
    },
    taxRatePercent: {
      type: Number,
      min: 0,
      max: 100,
      default: 12,
    },
    customPrintNotice: {
      type: String,
      trim: true,
      default: 'Original customer PDFs preserved at print resolution.',
    },
    allowGuestCart: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const StoreSetting = mongoose.model('StoreSetting', storeSettingSchema);
export default StoreSetting;
