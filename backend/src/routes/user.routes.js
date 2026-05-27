/**
 * 用户路由
 * User Routes
 */
const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// 所有路由需要认证
router.use(authenticate);

/**
 * @route   GET /api/users
 * @desc    获取用户列表
 * @access  Private (admin/manager)
 */
router.get('/', authorize('admin', 'manager'), userController.getUserList);

/**
 * @route   GET /api/users/:id
 * @desc    获取用户详情
 * @access  Private
 */
router.get('/:id', userController.getUserById);

/**
 * @route   POST /api/users
 * @desc    创建用户
 * @access  Private (admin)
 */
router.post('/', authorize('admin'), userController.createUser);

/**
 * @route   PUT /api/users/:id
 * @desc    更新用户
 * @access  Private (admin/manager)
 */
router.put('/:id', authorize('admin', 'manager'), userController.updateUser);

/**
 * @route   DELETE /api/users/:id
 * @desc    删除用户
 * @access  Private (admin)
 */
router.delete('/:id', authorize('admin'), userController.deleteUser);

/**
 * @route   DELETE /api/users/batch
 * @desc    批量删除用户
 * @access  Private (admin)
 */
router.delete('/batch/delete', authorize('admin'), userController.batchDeleteUsers);

/**
 * @route   POST /api/users/:id/reset-password
 * @desc    重置用户密码
 * @access  Private (admin)
 */
router.post('/:id/reset-password', authorize('admin'), userController.resetPassword);

module.exports = router;
