/**
 * 采购单路由
 * Purchase Routes
 */
const express = require('express');
const router = express.Router();
const purchaseController = require('../controllers/purchase.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// 所有路由需要认证
router.use(authenticate);

// CRUD 路由
router.get('/', purchaseController.getPurchaseList);
router.get('/:id', purchaseController.getPurchaseById);
router.post('/', authorize('admin', 'manager', 'cg', 'employee'), purchaseController.createPurchase);
router.put('/:id', authorize('admin', 'manager', 'cg'), purchaseController.updatePurchase);
router.delete('/:id', authorize('admin', 'manager'), purchaseController.deletePurchase);
router.put('/:id/status', authorize('admin', 'manager', 'cg'), purchaseController.updateStatus);

module.exports = router;