/**
 * 看板控制器
 * Dashboard Controller
 */
const { Project, ProjectTask, ProductionTask, ProjectParticipant, sequelize } = require('../models');
const { Op } = require('sequelize');

/**
 * 统一响应格式
 */
const responseFormat = (res, success, data = null, message = '') => {
  return res.json({
    success,
    data,
    message
  });
};

/**
 * 获取项目看板数据
 * GET /api/dashboard/kanban
 */
const getKanbanData = async (req, res) => {
  try {
    const { project_type } = req.query;

    const where = {
      status: 1,
      stage_status: { [Op.notIn]: ['completed', 'cancelled'] }
    };
    if (project_type) {
      where.project_type = project_type;
    }

    const projects = await Project.findAll({
      where,
      include: [
        {
          model: ProjectTask,
          as: 'tasks',
          attributes: ['id', 'status', 'progress', 'task_type', 'expected_end']
        }
      ],
      order: [['priority', 'ASC'], ['expected_end_date', 'ASC']]
    });

    // 按阶段分组
    const stageGroups = {
      design: {
        stage_name: '设计阶段',
        stage_key: 'design',
        projects: []
      },
      layout: {
        stage_name: '布局图',
        stage_key: 'layout',
        projects: []
      },
      costing: {
        stage_name: '成本核算',
        stage_key: 'costing',
        projects: []
      },
      effect: {
        stage_name: '效果图',
        stage_key: 'effect',
        projects: []
      },
      quote: {
        stage_name: '报价资料',
        stage_key: 'quote',
        projects: []
      },
      pi: {
        stage_name: 'PI/订单',
        stage_key: 'pi',
        projects: []
      },
      deposit: {
        stage_name: '定金支付',
        stage_key: 'deposit',
        projects: []
      },
      construction: {
        stage_name: '施工图',
        stage_key: 'construction',
        projects: []
      },
      produce: {
        stage_name: '生产中',
        stage_key: 'produce',
        projects: []
      },
      quality: {
        stage_name: '质检',
        stage_key: 'quality',
        projects: []
      },
      pack: {
        stage_name: '打包',
        stage_key: 'pack',
        projects: []
      },
      ship: {
        stage_name: '发货',
        stage_key: 'ship',
        projects: []
      },
      deliver: {
        stage_name: '交付',
        stage_key: 'deliver',
        projects: []
      }
    };

    // 整理项目数据
    const processedProjects = projects.map(project => {
      const projectData = project.toJSON();

      // 计算任务统计
      if (projectData.tasks && projectData.tasks.length > 0) {
        const totalProgress = projectData.tasks.reduce((sum, t) => sum + (t.progress || 0), 0);
        projectData.overall_progress = Math.round(totalProgress / projectData.tasks.length);
        projectData.total_tasks = projectData.tasks.length;
        projectData.completed_tasks = projectData.tasks.filter(t => t.status === 'completed').length;

        // 检查逾期任务
        const now = new Date();
        projectData.overdue_tasks = projectData.tasks.filter(t =>
          t.expected_end && new Date(t.expected_end) < now && !['completed', 'cancelled'].includes(t.status)
        ).length;
      } else {
        projectData.overall_progress = 0;
        projectData.total_tasks = 0;
        projectData.completed_tasks = 0;
        projectData.overdue_tasks = 0;
      }

      delete projectData.tasks;
      return projectData;
    });

    // 按阶段分组
    processedProjects.forEach(project => {
      const stage = project.current_stage || 'design';
      if (stageGroups[stage]) {
        stageGroups[stage].projects.push(project);
      } else {
        // 未定义阶段的项目放入design
        stageGroups.design.projects.push(project);
      }
    });

    return responseFormat(res, true, stageGroups, '获取成功');
  } catch (error) {
    console.error('获取看板数据错误:', error);
    return responseFormat(res, false, null, '获取看板数据失败');
  }
};

/**
 * 获取仪表盘统计数据
 * GET /api/dashboard/stats
 */
