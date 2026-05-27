/**
 * 出货单路由
 * Shipping Routes
 */
const express = require('express');
const router = express.Router();
const shippingController = require('../controllers/shipping.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// 所有路由需要认证
router.use(authenticate);

// CRUD 路由
router.get('/', shippingController.getShippingList);
router.get('/:id', shippingController.getShippingById);
router.post('/', authorize('admin', 'manager', 'sw', 'employee'), shippingController.createShipping);
router.put('/:id', authorize('admin', 'manager', 'sw'), shippingController.updateShipping);
router.delete('/:id', authorize('admin', 'manager'), shippingController.deleteShipping);
router.put('/:id/status', authorize('admin', 'manager', 'sw'), shippingController.updateStatus);

module.exports = router;