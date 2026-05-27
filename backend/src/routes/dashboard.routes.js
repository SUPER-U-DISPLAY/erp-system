/**
 * 看板/仪表盘路由
 * Dashboard Routes
 */
const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth.middleware');

// 所有路由都需要认证
router.use(authenticate);

/**
 * @route   GET /api/dashboard/kanban
 * @desc    获取看板数据
 * @access  Private
 */
router.get('/kanban', dashboardController.getKanbanData);

/**
 * @route   GET /api/dashboard/stats
 * @desc    获取仪表盘统计数据
 * @access  Private
 */
router.get('/stats', dashboardController.getDashboardStats);

/**
 * @route   GET /api/dashboard/recent-projects
 * @desc    获取最近项目列表
 * @access  Private
 */
router.get('/recent-projects', dashboardController.getRecentProjects);

/**
 * @route   GET /api/dashboard/todo-tasks
 * @desc    获取待办任务列表
 * @access  Private
 */
router.get('/todo-tasks', dashboardController.getTodoTasks);

/**
 * @route   GET /api/dashboard/trends
 * @desc    获取趋势数据
 * @access  Private
 */
router.get('/trends', dashboardController.getTrends);

/**
 * @route   GET /api/dashboard/workload
 * @desc    获取员工工作负载
 * @access  Private
 */
router.get('/workload', dashboardController.getWorkload);

module.exports = router;
