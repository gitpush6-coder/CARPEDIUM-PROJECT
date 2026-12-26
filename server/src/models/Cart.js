import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    size: {
      type: String,
      required: true,
      trim: true,
    },
    color: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 99,
    },
    design: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CustomDesign',
      default: null,
    },
    designReferences: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CustomDesign',
    }],
    customization: {
      placement: { type: String, trim: true, default: '' },
      printMethod: { type: String, trim: true, default: '' },
      originalFilename: { type: String, trim: true, default: '' },
      designIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CustomDesign' }],
      printableArea: {
        x: { type: Number },
        y: { type: Number },
        width: { type: Number },
        height: { type: Number },
      },
      notes: { type: String, trim: true, default: '' },
      transform: {
        x: { type: Number, default: 0 },
        y: { type: Number, default: 0 },
        scale: { type: Number, default: 1 },
        rotation: { type: Number, default: 0 },
      },
      elements: {
        type: [mongoose.Schema.Types.Mixed],
        default: [],
      },
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    guestCartId: {
      type: String,
      trim: true,
      default: null,
    },
    items: {
      type: [cartItemSchema],
      default: [],
    },
    couponCode: {
      type: String,
      uppercase: true,
      trim: true,
      default: null,
    },
  },
  { timestamps: true }
);

cartSchema.index({ user: 1 }, { sparse: true });
cartSchema.index({ guestCartId: 1 }, { sparse: true });

const Cart = mongoose.model('Cart', cartSchema);
export default Cart;
