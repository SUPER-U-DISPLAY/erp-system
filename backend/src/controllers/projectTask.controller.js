/**
 * 项目任务控制器
 * ProjectTask Controller
 */
const { ProjectTask, Project, ProjectParticipant, User } = require('../models');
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
 * 获取任务列表
 * GET /api/tasks
 */
const getTaskList = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      project_id,
      task_name,
      task_type,
      task_stage,
      assignee_id,
      status,
      priority,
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
    if (task_stage) {
      where.task_stage = task_stage;
    }
    if (assignee_id) {
      where.assignee_id = assignee_id;
    }
    if (status) {
      where.status = status;
    }
    if (priority) {
      where.priority = priority;
    }
    if (start_date) {
      where.expected_start = { [Op.gte]: start_date };
    }
    if (end_date) {
      where.expected_end = { [Op.lte]: end_date };
    }

    // 分页查询
    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await ProjectTask.findAndCountAll({
      where,
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'project_no', 'project_name', 'project_type', 'status']
        }
      ],
      order: [['sort_order', 'ASC'], ['created_at', 'DESC']],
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
    console.error('获取任务列表错误:', error);
    return responseFormat(res, false, null, '获取任务列表失败');
  }
};

/**
 * 获取任务详情
 * GET /api/tasks/:id
 */
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await ProjectTask.findByPk(id, {
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'project_no', 'project_name', 'project_type', 'current_stage', 'status']
        }
      ]
    });

    if (!task) {
      return responseFormat(res, false, null, '任务不存在');
    }

    // 检查是否逾期
    const taskData = task.toJSON();
    if (task.expected_end && !['completed', 'cancelled'].includes(task.status)) {
      taskData.is_overdue = new Date(task.expected_end) < new Date();
    }

    return responseFormat(res, true, taskData, '获取成功');
  } catch (error) {
    console.error('获取任务详情错误:', error);
    return responseFormat(res, false, null, '获取任务详情失败');
  }
};

/**
 * 创建任务
 * POST /api/tasks
 */
const createTask = async (req, res) => {
  try {
    const {
      project_id,
      task_name,
      task_type,
      task_stage,
      assignee_id,
      assignee_name,
      reviewer_id,
      priority,
      expected_start,
      expected_end,
      sort_order,
      remark,
      attachment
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

    // 创建任务
    const task = await ProjectTask.create({
      project_id,
      task_name,
      task_type,
      task_stage: task_stage || project.project_type,
      assignee_id,
      assignee_name,
      reviewer_id,
      priority: priority || 5,
      version: 1,
      status: 'pending',
      progress: 0,
      expected_start,
      expected_end,
      sort_order: sort_order || 0,
      remark,
      attachment,
      created_by: req.userId
    });

    // 如果指定了负责人，更新项目的当前阶段
    if (assignee_id && task_type) {
      await project.update({ current_stage: task_type, stage_status: 'processing' });
    }

    const fullTask = await ProjectTask.findByPk(task.id, {
      include: [{ model: Project, as: 'project', attributes: ['id', 'project_no', 'project_name'] }]
    });

    return responseFormat(res, true, fullTask, '创建成功');
  } catch (error) {
    console.error('创建任务错误:', error);
    return responseFormat(res, false, null, '创建任务失败');
  }
};

/**
 * 批量创建任务
 * POST /api/tasks/batch
 */
const batchCreateTasks = async (req, res) => {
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
      progress: 0,
      version: 1
    }));

    const createdTasks = await ProjectTask.bulkCreate(tasksWithCreator);

    return responseFormat(res, true, createdTasks, `成功创建 ${createdTasks.length} 个任务`);
  } catch (error) {
    console.error('批量创建任务错误:', error);
    return responseFormat(res, false, null, '批量创建任务失败');
  }
};

/**
 * 更新任务
 * PUT /api/tasks/:id
 */
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      task_name,
      task_type,
      task_stage,
      assignee_id,
      assignee_name,
      reviewer_id,
      priority,
      expected_start,
      expected_end,
      sort_order,
      remark,
      attachment
    } = req.body;

    const task = await ProjectTask.findByPk(id);
    if (!task) {
      return responseFormat(res, false, null, '任务不存在');
    }

    // 构建更新数据
    const updateData = {};
    if (task_name !== undefined) updateData.task_name = task_name;
    if (task_type !== undefined) updateData.task_type = task_type;
    if (task_stage !== undefined) updateData.task_stage = task_stage;
    if (assignee_id !== undefined) updateData.assignee_id = assignee_id;
    if (assignee_name !== undefined) updateData.assignee_name = assignee_name;
    if (reviewer_id !== undefined) updateData.reviewer_id = reviewer_id;
    if (priority !== undefined) updateData.priority = priority;
    if (expected_start !== undefined) updateData.expected_start = expected_start;
    if (expected_end !== undefined) updateData.expected_end = expected_end;
    if (sort_order !== undefined) updateData.sort_order = sort_order;
    if (remark !== undefined) updateData.remark = remark;
    if (attachment !== undefined) updateData.attachment = attachment;

    await task.update(updateData);

    const updatedTask = await ProjectTask.findByPk(id, {
      include: [{ model: Project, as: 'project', attributes: ['id', 'project_no', 'project_name'] }]
    });

    return responseFormat(res, true, updatedTask, '更新成功');
  } catch (error) {
    console.error('更新任务错误:', error);
    return responseFormat(res, false, null, '更新任务失败');
  }
};

