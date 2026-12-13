import { Router } from 'express';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  getDashboardStats,
  adminListProducts,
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
  adminToggleCustomerStatus,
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
  adminListReviews,
  adminUpdateReviewStatus,
  adminDeleteReview,
  adminGetSettings,
  adminUpdateSettings,
} from '../controllers/adminController.js';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));

router.get('/stats', getDashboardStats);

router.get('/products', adminListProducts);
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
router.patch('/customers/:id/status', adminToggleCustomerStatus);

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

router.get('/reviews', adminListReviews);
router.patch('/reviews/:id/status', adminUpdateReviewStatus);
router.delete('/reviews/:id', adminDeleteReview);

router.get('/settings', adminGetSettings);
router.patch('/settings', adminUpdateSettings);

export default router;
