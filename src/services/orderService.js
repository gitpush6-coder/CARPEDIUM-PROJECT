import { APP_CONFIG } from "@/constants/appConfig";
import { getDocument, getCollection, createDocument, updateDocument, queryDocuments } from "@/lib/firestore";

const COLLECTION_NAME = APP_CONFIG.firebase.collections.orders;

export const getOrderById = async (orderId) => {
  return await getDocument(COLLECTION_NAME, orderId);
};

export const getOrdersByUserId = async (userId, options = {}) => {
  const { limit = 20, lastDoc } = options;
  
  const queries = [
    { type: "where", field: "userId", operator: "==", value: userId },
    { type: "orderBy", field: "createdAt", direction: "desc" },
    { type: "limit", value: limit },
  ];
  
  if (lastDoc) {
    queries.push({ type: "startAfter", value: lastDoc });
  }
  
  return await queryDocuments(COLLECTION_NAME, queries);
};

export const getAllOrders = async (options = {}) => {
  const { status, limit = 50, lastDoc, sortBy = "createdAt", sortOrder = "desc" } = options;
  
  const queries = [
    { type: "orderBy", field: sortBy, direction: sortOrder },
    { type: "limit", value: limit },
  ];
  
  if (status) {
    queries.unshift({ type: "where", field: "status", operator: "==", value: status });
  }
  
  if (lastDoc) {
    queries.push({ type: "startAfter", value: lastDoc });
  }
  
  return await queryDocuments(COLLECTION_NAME, queries);
};

export const createOrder = async (orderData) => {
  const order = {
    userId: orderData.userId || null,
    products: orderData.products || [],
    shippingAddress: orderData.shippingAddress || {},
    billingAddress: orderData.billingAddress || orderData.shippingAddress || {},
    totalAmount: Number(orderData.totalAmount) || 0,
    subtotal: Number(orderData.subtotal) || 0,
    shippingCost: Number(orderData.shippingCost) || 0,
    tax: Number(orderData.tax) || 0,
    discount: Number(orderData.discount) || 0,
    couponCode: orderData.couponCode || null,
    paymentMethod: orderData.paymentMethod || "razorpay",
    paymentStatus: orderData.paymentStatus || "pending",
    razorpayOrderId: orderData.razorpayOrderId || null,
    razorpayPaymentId: orderData.razorpayPaymentId || null,
    razorpaySignature: orderData.razorpaySignature || null,
    status: orderData.status || "pending",
    notes: orderData.notes || "",
    metadata: orderData.metadata || {},
  };
  return await createDocument(COLLECTION_NAME, order);
};

export const updateOrder = async (orderId, orderData) => {
  const updateData = {};
  
  const allowedFields = [
    "status", "paymentStatus", "shippingAddress", "billingAddress",
    "razorpayPaymentId", "razorpaySignature", "notes", "metadata",
    "trackingNumber", "carrier", "estimatedDelivery"
  ];
  
  allowedFields.forEach((field) => {
    if (orderData[field] !== undefined) {
      updateData[field] = orderData[field];
    }
  });

  return await updateDocument(COLLECTION_NAME, orderId, updateData);
};

export const updateOrderStatus = async (orderId, status) => {
  return await updateOrder(orderId, { status });
};

export const updatePaymentStatus = async (orderId, paymentStatus) => {
  return await updateOrder(orderId, { paymentStatus });
};

export const deleteOrder = async (orderId) => {
  const { deleteDocument } = await import("@/lib/firestore");
  return await deleteDocument(COLLECTION_NAME, orderId);
};

export const getOrderStats = async (options = {}) => {
  const { startDate, endDate, status } = options;
  
  let orders = await getAllOrders({ limit: 1000 });
  
  if (startDate) {
    orders = orders.filter((order) => order.createdAt?.toDate() >= new Date(startDate));
  }
  
  if (endDate) {
    orders = orders.filter((order) => order.createdAt?.toDate() <= new Date(endDate));
  }
  
  if (status) {
    orders = orders.filter((order) => order.status === status);
  }
  
  const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
  const totalOrders = orders.length;
  const statusBreakdown = orders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {});
  
  return {
    totalRevenue,
    totalOrders,
    statusBreakdown,
    orders,
  };
};

export const getOrdersByDateRange = async (startDate, endDate) => {
  const orders = await getAllOrders({ limit: 1000 });
  
  return orders.filter((order) => {
    const orderDate = order.createdAt?.toDate();
    return orderDate >= new Date(startDate) && orderDate <= new Date(endDate);
  });
};

const orderService = {
  getOrderById,
  getOrdersByUserId,
  getAllOrders,
  createOrder,
  updateOrder,
  updateOrderStatus,
  updatePaymentStatus,
  deleteOrder,
  getOrderStats,
  getOrdersByDateRange,
};

export default orderService;
