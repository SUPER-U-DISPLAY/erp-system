/**
 * 项目路由
 * Project Routes
 */
const express = require('express');
const router = express.Router();
const projectController = require('../controllers/project.controller');
const { authenticate } = require('../middleware/auth.middleware');

// 所有路由都需要认证
router.use(authenticate);

/**
 * @route   GET /api/projects
 * @desc    获取项目列表
 * @access  Private
 */
router.get('/', projectController.getProjectList);

/**
 * @route   GET /api/projects/stats
 * @desc    获取项目统计
 * @access  Private
 */
router.get('/stats', projectController.getProjectStats);

/**
 * @route   GET /api/projects/overdue
 * @desc    获取逾期项目列表
 * @access  Private
 */
router.get('/overdue', projectController.getOverdueProjects);

/**
 * @route   GET /api/projects/my
 * @desc    获取我的项目列表
 * @access  Private
 */
router.get('/my', projectController.getMyProjects);

/**
 * @route   GET /api/projects/:id
 * @desc    获取项目详情
 * @access  Private
 */
router.get('/:id', projectController.getProjectById);

/**
 * @route   POST /api/projects
 * @desc    创建项目
 * @access  Private
 */
router.post('/', projectController.createProject);

/**
 * @route   PUT /api/projects/:id
 * @desc    更新项目
 * @access  Private
 */
router.put('/:id', projectController.updateProject);

/**
 * @route   DELETE /api/projects/:id
 * @desc    删除项目
 * @access  Private
 */
router.delete('/:id', projectController.deleteProject);

/**
 * @route   POST /api/projects/:id/transition
 * @desc    项目阶段流转
 * @access  Private
 */
router.post('/:id/transition', projectController.transitionProject);

/**
 * @route   POST /api/projects/:id/participants
 * @desc    添加项目参与人
 * @access  Private
 */
router.post('/:id/participants', projectController.addParticipant);

/**
 * @route   DELETE /api/projects/:id/participants/:userId
 * @desc    移除项目参与人
 * @access  Private
 */
router.delete('/:id/participants/:userId', projectController.removeParticipant);

module.exports = router;