const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    const startOfToday = new Date(today.setHours(0, 0, 0, 0));
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // 项目统计
    const totalProjects = await Project.count();
    const activeProjects = await Project.count({ where: { status: 1 } });
    const completedProjects = await Project.count({ where: { status: 2 } });
    const cancelledProjects = await Project.count({ where: { status: 0 } });

    // 本周/本月新增
    const weeklyNewProjects = await Project.count({
      where: { created_at: { [Op.gte]: startOfWeek } }
    });
    const monthlyNewProjects = await Project.count({
      where: { created_at: { [Op.gte]: startOfMonth } }
    });

    // 逾期统计
    const todayStr = new Date().toISOString().slice(0, 10);
    const overdueProjects = await Project.count({
      where: {
        expected_end_date: { [Op.lt]: todayStr },
        status: 1,
        stage_status: { [Op.notIn]: ['completed', 'cancelled'] }
      }
    });

    const overdueTasks = await ProjectTask.count({
      where: {
        expected_end: { [Op.lt]: new Date() },
        status: { [Op.notIn]: ['completed', 'cancelled', 'rejected'] }
      }
    });

    // 任务统计
    const taskStats = await ProjectTask.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    // 项目类型统计
    const projectTypeStats = await Project.findAll({
      attributes: [
        'project_type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where: { status: { [Op.ne]: 0 } },
      group: ['project_type'],
      raw: true
    });

    // 生产任务统计
    const productionTaskStats = await ProductionTask.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    return responseFormat(res, true, {
      projects: {
        total: totalProjects,
        active: activeProjects,
        completed: completedProjects,
        cancelled: cancelledProjects,
        weekly_new: weeklyNewProjects,
        monthly_new: monthlyNewProjects,
        overdue: overdueProjects
      },
      tasks: {
        total: taskStats.reduce((sum, s) => sum + parseInt(s.count), 0),
        by_status: taskStats,
        overdue: overdueTasks
      },
      production_tasks: {
        total: productionTaskStats.reduce((sum, s) => sum + parseInt(s.count), 0),
        by_status: productionTaskStats
      },
      project_types: projectTypeStats
    }, '获取成功');
  } catch (error) {
    console.error('获取仪表盘统计错误:', error);
    return responseFormat(res, false, null, '获取统计数据失败');
  }
};

/**
 * 获取最近项目列表
 * GET /api/dashboard/recent-projects
 */
const getRecentProjects = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const projects = await Project.findAll({
      where: { status: { [Op.ne]: 0 } },
      include: [
        {
          model: ProjectTask,
          as: 'tasks',
          attributes: ['id', 'status', 'progress']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit)
    });

    // 整理数据
    const processedProjects = projects.map(project => {
      const projectData = project.toJSON();

      // 计算进度
      if (projectData.tasks && projectData.tasks.length > 0) {
        const totalProgress = projectData.tasks.reduce((sum, t) => sum + (t.progress || 0), 0);
        projectData.progress = Math.round(totalProgress / projectData.tasks.length);
      } else {
        projectData.progress = 0;
      }

      delete projectData.tasks;
      return projectData;
    });

    return responseFormat(res, true, processedProjects, '获取成功');
  } catch (error) {
    console.error('获取最近项目错误:', error);
    return responseFormat(res, false, null, '获取失败');
  }
};

/**
 * 获取待办任务列表
 * GET /api/dashboard/todo-tasks
 */
const getTodoTasks = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const userId = req.userId;

    // 优先获取分配给自己的任务
    let tasks = await ProjectTask.findAll({
      where: {
        status: { [Op.in]: ['pending', 'processing'] },
        assignee_id: userId
      },
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'project_no', 'project_name', 'priority']
        }
      ],
      order: [
        ['priority', 'ASC'],
        ['expected_end', 'ASC']
      ],
      limit: parseInt(limit)
    });

    // 如果不够，获取其他待办任务
    if (tasks.length < limit) {
      const additionalTasks = await ProjectTask.findAll({
        where: {
          status: { [Op.in]: ['pending', 'processing'] },
          assignee_id: { [Op.ne]: userId }
        },
        include: [
          {
            model: Project,
            as: 'project',
            attributes: ['id', 'project_no', 'project_name', 'priority']
          }
        ],
        order: [
          ['priority', 'ASC'],
          ['expected_end', 'ASC']
        ],
        limit: parseInt(limit) - tasks.length
      });

      tasks = [...tasks, ...additionalTasks];
    }

    // 添加逾期标记
    const tasksWithOverdue = tasks.map(task => {
      const taskData = task.toJSON();
      if (task.expected_end && !['completed', 'cancelled', 'rejected'].includes(task.status)) {
        const overdue = new Date(task.expected_end) < new Date();
        taskData.is_overdue = overdue;
        if (overdue) {
          taskData.overdue_days = Math.floor((new Date() - new Date(task.expected_end)) / (1000 * 60 * 60 * 24));
        }
      }
      return taskData;
    });

    return responseFormat(res, true, tasksWithOverdue, '获取成功');
  } catch (error) {
    console.error('获取待办任务错误:', error);
    return responseFormat(res, false, null, '获取失败');
  }
};

/**
 * 获取项目趋势数据
 * GET /api/dashboard/trends
 */
