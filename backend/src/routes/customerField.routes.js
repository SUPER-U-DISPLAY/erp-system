/**
 * 客户自定义字段路由
 * Customer Field Routes
 */
const express = require('express');
const router = express.Router();
const customerFieldController = require('../controllers/customerField.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// 所有路由需要认证
router.use(authenticate);

/**
 * @route   GET /api/customer-fields
 * @desc    获取字段列表
 * @access  Private
 */
router.get('/', customerFieldController.getFieldList);

/**
 * @route   GET /api/customer-fields/active
 * @desc    获取启用状态的字段（用于客户表单）
 * @access  Private
 */
router.get('/active', customerFieldController.getActiveFields);

/**
 * @route   GET /api/customer-fields/:id
 * @desc    获取字段详情
 * @access  Private
 */
router.get('/:id', customerFieldController.getFieldById);

/**
 * @route   POST /api/customer-fields
 * @desc    创建字段
 * @access  Private (admin/manager)
 */
router.post('/', authorize('admin', 'manager'), customerFieldController.createField);

/**
 * @route   PUT /api/customer-fields/:id
 * @desc    更新字段
 * @access  Private (admin/manager)
 */
router.put('/:id', authorize('admin', 'manager'), customerFieldController.updateField);

/**
 * @route   DELETE /api/customer-fields/:id
 * @desc    删除字段
 * @access  Private (admin)
 */
router.delete('/:id', authorize('admin'), customerFieldController.deleteField);

/**
 * @route   PUT /api/customer-fields/sort
 * @desc    批量更新字段排序
 * @access  Private (admin/manager)
 */
router.put('/sort', authorize('admin', 'manager'), customerFieldController.updateFieldSort);

module.exports = router;
