/**
 * 客户路由
 * Customer Routes
 */
const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customer.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// 所有路由需要认证
router.use(authenticate);

/**
 * @route   GET /api/customers
 * @desc    获取客户列表（支持分页、模糊搜索、按业务员筛选）
 * @access  Private
 */
router.get('/', customerController.getCustomerList);

/**
 * @route   GET /api/customers/stats
 * @desc    获取客户统计
 * @access  Private
 */
router.get('/stats', customerController.getCustomerStats);

/**
 * @route   GET /api/customers/:id
 * @desc    获取客户详情
 * @access  Private
 */
router.get('/:id', customerController.getCustomerById);

/**
 * @route   POST /api/customers
 * @desc    创建客户
 * @access  Private
 */
router.post('/', customerController.createCustomer);

/**
 * @route   PUT /api/customers/:id
 * @desc    更新客户
 * @access  Private
 */
router.put('/:id', customerController.updateCustomer);

/**
 * @route   DELETE /api/customers/:id
 * @desc    删除客户
 * @access  Private
 */
router.delete('/:id', customerController.deleteCustomer);

/**
 * @route   DELETE /api/customers/batch
 * @desc    批量删除客户
 * @access  Private
 */
router.delete('/batch/delete', customerController.batchDeleteCustomers);

/**
 * @route   PUT /api/customers/batch/status
 * @desc    批量更新客户状态
 * @access  Private
 */
router.put('/batch/status', customerController.batchUpdateStatus);

/**
 * @route   PUT /api/customers/batch/salesman
 * @desc    批量分配业务员
 * @access  Private
 */
router.put('/batch/salesman', customerController.batchAssignSalesman);

/**
 * @route   PUT /api/customers/:id/transfer
 * @desc    转移客户给其他业务员
 * @access  Private
 */
router.put('/:id/transfer', customerController.transferCustomer);

module.exports = router;
