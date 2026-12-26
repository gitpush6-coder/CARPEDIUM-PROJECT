import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productSnapshot: {
      name: { type: String, required: true },
      slug: { type: String, required: true },
      SKU: { type: String, required: true },
      image: { type: String, default: '' },
      gallery: { type: [String], default: [] },
      basePrice: { type: Number, required: true },
    },
    size: { type: String, required: true },
    color: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    designReference: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CustomDesign',
      default: null,
    },
    designReferences: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CustomDesign',
    }],
    customizationSnapshot: {
      placement: { type: String, default: '' },
      printMethod: { type: String, default: '' },
      originalFilename: { type: String, default: '' },
      designIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CustomDesign' }],
      printableArea: {
        x: { type: Number },
        y: { type: Number },
        width: { type: Number },
        height: { type: Number },
      },
      notes: { type: String, default: '' },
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
  },
  { _id: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
    },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      pinCode: { type: String, required: true },
      houseNumber: { type: String, required: true },
      street: { type: String, required: true },
      landmark: { type: String, default: '' },
      city: { type: String, required: true },
      state: { type: String, required: true },
      country: { type: String, default: 'India' },
    },
    couponCode: {
      type: String,
      default: null,
    },
    subtotal: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    shippingAmount: { type: Number, default: 0, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['razorpay', 'cod'],
      default: 'razorpay',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    orderStatus: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'processing',
        'artwork_review',
        'printing',
        'quality_check',
        'shipped',
        'delivered',
        'cancelled',
        'refunded',
      ],
      default: 'pending',
    },
    productionStatus: {
      type: String,
      enum: [
        'pending',
        'design_review',
        'approved',
        'in_production',
        'quality_check',
        'ready_to_dispatch',
        'dispatched',
        'delivered',
        'cancelled',
      ],
      default: 'pending',
    },
    idempotencyKey: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, createdAt: -1 });
orderSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });

const Order = mongoose.model('Order', orderSchema);
export default Order;
