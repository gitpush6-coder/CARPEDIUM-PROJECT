import { Router } from 'express';
import multer from 'multer';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  getDashboardStats,
  adminListProducts,
  adminUploadProductMedia,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminListCategories,
  adminCreateCategory,
  adminUpdateCategory,
  adminDeleteCategory,
  adminListCollections,
  adminCreateCollection,
  adminUpdateCollection,
  adminDeleteCollection,
  adminListOrders,
  adminGetOrderById,
  adminUpdateOrderStatus,
  adminListCustomers,
  adminGetCustomerById,
  adminUpdateCustomer,
  adminToggleCustomerStatus,
  adminDeleteCustomer,
  adminListDesigns,
  adminDownloadDesign,
  adminUpdateDesignStatus,
  adminListCoupons,
  adminCreateCoupon,
  adminUpdateCoupon,
  adminListEnquiries,
  adminUpdateEnquiryStatus,
  adminListBrands,
  adminCreateBrand,
  adminUpdateBrand,
  adminDeleteBrand,
  adminListPayments,
  adminCreateManualPayment,
  adminUpdateManualPayment,
  adminVerifyPayment,
  adminRefundPayment,
  adminVoidManualPayment,
  adminListReviews,
  adminUpdateReviewStatus,
  adminDeleteReview,
  adminGetSettings,
  adminUpdateSettings,
} from '../controllers/adminController.js';

const router = Router();
const productMediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
});

router.use(authenticate, authorizeRoles('admin'));

router.get('/stats', getDashboardStats);

router.get('/products', adminListProducts);
router.post('/products/media', productMediaUpload.array('images', 10), adminUploadProductMedia);
router.post('/products', adminCreateProduct);
router.patch('/products/:id', adminUpdateProduct);
router.delete('/products/:id', adminDeleteProduct);

router.get('/categories', adminListCategories);
router.post('/categories', adminCreateCategory);
router.patch('/categories/:id', adminUpdateCategory);
router.delete('/categories/:id', adminDeleteCategory);

router.get('/collections', adminListCollections);
router.post('/collections', adminCreateCollection);
router.patch('/collections/:id', adminUpdateCollection);
router.delete('/collections/:id', adminDeleteCollection);

router.get('/orders', adminListOrders);
router.get('/orders/:id', adminGetOrderById);
router.patch('/orders/:id/status', adminUpdateOrderStatus);

router.get('/customers', adminListCustomers);
router.get('/customers/:id', adminGetCustomerById);
router.patch('/customers/:id', adminUpdateCustomer);
router.patch('/customers/:id/status', adminToggleCustomerStatus);
router.delete('/customers/:id', adminDeleteCustomer);

router.get('/designs', adminListDesigns);
router.get('/designs/:id/download', adminDownloadDesign);
router.patch('/designs/:id/status', adminUpdateDesignStatus);

router.get('/coupons', adminListCoupons);
router.post('/coupons', adminCreateCoupon);
router.patch('/coupons/:id', adminUpdateCoupon);

router.get('/enquiries', adminListEnquiries);
router.patch('/enquiries/:id', adminUpdateEnquiryStatus);

router.get('/brands', adminListBrands);
router.post('/brands', adminCreateBrand);
router.patch('/brands/:id', adminUpdateBrand);
router.delete('/brands/:id', adminDeleteBrand);

router.get('/payments', adminListPayments);
router.post('/payments', adminCreateManualPayment);
router.patch('/payments/:id', adminUpdateManualPayment);
router.post('/payments/:id/verify', adminVerifyPayment);
router.post('/payments/:id/refund', adminRefundPayment);
router.post('/payments/:id/void', adminVoidManualPayment);

router.get('/reviews', adminListReviews);
router.patch('/reviews/:id/status', adminUpdateReviewStatus);
router.delete('/reviews/:id', adminDeleteReview);

router.get('/settings', adminGetSettings);
router.patch('/settings', adminUpdateSettings);

export default router;
