import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import {
  isRazorpayConfigured,
  createRazorpayOrder,
  verifyRazorpaySignature,
  verifyRazorpayWebhookSignature,
} from '../services/paymentService.js';
import { env } from '../config/environment.js';
import { sendStoreOwnerOrderWhatsApp } from '../services/whatsappNotificationService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError, assertValidObjectId } from '../utils/apiError.js';

export const getPaymentConfigStatus = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      razorpayConfigured: isRazorpayConfigured(),
      codAvailable: true,
    },
  });
});

export const createPaymentOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body || {};
  assertValidObjectId(orderId, 'order ID');

  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404);
  }
  if (order.user.toString() !== req.user._id.toString()) {
    throw new AppError('Forbidden: you cannot pay for another customer order', 403);
  }
  if (order.paymentStatus === 'paid') {
    throw new AppError('Order is already paid', 400);
  }

  const gatewayOrder = await createRazorpayOrder({
    amountInInr: order.total,
    receipt: order.orderNumber,
  });

  const payment = await Payment.create({
    order: order._id,
    user: req.user._id,
    gateway: 'razorpay',
    gatewayOrderId: gatewayOrder.id,
    amount: order.total,
    currency: 'INR',
    status: 'created',
  });

  res.status(201).json({
    success: true,
    data: {
      keyId: env.razorpayKeyId,
      gatewayOrderId: gatewayOrder.id,
      amount: gatewayOrder.amount,
      currency: gatewayOrder.currency,
      paymentId: payment._id,
    },
  });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  assertValidObjectId(orderId, 'order ID');

  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404);
  }
  if (order.user.toString() !== req.user._id.toString()) {
    throw new AppError('Forbidden', 403);
  }

  const isValid = verifyRazorpaySignature({
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!isValid) {
    await Payment.findOneAndUpdate(
      { order: order._id, gatewayOrderId: razorpay_order_id },
      { $set: { status: 'failed' } }
    );
    order.paymentStatus = 'failed';
    await order.save();
    throw new AppError('Invalid payment signature', 400);
  }

  await Payment.findOneAndUpdate(
    { order: order._id, gatewayOrderId: razorpay_order_id },
    {
      $set: {
        transactionId: razorpay_payment_id,
        status: 'captured',
        verificationDetails: { verifiedAt: new Date().toISOString() },
      },
    }
  );

  order.paymentStatus = 'paid';
  if (order.orderStatus === 'pending') {
    order.orderStatus = 'confirmed';
  }
  await order.save();

  const whatsappNotification = await sendStoreOwnerOrderWhatsApp(order).catch(() => null);

  res.status(200).json({
    success: true,
    message: 'Payment verified successfully',
    data: { order, whatsappNotification },
  });
});

export const handleWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const rawBody = JSON.stringify(req.body || {});

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    throw new AppError('Invalid webhook signature', 400);
  }

  const event = req.body?.event;
  const entity = req.body?.payload?.payment?.entity;

  if (event === 'payment.captured' && entity?.order_id) {
    const payment = await Payment.findOne({ gatewayOrderId: entity.order_id });
    if (payment && payment.status !== 'captured') {
      payment.status = 'captured';
      payment.transactionId = entity.id;
      await payment.save();

      const updatedOrder = await Order.findByIdAndUpdate(
        payment.order,
        { $set: { paymentStatus: 'paid', orderStatus: 'confirmed' } },
        { new: true }
      );
      if (updatedOrder) {
        await sendStoreOwnerOrderWhatsApp(updatedOrder).catch(() => null);
      }
    }
  }

  res.status(200).json({ success: true });
});
