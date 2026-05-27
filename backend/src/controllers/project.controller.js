/**
 * 项目控制器
 * Project Controller
 */
const { Project, ProjectTask, ProjectParticipant, ProductionTask, FlowTemplate, User, sequelize } = require('../models');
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
 * 生成项目编号
 * 格式: PROJ-YYYYMMDD-序号
 */
const generateProjectNo = async () => {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  const prefix = `PROJ-${dateStr}-`;

  // 查找今天最大的序号
  const lastProject = await Project.findOne({
    where: {
      project_no: {
        [Op.like]: `${prefix}%`
      }
    },
    order: [['project_no', 'DESC']]
  });

  let seq = 1;
  if (lastProject) {
    const lastSeq = parseInt(lastProject.project_no.split('-')[2]);
    seq = lastSeq + 1;
  }

  return `${prefix}${String(seq).padStart(4, '0')}`;
};

/**
 * 获取项目列表
 * GET /api/projects
 */
const getProjectList = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      project_no,
      project_name,
      project_type,
      customer_name,
      status,
      stage_status,
      priority,
      salesman_id,
      start_date,
      end_date
    } = req.query;

    // 构建查询条件
    const where = {};
    if (project_no) {
      where.project_no = { [Op.like]: `%${project_no}%` };
    }
    if (project_name) {
      where.project_name = { [Op.like]: `%${project_name}%` };
    }
    if (project_type) {
      where.project_type = project_type;
    }
    if (customer_name) {
      where.customer_name = { [Op.like]: `%${customer_name}%` };
    }
    if (status !== undefined) {
      where.status = status;
    }
    if (stage_status) {
      where.stage_status = stage_status;
    }
    if (priority) {
      where.priority = priority;
    }
    if (salesman_id) {
      where.salesman_id = salesman_id;
    }
    if (start_date) {
      where.start_date = { [Op.gte]: start_date };
    }
    if (end_date) {
      where.expected_end_date = { [Op.lte]: end_date };
    }

    // 分页查询
    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await Project.findAndCountAll({
      where,
      include: [
        {
          model: ProjectTask,
          as: 'tasks',
          attributes: ['id', 'status', 'progress']
        },
        {
          model: ProjectParticipant,
          as: 'participants',
          attributes: ['id', 'user_id', 'user_name', 'role']
        }
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset
    });

    // 计算每个项目的任务进度
    const projectsWithProgress = rows.map(project => {
      const projectData = project.toJSON();
      if (projectData.tasks && projectData.tasks.length > 0) {
        const totalProgress = projectData.tasks.reduce((sum, task) => sum + (task.progress || 0), 0);
        projectData.overall_progress = Math.round(totalProgress / projectData.tasks.length);
        projectData.total_tasks = projectData.tasks.length;
        projectData.completed_tasks = projectData.tasks.filter(t => t.status === 'completed').length;
      } else {
        projectData.overall_progress = 0;
        projectData.total_tasks = 0;
        projectData.completed_tasks = 0;
      }
      delete projectData.tasks;
      return projectData;
    });

    return responseFormat(res, true, {
      list: projectsWithProgress,
      total: count,
      page: parseInt(page),
      pageSize: limit,
      totalPages: Math.ceil(count / limit)
    }, '获取成功');
  } catch (error) {
    console.error('获取项目列表错误:', error);
    return responseFormat(res, false, null, '获取项目列表失败');
  }
};

/**
 * 获取项目详情
 * GET /api/projects/:id
 */