/**
 * 删除任务
 * DELETE /api/tasks/:id
 */
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await ProjectTask.findByPk(id);
    if (!task) {
      return responseFormat(res, false, null, '任务不存在');
    }

    await task.destroy();

    return responseFormat(res, true, null, '删除成功');
  } catch (error) {
    console.error('删除任务错误:', error);
    return responseFormat(res, false, null, '删除任务失败');
  }
};

/**
 * 更新任务状态
 * PUT /api/tasks/:id/status
 */
const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, progress, remark } = req.body;

    if (!status) {
      return responseFormat(res, false, null, '状态不能为空');
    }

    const task = await ProjectTask.findByPk(id, {
      include: [{ model: Project, as: 'project' }]
    });

    if (!task) {
      return responseFormat(res, false, null, '任务不存在');
    }

    const updateData = { status };

    // 状态变更时更新相关时间
    if (status === 'processing') {
      updateData.actual_start = new Date();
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

    // 检查是否所有任务都完成了，如果是则更新项目状态
    const project = task.project;
    const allTasks = await ProjectTask.findAll({
      where: { project_id: project.id }
    });

    const pendingTasks = allTasks.filter(t =>
      !['completed', 'cancelled'].includes(t.status) && t.id !== task.id
    );

    if (status === 'completed' && pendingTasks.length === 0) {
      // 所有任务都完成了，更新项目状态
      const nextStage = getNextStage(project.current_stage);
      if (nextStage) {
        await project.update({
          current_stage: nextStage,
          stage_status: 'processing'
        });
      }
    }

    const updatedTask = await ProjectTask.findByPk(id, {
      include: [{ model: Project, as: 'project' }]
    });

    return responseFormat(res, true, updatedTask, '状态更新成功');
  } catch (error) {
    console.error('更新任务状态错误:', error);
    return responseFormat(res, false, null, '状态更新失败');
  }
};

/**
 * 更新任务进度
 * PUT /api/tasks/:id/progress
 * 权限规则：在生产制造(produce)、质检(quality)、包装(pack)阶段，只有项目跟单才能修改进度
 */
const updateTaskProgress = async (req, res) => {
  try {
    const { id } = req.params;
    const { progress } = req.body;

    if (progress === undefined || progress < 0 || progress > 100) {
      return responseFormat(res, false, null, '进度值无效');
    }

    const task = await ProjectTask.findByPk(id, {
      include: [{ model: Project, as: 'project' }]
    });
    if (!task) {
      return responseFormat(res, false, null, '任务不存在');
    }

    // 权限检查：在生产制造、质检、包装阶段，只有项目跟单可以修改进度
    const restrictedStages = ['produce', 'quality', 'pack'];
    const taskStage = task.task_type || task.task_stage || '';
    const projectStage = task.project ? task.project.current_stage : '';

    // 判断当前任务或项目是否处于受限阶段
    const isRestrictedStage = restrictedStages.some(stage =>
      taskStage.includes(stage) || projectStage.includes(stage)
    );

    if (isRestrictedStage) {
      // 查询当前用户信息
      const currentUser = await User.findByPk(req.userId);
      const userPosition = currentUser ? currentUser.position : '';
      const userRole = currentUser ? currentUser.role : '';

      // 只有项目跟单、管理员、老板可以修改
      const isProjectTracker = userPosition === '项目跟单';
      const isAdmin = userRole === 'admin' || userRole === 'boss';

      if (!isProjectTracker && !isAdmin) {
        return responseFormat(res, false, null, '在生产制造、质检包装阶段，只有项目跟单才能修改进度');
      }
    }

    const updateData = { progress };

    // 自动更新状态
    if (progress > 0 && progress < 100 && task.status === 'pending') {
      updateData.status = 'processing';
      updateData.actual_start = new Date();
    } else if (progress === 100) {
      updateData.status = 'completed';
      updateData.actual_end = new Date();
    }

    await task.update(updateData);

    const updatedTask = await ProjectTask.findByPk(id);

    return responseFormat(res, true, updatedTask, '进度更新成功');
  } catch (error) {
    console.error('更新任务进度错误:', error);
    return responseFormat(res, false, null, '进度更新失败');
  }
};

