import mongoose from 'mongoose';

const customDesignSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    guestId: {
      type: String,
      trim: true,
      default: null,
    },
    originalFilename: {
      type: String,
      required: true,
      trim: true,
    },
    storedFilename: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
      min: 1,
    },
    storageKey: {
      type: String,
      required: true,
    },
    storageId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    storageProvider: {
      type: String,
      enum: ['local-private', 'vercel-tmp-ephemeral', 'r2', 's3', 'gridfs'],
      default: 'local-private',
    },
    uploadTicketId: {
      type: String,
      default: null,
    },
    sha256: {
      type: String,
      required: true,
    },
    associatedProduct: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
    },
    placement: {
      type: String,
      trim: true,
      default: 'Front Center',
    },
    printMethod: {
      type: String,
      trim: true,
      default: 'DTF High-Def',
    },
    transform: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
      scale: { type: Number, default: 1 },
      rotation: { type: Number, default: 0 },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['uploaded', 'attached_to_cart', 'ordered', 'approved', 'rejected', 'archived'],
      default: 'uploaded',
    },
  },
  { timestamps: true }
);

customDesignSchema.index({ user: 1, createdAt: -1 });
customDesignSchema.index({ guestId: 1, createdAt: -1 });
customDesignSchema.index({ order: 1 });

const CustomDesign = mongoose.model('CustomDesign', customDesignSchema);
export default CustomDesign;