const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findByPk(id, {
      include: [
        {
          model: ProjectTask,
          as: 'tasks',
          order: [['sort_order', 'ASC'], ['created_at', 'ASC']]
        },
        {
          model: ProjectParticipant,
          as: 'participants'
        },
        {
          model: ProductionTask,
          as: 'productionTasks',
          order: [['created_at', 'ASC']]
        }
      ]
    });

    if (!project) {
      return responseFormat(res, false, null, '项目不存在');
    }

    const projectData = project.toJSON();

    // 计算任务统计
    if (projectData.tasks) {
      const totalProgress = projectData.tasks.reduce((sum, task) => sum + (task.progress || 0), 0);
      projectData.overall_progress = projectData.tasks.length > 0
        ? Math.round(totalProgress / projectData.tasks.length)
        : 0;
      projectData.total_tasks = projectData.tasks.length;
      projectData.completed_tasks = projectData.tasks.filter(t => t.status === 'completed').length;
      projectData.pending_tasks = projectData.tasks.filter(t => t.status === 'pending').length;
      projectData.processing_tasks = projectData.tasks.filter(t => t.status === 'processing').length;
    }

    // 检查逾期任务
    const now = new Date();
    const overdueTasks = projectData.tasks
      ? projectData.tasks.filter(t =>
          t.expected_end &&
          new Date(t.expected_end) < now &&
          !['completed', 'cancelled'].includes(t.status)
        )
      : [];
    projectData.overdue_tasks = overdueTasks.length;

    return responseFormat(res, true, projectData, '获取成功');
  } catch (error) {
    console.error('获取项目详情错误:', error);
    return responseFormat(res, false, null, '获取项目详情失败');
  }
};

/**
 * 创建项目
 * POST /api/projects
 */
const createProject = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const {
      project_name,
      project_type,
      customer_id,
      customer_name,
      pi_no,
      order_amount,
      currency,
      priority,
      start_date,
      expected_end_date,
      salesman_id,
      salesman_name,
      project_manager_id,
      custom_fields,
      description,
      participant_ids,
      flow_template_id
    } = req.body;

    // 参数验证
    if (!project_name) {
      await t.rollback();
      return responseFormat(res, false, null, '项目名称不能为空');
    }
    if (!project_type) {
      await t.rollback();
      return responseFormat(res, false, null, '项目类型不能为空');
    }

    // 生成项目编号
    const project_no = await generateProjectNo();

    // 确定当前阶段
    let current_stage = 'design';
    if (project_type === 'cargo') {
      current_stage = 'construction';
    } else if (project_type === 'design_to_cargo') {
      current_stage = 'design';
    }

    // 创建项目
    const project = await Project.create({
      project_no,
      project_name,
      project_type,
      customer_id,
      customer_name,
      pi_no,
      order_amount,
      currency: currency || 'USD',
      current_stage,
      current_step: 1,
      stage_status: 'pending',
      priority: priority || 5,
      start_date: start_date || new Date().toISOString().slice(0, 10),
      expected_end_date,
      salesman_id,
      salesman_name,
      project_manager_id,
      custom_fields,
      description,
      created_by: req.userId,
      status: 1
    }, { transaction: t });

    // 添加项目参与人
    if (participant_ids && participant_ids.length > 0) {
      // 获取用户信息
      const users = await User.findAll({
        where: { id: participant_ids },
        attributes: ['id', 'name']
      });
      
      const participants = participant_ids.map(userId => {
        const user = users.find(u => u.id === userId);
        return {
          project_id: project.id,
          user_id: userId,
          user_name: user ? user.name : null,
          join_date: new Date()
        };
      });
      await ProjectParticipant.bulkCreate(participants, { transaction: t });
    }

    // 如果指定了流程模板，创建相应的任务
    if (flow_template_id) {
      const template = await FlowTemplate.findByPk(flow_template_id);
      if (template && template.steps) {
        const tasks = template.steps.map((step, index) => ({
          project_id: project.id,
          task_name: step.name,
          task_type: step.type,
          task_stage: template.type,
          assignee_id: step.assignee_id,
          assignee_name: step.assignee_name,
          priority: step.priority || 5,
          version: 1,
          status: index === 0 ? 'pending' : 'pending',
          progress: 0,
          expected_start: step.expected_start,
          expected_end: step.expected_end,
          sort_order: index + 1,
          created_by: req.userId
        }));
        await ProjectTask.bulkCreate(tasks, { transaction: t });
      }
    }

    await t.commit();

    // 获取完整项目信息
    const fullProject = await Project.findByPk(project.id, {
      include: [
        { model: ProjectTask, as: 'tasks' },
        { model: ProjectParticipant, as: 'participants' }
      ]
    });

    return responseFormat(res, true, fullProject, '创建成功');
  } catch (error) {
    await t.rollback();
    console.error('创建项目错误:', error);
    return responseFormat(res, false, null, '创建项目失败');
  }
};

