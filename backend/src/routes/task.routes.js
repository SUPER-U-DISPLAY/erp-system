/**
 * 任务路由
 * Task Routes
 */
const express = require('express');
const router = express.Router();
const projectTaskController = require('../controllers/projectTask.controller');
const productionTaskController = require('../controllers/productionTask.controller');
const { authenticate } = require('../middleware/auth.middleware');

// 所有路由都需要认证
router.use(authenticate);

// ==================== 项目任务路由 ====================

/**
 * @route   GET /api/tasks
 * @desc    获取项目任务列表
 * @access  Private
 */
router.get('/', projectTaskController.getTaskList);

/**
 * @route   GET /api/tasks/overdue
 * @desc    获取逾期任务列表
 * @access  Private
 */
router.get('/overdue', projectTaskController.getOverdueTasks);

/**
 * @route   GET /api/tasks/my
 * @desc    获取我的任务列表
 * @access  Private
 */
router.get('/my', projectTaskController.getMyTasks);

/**
 * @route   GET /api/tasks/project/:projectId
 * @desc    获取项目任务列表
 * @access  Private
 */
router.get('/project/:projectId', projectTaskController.getProjectTasks);

/**
 * @route   GET /api/tasks/:id
 * @desc    获取任务详情
 * @access  Private
 */
router.get('/:id', projectTaskController.getTaskById);

/**
 * @route   POST /api/tasks
 * @desc    创建任务
 * @access  Private
 */
router.post('/', projectTaskController.createTask);

/**
 * @route   POST /api/tasks/batch
 * @desc    批量创建任务
 * @access  Private
 */
router.post('/batch', projectTaskController.batchCreateTasks);

/**
 * @route   PUT /api/tasks/:id
 * @desc    更新任务
 * @access  Private
 */
router.put('/:id', projectTaskController.updateTask);

/**
 * @route   DELETE /api/tasks/:id
 * @desc    删除任务
 * @access  Private
 */
router.delete('/:id', projectTaskController.deleteTask);

/**
 * @route   PUT /api/tasks/:id/status
 * @desc    更新任务状态
 * @access  Private
 */
router.put('/:id/status', projectTaskController.updateTaskStatus);

/**
 * @route   PUT /api/tasks/:id/progress
 * @desc    更新任务进度
 * @access  Private
 */
router.put('/:id/progress', projectTaskController.updateTaskProgress);

/**
 * @route   PUT /api/tasks/:id/reject
 * @desc    驳回任务
 * @access  Private
 */
router.put('/:id/reject', projectTaskController.rejectTask);

// ==================== 生产任务路由 ====================

/**
 * @route   GET /api/production-tasks
 * @desc    获取生产任务列表
 * @access  Private
 */
router.get('/production/list', productionTaskController.getProductionTaskList);

/**
 * @route   GET /api/production-tasks/my
 * @desc    获取我的生产任务
 * @access  Private
 */
router.get('/production/my', productionTaskController.getMyProductionTasks);

/**
 * @route   GET /api/production-tasks/project/:projectId
 * @desc    获取项目生产任务列表
 * @access  Private
 */
router.get('/production/project/:projectId', productionTaskController.getProjectProductionTasks);

/**
 * @route   GET /api/production-tasks/:id
 * @desc    获取生产任务详情
 * @access  Private
 */
router.get('/production/:id', productionTaskController.getProductionTaskById);

/**
 * @route   POST /api/production-tasks
 * @desc    创建生产任务
 * @access  Private
 */
router.post('/production', productionTaskController.createProductionTask);

/**
 * @route   POST /api/production-tasks/batch
 * @desc    批量创建生产任务
 * @access  Private
 */
router.post('/production/batch', productionTaskController.batchCreateProductionTasks);

/**
 * @route   PUT /api/production-tasks/:id
 * @desc    更新生产任务
 * @access  Private
 */
router.put('/production/:id', productionTaskController.updateProductionTask);

/**
 * @route   DELETE /api/production-tasks/:id
 * @desc    删除生产任务
 * @access  Private
 */
router.delete('/production/:id', productionTaskController.deleteProductionTask);

/**
 * @route   PUT /api/production-tasks/:id/status
 * @desc    更新生产任务状态
 * @access  Private
 */
router.put('/production/:id/status', productionTaskController.updateProductionTaskStatus);

/**
 * @route   PUT /api/production-tasks/:id/progress
 * @desc    更新生产任务进度
 * @access  Private
 */
router.put('/production/:id/progress', productionTaskController.updateProductionTaskProgress);

module.exports = router;
