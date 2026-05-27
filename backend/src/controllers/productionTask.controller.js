/**
 * 生产任务控制器
 * ProductionTask Controller
 */
const { ProductionTask, Project } = require('../models');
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
 * 获取生产任务列表
 * GET /api/production-tasks
 */
const getProductionTaskList = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      project_id,
      task_name,
      task_type,
      assignee_id,
      status,
      start_date,
      end_date
    } = req.query;

    // 构建查询条件
    const where = {};
    if (project_id) {
      where.project_id = project_id;
    }
    if (task_name) {
      where.task_name = { [Op.like]: `%${task_name}%` };
    }
    if (task_type) {
      where.task_type = task_type;
    }
    if (assignee_id) {
      where.assignee_id = assignee_id;
    }
    if (status) {
      where.status = status;
    }
    if (start_date) {
      where.created_at = { [Op.gte]: start_date };
    }
    if (end_date) {
      where.created_at = { ...where.created_at, [Op.lte]: end_date };
    }

    // 分页查询
    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await ProductionTask.findAndCountAll({
      where,
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'project_no', 'project_name', 'project_type', 'status']
        }
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset
    });

    return responseFormat(res, true, {
      list: rows,
      total: count,
      page: parseInt(page),
      pageSize: limit,
      totalPages: Math.ceil(count / limit)
    }, '获取成功');
  } catch (error) {
    console.error('获取生产任务列表错误:', error);
    return responseFormat(res, false, null, '获取生产任务列表失败');
  }
};

/**
 * 获取生产任务详情
 * GET /api/production-tasks/:id
 */
const getProductionTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await ProductionTask.findByPk(id, {
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'project_no', 'project_name', 'project_type', 'status', 'stage_status']
        }
      ]
    });

    if (!task) {
      return responseFormat(res, false, null, '生产任务不存在');
    }

    // 检查是否逾期
    const taskData = task.toJSON();
    if (task.expected_end && !['completed', 'paused'].includes(task.status)) {
      taskData.is_overdue = new Date(task.expected_end) < new Date();
    }

    return responseFormat(res, true, taskData, '获取成功');
  } catch (error) {
    console.error('获取生产任务详情错误:', error);
    return responseFormat(res, false, null, '获取任务详情失败');
  }
};

/**
 * 创建生产任务
 * POST /api/production-tasks
 */
const createProductionTask = async (req, res) => {
  try {
    const {
      project_id,
      task_name,
      task_type,
      assignee_id,
      assignee_name,
      expected_end,
      remark
    } = req.body;

    // 参数验证
    if (!project_id) {
      return responseFormat(res, false, null, '项目ID不能为空');
    }
    if (!task_name) {
      return responseFormat(res, false, null, '任务名称不能为空');
    }

    // 检查项目是否存在
    const project = await Project.findByPk(project_id);
    if (!project) {
      return responseFormat(res, false, null, '项目不存在');
    }

    // 创建生产任务
    const task = await ProductionTask.create({
      project_id,
      task_name,
      task_type,
      assignee_id,
      assignee_name,
      expected_end,
      remark,
      status: 'pending',
      progress: 0,
      created_by: req.userId
    });

    const fullTask = await ProductionTask.findByPk(task.id, {
      include: [{ model: Project, as: 'project', attributes: ['id', 'project_no', 'project_name'] }]
    });

    return responseFormat(res, true, fullTask, '创建成功');
  } catch (error) {
    console.error('创建生产任务错误:', error);
    return responseFormat(res, false, null, '创建生产任务失败');
  }
};

/**
 * 批量创建生产任务
 * POST /api/production-tasks/batch
 */
const batchCreateProductionTasks = async (req, res) => {
  try {
    const { tasks } = req.body;

    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      return responseFormat(res, false, null, '任务列表不能为空');
    }

    // 验证所有任务的project_id存在
    const projectIds = [...new Set(tasks.map(t => t.project_id))];
    const projects = await Project.findAll({ where: { id: projectIds } });

    if (projects.length !== projectIds.length) {
      return responseFormat(res, false, null, '存在无效的项目ID');
    }

    // 添加创建人信息
    const tasksWithCreator = tasks.map(task => ({
      ...task,
      created_by: req.userId,
      status: 'pending',
      progress: 0
    }));

    const createdTasks = await ProductionTask.bulkCreate(tasksWithCreator);

    return responseFormat(res, true, createdTasks, `成功创建 ${createdTasks.length} 个生产任务`);
  } catch (error) {
    console.error('批量创建生产任务错误:', error);
    return responseFormat(res, false, null, '批量创建失败');
  }
};

/**
 * 更新生产任务
 * PUT /api/production-tasks/:id
 */
const updateProductionTask = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      task_name,
      task_type,
      assignee_id,
      assignee_name,
      expected_end,
      remark
    } = req.body;

    const task = await ProductionTask.findByPk(id);
    if (!task) {
      return responseFormat(res, false, null, '生产任务不存在');
    }

    // 构建更新数据
    const updateData = {};
    if (task_name !== undefined) updateData.task_name = task_name;
    if (task_type !== undefined) updateData.task_type = task_type;
    if (assignee_id !== undefined) updateData.assignee_id = assignee_id;
    if (assignee_name !== undefined) updateData.assignee_name = assignee_name;
    if (expected_end !== undefined) updateData.expected_end = expected_end;
    if (remark !== undefined) updateData.remark = remark;

    await task.update(updateData);

    const updatedTask = await ProductionTask.findByPk(id, {
      include: [{ model: Project, as: 'project', attributes: ['id', 'project_no', 'project_name'] }]
    });

    return responseFormat(res, true, updatedTask, '更新成功');
  } catch (error) {
    console.error('更新生产任务错误:', error);
    return responseFormat(res, false, null, '更新失败');
  }
};