/**
 * 更新项目
 * PUT /api/projects/:id
 */
const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      project_name,
      project_type,
      customer_id,
      customer_name,
      pi_no,
      order_amount,
      currency,
      current_stage,
      current_step,
      stage_status,
      priority,
      start_date,
      expected_end_date,
      actual_end_date,
      salesman_id,
      salesman_name,
      project_manager_id,
      custom_fields,
      description,
      status
    } = req.body;

    const project = await Project.findByPk(id);
    if (!project) {
      return responseFormat(res, false, null, '项目不存在');
    }

    // 构建更新数据
    const updateData = {};
    if (project_name !== undefined) updateData.project_name = project_name;
    if (project_type !== undefined) updateData.project_type = project_type;
    if (customer_id !== undefined) updateData.customer_id = customer_id;
    if (customer_name !== undefined) updateData.customer_name = customer_name;
    if (pi_no !== undefined) updateData.pi_no = pi_no;
    if (order_amount !== undefined) updateData.order_amount = order_amount;
    if (currency !== undefined) updateData.currency = currency;
    if (current_stage !== undefined) updateData.current_stage = current_stage;
    if (current_step !== undefined) updateData.current_step = current_step;
    if (stage_status !== undefined) updateData.stage_status = stage_status;
    if (priority !== undefined) updateData.priority = priority;
    if (start_date !== undefined) updateData.start_date = start_date;
    if (expected_end_date !== undefined) updateData.expected_end_date = expected_end_date;
    if (actual_end_date !== undefined) updateData.actual_end_date = actual_end_date;
    if (salesman_id !== undefined) updateData.salesman_id = salesman_id;
    if (salesman_name !== undefined) updateData.salesman_name = salesman_name;
    if (project_manager_id !== undefined) updateData.project_manager_id = project_manager_id;
    if (custom_fields !== undefined) updateData.custom_fields = custom_fields;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;

    await project.update(updateData);

    // 获取更新后的项目信息
    const updatedProject = await Project.findByPk(id, {
      include: [
        { model: ProjectTask, as: 'tasks' },
        { model: ProjectParticipant, as: 'participants' }
      ]
    });

    return responseFormat(res, true, updatedProject, '更新成功');
  } catch (error) {
    console.error('更新项目错误:', error);
    return responseFormat(res, false, null, '更新项目失败');
  }
};

/**
 * 删除项目
 * DELETE /api/projects/:id
 */
const deleteProject = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;

    const project = await Project.findByPk(id);
    if (!project) {
      await t.rollback();
      return responseFormat(res, false, null, '项目不存在');
    }

    // 删除关联的任务和参与人
    await ProjectTask.destroy({ where: { project_id: id }, transaction: t });
    await ProjectParticipant.destroy({ where: { project_id: id }, transaction: t });
    await ProductionTask.destroy({ where: { project_id: id }, transaction: t });

    await project.destroy({ transaction: t });
    await t.commit();

    return responseFormat(res, true, null, '删除成功');
  } catch (error) {
    await t.rollback();
    console.error('删除项目错误:', error);
    return responseFormat(res, false, null, '删除项目失败');
  }
};

/**
 * 项目阶段流转
 * POST /api/projects/:id/transition
 */
