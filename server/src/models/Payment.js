import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    gateway: {
      type: String,
      enum: ['razorpay', 'cod'],
      required: true,
    },
    gatewayOrderId: {
      type: String,
      default: null,
    },
    transactionId: {
      type: String,
      default: null,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    status: {
      type: String,
      enum: ['created', 'authorized', 'captured', 'failed', 'refunded', 'voided'],
      default: 'created',
    },
    source: {
      type: String,
      enum: ['gateway', 'manual'],
      default: 'gateway',
    },
    reconciliationStatus: {
      type: String,
      enum: ['unreconciled', 'reconciled', 'disputed'],
      default: 'unreconciled',
    },
    evidenceReference: {
      type: String,
      trim: true,
      default: '',
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
    },
    refundAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    refundId: {
      type: String,
      default: null,
    },
    refundReason: {
      type: String,
      trim: true,
      default: '',
    },
    refundedAt: {
      type: Date,
      default: null,
    },
    verificationDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    auditLogs: {
      type: [
        {
          action: { type: String, required: true },
          actorEmail: { type: String, default: 'system' },
          note: { type: String, default: '' },
          timestamp: { type: Date, default: Date.now },
          metadata: { type: mongoose.Schema.Types.Mixed, default: null },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

paymentSchema.index({ order: 1 });
paymentSchema.index({ gatewayOrderId: 1 }, { sparse: true });
paymentSchema.index({ transactionId: 1 }, { sparse: true });

const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;