const getTrends = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // 按日期统计项目创建数量
    const dailyStats = await Project.findAll({
      attributes: [
        [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where: {
        created_at: { [Op.gte]: startDate }
      },
      group: [sequelize.fn('DATE', sequelize.col('created_at'))],
      order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'ASC']],
      raw: true
    });

    // 按项目类型统计
    const typeStats = await Project.findAll({
      attributes: [
        'project_type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where: {
        created_at: { [Op.gte]: startDate }
      },
      group: ['project_type'],
      raw: true
    });

    // 任务完成趋势
    const taskCompletionTrend = await ProjectTask.findAll({
      attributes: [
        [sequelize.fn('DATE', sequelize.col('actual_end')), 'date'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where: {
        actual_end: { [Op.gte]: startDate },
        status: 'completed'
      },
      group: [sequelize.fn('DATE', sequelize.col('actual_end'))],
      order: [[sequelize.fn('DATE', sequelize.col('actual_end')), 'ASC']],
      raw: true
    });

    return responseFormat(res, true, {
      daily_projects: dailyStats,
      by_type: typeStats,
      task_completion: taskCompletionTrend
    }, '获取成功');
  } catch (error) {
    console.error('获取趋势数据错误:', error);
    return responseFormat(res, false, null, '获取失败');
  }
};

/**
 * 获取员工工作负载
 * GET /api/dashboard/workload
 */
const getWorkload = async (req, res) => {
  try {
    // 获取各项目成员的任务数量
    const taskLoad = await ProjectTask.findAll({
      attributes: [
        'assignee_id',
        'assignee_name',
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_tasks'],
        [sequelize.fn('SUM', sequelize.case().when({ status: 'completed', then: 1 }).else(0)), 'completed_tasks']
      ],
      where: {
        assignee_id: { [Op.ne]: null }
      },
      group: ['assignee_id', 'assignee_name'],
      raw: true
    });

    // 获取生产任务负载
    const productionLoad = await ProductionTask.findAll({
      attributes: [
        'assignee_id',
        'assignee_name',
        [sequelize.fn('COUNT', sequelize.col('id')), 'total_tasks'],
        [sequelize.fn('SUM', sequelize.case().when({ status: 'completed', then: 1 }).else(0)), 'completed_tasks']
      ],
      where: {
        assignee_id: { [Op.ne]: null }
      },
      group: ['assignee_id', 'assignee_name'],
      raw: true
    });

    // 合并数据
    const workloadMap = new Map();

    taskLoad.forEach(item => {
      const key = item.assignee_id;
      if (!workloadMap.has(key)) {
        workloadMap.set(key, {
          user_id: item.assignee_id,
          user_name: item.assignee_name,
          project_tasks: parseInt(item.total_tasks) || 0,
          completed_project_tasks: parseInt(item.completed_tasks) || 0,
          production_tasks: 0,
          completed_production_tasks: 0
        });
      } else {
        const existing = workloadMap.get(key);
        existing.project_tasks += parseInt(item.total_tasks) || 0;
        existing.completed_project_tasks += parseInt(item.completed_tasks) || 0;
      }
    });

    productionLoad.forEach(item => {
      const key = item.assignee_id;
      if (!workloadMap.has(key)) {
        workloadMap.set(key, {
          user_id: item.assignee_id,
          user_name: item.assignee_name,
          project_tasks: 0,
          completed_project_tasks: 0,
          production_tasks: parseInt(item.total_tasks) || 0,
          completed_production_tasks: parseInt(item.completed_tasks) || 0
        });
      } else {
        const existing = workloadMap.get(key);
        existing.production_tasks += parseInt(item.total_tasks) || 0;
        existing.completed_production_tasks += parseInt(item.completed_tasks) || 0;
      }
    });

    const workload = Array.from(workloadMap.values()).map(item => ({
      ...item,
      total_tasks: item.project_tasks + item.production_tasks,
      completed_tasks: item.completed_project_tasks + item.completed_production_tasks,
      completion_rate: item.total_tasks > 0
        ? Math.round((item.completed_tasks / item.total_tasks) * 100)
        : 0
    }));

    // 按总任务数排序
    workload.sort((a, b) => b.total_tasks - a.total_tasks);

    return responseFormat(res, true, workload, '获取成功');
  } catch (error) {
    console.error('获取工作负载错误:', error);
    return responseFormat(res, false, null, '获取失败');
  }
};

module.exports = {
  getKanbanData,
  getDashboardStats,
  getRecentProjects,
  getTodoTasks,
  getTrends,
  getWorkload
};