const transitionProject = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { action, next_stage, next_step, remark } = req.body;

    const project = await Project.findByPk(id);
    if (!project) {
      await t.rollback();
      return responseFormat(res, false, null, '项目不存在');
    }

    // 定义流程阶段
    const designFlow = ['design', 'layout', 'costing', 'effect', 'quote', 'pi', 'deposit', 'transfer'];
    const cargoFlow = ['construction', 'confirm', 'order', 'produce', 'quality', 'pack', 'ship', 'deliver', 'after_sale'];

    let flow = project.project_type === 'design' ? designFlow : cargoFlow;
    if (project.project_type === 'design_to_cargo') {
      flow = [...designFlow.slice(0, -1), ...cargoFlow];
    }

    const currentIndex = flow.indexOf(project.current_stage);
    let updateData = {};

    if (action === 'next') {
      // 下一个阶段
      if (currentIndex < flow.length - 1) {
        updateData.current_stage = flow[currentIndex + 1];
        updateData.current_step = currentIndex + 2;
        updateData.stage_status = 'processing';

        // 如果到达最后一个阶段，设置项目为完成
        if (currentIndex + 1 === flow.length - 1) {
          updateData.stage_status = 'completed';
          updateData.status = 2;
          updateData.actual_end_date = new Date().toISOString().slice(0, 10);
        }
      } else {
        await t.rollback();
        return responseFormat(res, false, null, '项目已到达最终阶段');
      }
    } else if (action === 'pause') {
      updateData.stage_status = 'paused';
    } else if (action === 'resume') {
      updateData.stage_status = 'processing';
    } else if (action === 'complete') {
      updateData.stage_status = 'completed';
      if (next_stage) {
        updateData.current_stage = next_stage;
      }
    } else if (action === 'cancel') {
      updateData.stage_status = 'cancelled';
      updateData.status = 0;
    } else if (action === 'goto' && next_stage) {
      updateData.current_stage = next_stage;
      updateData.stage_status = 'processing';
    }

    await project.update(updateData, { transaction: t });
    await t.commit();

    // 获取更新后的项目
    const updatedProject = await Project.findByPk(id);

    return responseFormat(res, true, updatedProject, '阶段流转成功');
  } catch (error) {
    await t.rollback();
    console.error('项目阶段流转错误:', error);
    return responseFormat(res, false, null, '阶段流转失败');
  }
};

/**
 * 添加项目参与人
 * POST /api/projects/:id/participants
 */
const addParticipant = async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id, user_name, role } = req.body;

    const project = await Project.findByPk(id);
    if (!project) {
      return responseFormat(res, false, null, '项目不存在');
    }

    // 检查是否已存在
    const existing = await ProjectParticipant.findOne({
      where: {
        project_id: id,
        user_id
      }
    });

    if (existing) {
      return responseFormat(res, false, null, '该用户已在项目中');
    }

    // 如果没有提供user_name，从用户表获取
    let finalUserName = user_name;
    if (!finalUserName && user_id) {
      const user = await User.findByPk(user_id, { attributes: ['name'] });
      finalUserName = user ? user.name : null;
    }

    const participant = await ProjectParticipant.create({
      project_id: id,
      user_id,
      user_name: finalUserName,
      role,
      join_date: new Date()
    });

    return responseFormat(res, true, participant, '添加成功');
  } catch (error) {
    console.error('添加项目参与人错误:', error);
    return responseFormat(res, false, null, '添加失败');
  }
};

/**
 * 移除项目参与人
 * DELETE /api/projects/:id/participants/:userId
 */
const removeParticipant = async (req, res) => {
  try {
    const { id, userId } = req.params;

    const participant = await ProjectParticipant.findOne({
      where: {
        project_id: id,
        user_id: userId
      }
    });

    if (!participant) {
      return responseFormat(res, false, null, '参与人不存在');
    }

    await participant.destroy();

    return responseFormat(res, true, null, '移除成功');
  } catch (error) {
    console.error('移除项目参与人错误:', error);
    return responseFormat(res, false, null, '移除失败');
  }
};

