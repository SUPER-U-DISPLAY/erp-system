/**
 * 部门路由
 * Department Routes
 */
const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/department.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// 所有路由需要认证
router.use(authenticate);

/**
 * @route   GET /api/departments/tree
 * @desc    获取部门树形结构
 * @access  Private
 */
router.get('/tree', departmentController.getDepartmentTree);

/**
 * @route   GET /api/departments
 * @desc    获取部门列表
 * @access  Private
 */
router.get('/', departmentController.getDepartmentList);

/**
 * @route   GET /api/departments/:id
 * @desc    获取部门详情
 * @access  Private
 */
router.get('/:id', departmentController.getDepartmentById);

/**
 * @route   GET /api/departments/:id/members
 * @desc    获取部门成员
 * @access  Private
 */
router.get('/:id/members', departmentController.getDepartmentMembers);

/**
 * @route   POST /api/departments
 * @desc    创建部门
 * @access  Private (admin)
 */
router.post('/', authorize('admin'), departmentController.createDepartment);

/**
 * @route   PUT /api/departments/:id
 * @desc    更新部门
 * @access  Private (admin)
 */
router.put('/:id', authorize('admin'), departmentController.updateDepartment);

/**
 * @route   PUT /api/departments/:id/manager
 * @desc    设置部门经理
 * @access  Private (admin)
 */
router.put('/:id/manager', authorize('admin'), departmentController.setDepartmentManager);

/**
 * @route   DELETE /api/departments/:id
 * @desc    删除部门
 * @access  Private (admin)
 */
router.delete('/:id', authorize('admin'), departmentController.deleteDepartment);

module.exports = router;
