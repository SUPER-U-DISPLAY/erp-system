/**
 * 业绩路由
 * Performance Routes
 */
const express = require('express');
const router = express.Router();
const performanceController = require('../controllers/performance.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// 所有路由需要认证
router.use(authenticate);

// ==================== 审批路由（放在前面，避免被/:id匹配）====================
router.get('/pending', authorize('admin', 'manager', 'ywzg'), performanceController.getPendingPerformances);
router.get('/my-approved', authorize('admin', 'manager', 'ywzg'), performanceController.getMyApprovedPerformances);
router.put('/:id/approve', authorize('admin', 'manager', 'ywzg'), performanceController.approvePerformance);

// ==================== CRUD 路由 ====================
router.get('/', performanceController.getPerformanceList);
router.get('/:id', performanceController.getPerformanceById);
router.post('/', performanceController.createPerformance);
router.put('/:id', performanceController.updatePerformance);
router.delete('/:id', authorize('admin', 'manager'), performanceController.deletePerformance);
router.delete('/batch/delete', authorize('admin', 'manager'), performanceController.batchDeletePerformances);

// ==================== 统计报表路由 ====================
router.get('/stats/personal', performanceController.getPersonalStats);
router.get('/stats/company', authorize('admin', 'manager'), performanceController.getCompanyStats);

// ==================== 导出和图表路由 ====================
router.get('/export', performanceController.exportPerformances);
router.get('/chart/data', performanceController.getChartData);

// ==================== 灵活分析API（大屏用）====================
router.post('/analytics', performanceController.getAnalyticsData);
router.get('/analytics/meta', performanceController.getAnalyticsMeta);

module.exports = router;