/**
 * 获取项目统计
 * GET /api/projects/stats
 */
const getProjectStats = async (req, res) => {
  try {
    const { start_date, end_date, project_type } = req.query;

    const where = {};
    if (start_date) {
      where.start_date = { [Op.gte]: start_date };
    }
    if (end_date) {
      where.created_at = { [Op.lte]: end_date };
    }
    if (project_type) {
      where.project_type = project_type;
    }

    // 基础统计
    const totalProjects = await Project.count({ where });

    const statusCounts = await Project.findAll({
      where,
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    const typeCounts = await Project.findAll({
      where,
      attributes: [
        'project_type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['project_type'],
      raw: true
    });

    const stageStatusCounts = await Project.findAll({
      where,
      attributes: [
        'stage_status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['stage_status'],
      raw: true
    });

    // 逾期项目统计
    const overdueProjects = await Project.count({
      where: {
        ...where,
        expected_end_date: {
          [Op.lt]: new Date().toISOString().slice(0, 10)
        },
        status: 1,
        stage_status: { [Op.notIn]: ['completed', 'cancelled'] }
      }
    });

    // 本月新增项目
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthlyNewProjects = await Project.count({
      where: {
        ...where,
        created_at: { [Op.gte]: monthStart }
      }
    });

    // 任务统计
    const taskStats = await ProjectTask.findAll({
      include: [{
        model: Project,
        as: 'project',
        where,
        attributes: []
      }],
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('ProjectTask.id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    return responseFormat(res, true, {
      total_projects: totalProjects,
      status_counts: statusCounts,
      type_counts: typeCounts,
      stage_status_counts: stageStatusCounts,
      overdue_projects: overdueProjects,
      monthly_new_projects: monthlyNewProjects,
      task_stats: taskStats
    }, '获取成功');
  } catch (error) {
    console.error('获取项目统计错误:', error);
    return responseFormat(res, false, null, '获取统计失败');
  }
};

/**
 * 获取逾期项目列表
 * GET /api/projects/overdue
 */
const getOverdueProjects = async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    const today = new Date().toISOString().slice(0, 10);

    const where = {
      expected_end_date: { [Op.lt]: today },
      status: 1,
      stage_status: { [Op.notIn]: ['completed', 'cancelled'] }
    };

    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await Project.findAndCountAll({
      where,
      include: [
        {
          model: ProjectTask,
          as: 'tasks',
          where: {
            expected_end: { [Op.lt]: new Date() },
            status: { [Op.notIn]: ['completed', 'cancelled'] }
          },
          required: true
        }
      ],
      order: [['expected_end_date', 'ASC'], ['priority', 'ASC']],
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
    console.error('获取逾期项目错误:', error);
    return responseFormat(res, false, null, '获取失败');
  }
};

/**
 * 获取我的项目列表
 * GET /api/projects/my
 */
const getMyProjects = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status } = req.query;
    const userId = req.userId;

    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    // 作为创建人、业务员或参与人的项目
    const { count, rows } = await Project.findAndCountAll({
      where: {
        [Op.or]: [
          { created_by: userId },
          { salesman_id: userId },
          { project_manager_id: userId }
        ],
        ...(status ? { status } : {})
      },
      include: [
        {
          model: ProjectParticipant,
          as: 'participants',
          where: { user_id: userId },
          required: false
        },
        {
          model: ProjectTask,
          as: 'tasks',
          where: {
            assignee_id: userId
          },
          required: false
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
    console.error('获取我的项目错误:', error);
    return responseFormat(res, false, null, '获取失败');
  }
};

module.exports = {
  getProjectList,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  transitionProject,
  addParticipant,
  removeParticipant,
  getProjectStats,
  getOverdueProjects,
  getMyProjects
};