/**
 * 删除生产任务
 * DELETE /api/production-tasks/:id
 */
const deleteProductionTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await ProductionTask.findByPk(id);
    if (!task) {
      return responseFormat(res, false, null, '生产任务不存在');
    }

    await task.destroy();

    return responseFormat(res, true, null, '删除成功');
  } catch (error) {
    console.error('删除生产任务错误:', error);
    return responseFormat(res, false, null, '删除失败');
  }
};

/**
 * 更新生产任务状态
 * PUT /api/production-tasks/:id/status
 */
const updateProductionTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, progress, remark } = req.body;

    if (!status) {
      return responseFormat(res, false, null, '状态不能为空');
    }

    const task = await ProductionTask.findByPk(id, {
      include: [{ model: Project, as: 'project' }]
    });

    if (!task) {
      return responseFormat(res, false, null, '生产任务不存在');
    }

    const updateData = { status };

    // 状态变更时更新相关时间
    if (status === 'processing') {
      // 开始处理
    } else if (status === 'completed') {
      updateData.actual_end = new Date();
      updateData.progress = 100;
    }

    if (progress !== undefined) {
      updateData.progress = progress;
    }

    if (remark !== undefined) {
      updateData.remark = remark;
    }

    await task.update(updateData);

    // 检查是否所有生产任务都完成了
    if (status === 'completed') {
      const allTasks = await ProductionTask.findAll({
        where: { project_id: task.project_id }
      });

      const pendingTasks = allTasks.filter(t =>
        !['completed', 'paused'].includes(t.status) && t.id !== task.id
      );

      if (pendingTasks.length === 0) {
        // 所有生产任务都完成了，更新项目状态
        await task.project.update({
          current_stage: 'pack',
          stage_status: 'processing'
        });
      }
    }

    const updatedTask = await ProductionTask.findByPk(id, {
      include: [{ model: Project, as: 'project' }]
    });

    return responseFormat(res, true, updatedTask, '状态更新成功');
  } catch (error) {
    console.error('更新生产任务状态错误:', error);
    return responseFormat(res, false, null, '状态更新失败');
  }
};

/**
 * 更新生产任务进度
 * PUT /api/production-tasks/:id/progress
 */
const updateProductionTaskProgress = async (req, res) => {
  try {
    const { id } = req.params;
    const { progress } = req.body;

    if (progress === undefined || progress < 0 || progress > 100) {
      return responseFormat(res, false, null, '进度值无效');
    }

    const task = await ProductionTask.findByPk(id);
    if (!task) {
      return responseFormat(res, false, null, '生产任务不存在');
    }

    const updateData = { progress };

    // 自动更新状态
    if (progress > 0 && progress < 100 && task.status === 'pending') {
      updateData.status = 'processing';
    } else if (progress === 100) {
      updateData.status = 'completed';
      updateData.actual_end = new Date();
    }

    await task.update(updateData);

    const updatedTask = await ProductionTask.findByPk(id);

    return responseFormat(res, true, updatedTask, '进度更新成功');
  } catch (error) {
    console.error('更新生产任务进度错误:', error);
    return responseFormat(res, false, null, '进度更新失败');
  }
};

/**
 * 获取项目的生产任务列表
 * GET /api/production-tasks/project/:projectId
 */
const getProjectProductionTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { status } = req.query;

    const where = { project_id: projectId };
    if (status) {
      where.status = status;
    }

    const tasks = await ProductionTask.findAll({
      where,
      order: [['created_at', 'ASC']]
    });

    // 按状态分组
    const groupedTasks = {
      pending: tasks.filter(t => t.status === 'pending'),
      processing: tasks.filter(t => t.status === 'processing'),
      completed: tasks.filter(t => t.status === 'completed'),
      paused: tasks.filter(t => t.status === 'paused')
    };

    // 计算总体进度
    const totalProgress = tasks.reduce((sum, t) => sum + (t.progress || 0), 0);
    const overallProgress = tasks.length > 0 ? Math.round(totalProgress / tasks.length) : 0;

    return responseFormat(res, true, {
      tasks,
      groupedTasks,
      total: tasks.length,
      overall_progress: overallProgress
    }, '获取成功');
  } catch (error) {
    console.error('获取项目生产任务列表错误:', error);
    return responseFormat(res, false, null, '获取失败');
  }
};

/**
 * 获取我的生产任务
 * GET /api/production-tasks/my
 */
const getMyProductionTasks = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status } = req.query;
    const userId = req.userId;

    const where = {
      assignee_id: userId,
      ...(status ? { status } : {})
    };

    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await ProductionTask.findAndCountAll({
      where,
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'project_no', 'project_name', 'project_type', 'status']
        }
      ],
      order: [['expected_end', 'ASC'], ['created_at', 'DESC']],
      limit,
      offset
    });

    // 添加逾期标记
    const tasksWithOverdue = rows.map(task => {
      const taskData = task.toJSON();
      if (task.expected_end && !['completed', 'paused'].includes(task.status)) {
        taskData.is_overdue = new Date(task.expected_end) < new Date();
      }
      return taskData;
    });

    return responseFormat(res, true, {
      list: tasksWithOverdue,
      total: count,
      page: parseInt(page),
      pageSize: limit,
      totalPages: Math.ceil(count / limit)
    }, '获取成功');
  } catch (error) {
    console.error('获取我的生产任务错误:', error);
    return responseFormat(res, false, null, '获取失败');
  }
};

module.exports = {
  getProductionTaskList,
  getProductionTaskById,
  createProductionTask,
  batchCreateProductionTasks,
  updateProductionTask,
  deleteProductionTask,
  updateProductionTaskStatus,
  updateProductionTaskProgress,
  getProjectProductionTasks,
  getMyProductionTasks
};