/**
 * 驳回任务（需要重新修改）
 * PUT /api/tasks/:id/reject
 */
const rejectTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { remark } = req.body;

    const task = await ProjectTask.findByPk(id);
    if (!task) {
      return responseFormat(res, false, null, '任务不存在');
    }

    if (!['processing', 'completed'].includes(task.status)) {
      return responseFormat(res, false, null, '只有进行中或已完成的任务才能被驳回');
    }

    await task.update({
      status: 'rejected',
      progress: 0,
      version: task.version + 1,
      remark: remark || '任务被驳回，需要重新修改'
    });

    const updatedTask = await ProjectTask.findByPk(id);

    return responseFormat(res, true, updatedTask, '任务已驳回');
  } catch (error) {
    console.error('驳回任务错误:', error);
    return responseFormat(res, false, null, '驳回失败');
  }
};

/**
 * 获取下一个阶段
 */
const getNextStage = (currentStage) => {
  const stageOrder = [
    'design', 'layout', 'costing', 'effect', 'quote', 'pi', 'deposit',
    'transfer', 'construction', 'confirm', 'order', 'produce',
    'quality', 'pack', 'ship', 'deliver', 'after_sale'
  ];

  const currentIndex = stageOrder.indexOf(currentStage);
  if (currentIndex >= 0 && currentIndex < stageOrder.length - 1) {
    return stageOrder[currentIndex + 1];
  }
  return null;
};

/**
 * 获取逾期任务列表
 * GET /api/tasks/overdue
 */
const getOverdueTasks = async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;

    const where = {
      expected_end: { [Op.lt]: new Date() },
      status: { [Op.notIn]: ['completed', 'cancelled', 'rejected'] }
    };

    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await ProjectTask.findAndCountAll({
      where,
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'project_no', 'project_name', 'project_type']
        }
      ],
      order: [['expected_end', 'ASC']],
      limit,
      offset
    });

    // 添加逾期天数
    const tasksWithOverdueDays = rows.map(task => {
      const taskData = task.toJSON();
      const days = Math.floor((new Date() - new Date(task.expected_end)) / (1000 * 60 * 60 * 24));
      taskData.overdue_days = days;
      return taskData;
    });

    return responseFormat(res, true, {
      list: tasksWithOverdueDays,
      total: count,
      page: parseInt(page),
      pageSize: limit,
      totalPages: Math.ceil(count / limit)
    }, '获取成功');
  } catch (error) {
    console.error('获取逾期任务错误:', error);
    return responseFormat(res, false, null, '获取失败');
  }
};

/**
 * 获取我的任务列表
 * GET /api/tasks/my
 */
const getMyTasks = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status } = req.query;
    const userId = req.userId;

    const where = {
      assignee_id: userId,
      ...(status ? { status } : {})
    };

    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await ProjectTask.findAndCountAll({
      where,
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['id', 'project_no', 'project_name', 'project_type', 'status', 'stage_status']
        }
      ],
      order: [['priority', 'ASC'], ['expected_end', 'ASC']],
      limit,
      offset
    });

    // 添加逾期标记
    const tasksWithOverdue = rows.map(task => {
      const taskData = task.toJSON();
      if (task.expected_end && !['completed', 'cancelled', 'rejected'].includes(task.status)) {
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
    console.error('获取我的任务错误:', error);
    return responseFormat(res, false, null, '获取失败');
  }
};

/**
 * 获取项目任务列表
 * GET /api/tasks/project/:projectId
 */
const getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { task_stage, status } = req.query;

    const where = { project_id: projectId };
    if (task_stage) {
      where.task_stage = task_stage;
    }
    if (status) {
      where.status = status;
    }

    const tasks = await ProjectTask.findAll({
      where,
      order: [['sort_order', 'ASC'], ['created_at', 'ASC']]
    });

    // 按状态分组
    const groupedTasks = {
      pending: tasks.filter(t => t.status === 'pending'),
      processing: tasks.filter(t => t.status === 'processing'),
      completed: tasks.filter(t => t.status === 'completed'),
      rejected: tasks.filter(t => t.status === 'rejected'),
      cancelled: tasks.filter(t => t.status === 'cancelled')
    };

    return responseFormat(res, true, {
      tasks,
      groupedTasks,
      total: tasks.length
    }, '获取成功');
  } catch (error) {
    console.error('获取项目任务列表错误:', error);
    return responseFormat(res, false, null, '获取失败');
  }
};

module.exports = {
  getTaskList,
  getTaskById,
  createTask,
  batchCreateTasks,
  updateTask,
  deleteTask,
  updateTaskStatus,
  updateTaskProgress,
  rejectTask,
  getOverdueTasks,
  getMyTasks,
  getProjectTasks
};
