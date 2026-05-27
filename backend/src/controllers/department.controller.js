/**
 * 部门控制器
 * Department Controller
 */
const { Department, User } = require('../models');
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
 * 获取部门树形结构
 * GET /api/departments/tree
 */
const getDepartmentTree = async (req, res) => {
  try {
    const departments = await Department.findAll({
      where: { status: 1 },
      order: [
        ['sort_order', 'ASC'],
        ['created_at', 'ASC']
      ],
      include: [
        {
          model: User,
          as: 'manager',
          attributes: ['id', 'name', 'email', 'avatar']
        }
      ]
    });

    // 构建树形结构
    const tree = buildTree(departments);

    return responseFormat(res, true, tree, '获取成功');
  } catch (error) {
    console.error('获取部门树错误:', error);
    return responseFormat(res, false, null, '获取部门树失败');
  }
};

/**
 * 构建树形结构
 */
const buildTree = (data, parentId = null) => {
  const tree = [];
  data.forEach(item => {
    if (item.parent_id === parentId) {
      const children = buildTree(data, item.id);
      const node = item.toJSON();
      if (children.length > 0) {
        node.children = children;
      }
      tree.push(node);
    }
  });
  return tree;
};

/**
 * 获取部门列表
 * GET /api/departments
 */
const getDepartmentList = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 100,
      name,
      code,
      status
    } = req.query;

    // 构建查询条件
    const where = {};
    if (name) {
      where.name = { [Op.like]: `%${name}%` };
    }
    if (code) {
      where.code = { [Op.like]: `%${code}%` };
    }
    if (status !== undefined) {
      where.status = status;
    }

    // 分页查询
    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await Department.findAndCountAll({
      where,
      order: [
        ['sort_order', 'ASC'],
        ['created_at', 'ASC']
      ],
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
    console.error('获取部门列表错误:', error);
    return responseFormat(res, false, null, '获取部门列表失败');
  }
};

/**
 * 获取部门详情
 * GET /api/departments/:id
 */
const getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const department = await Department.findByPk(id, {
      include: [
        {
          model: User,
          as: 'manager',
          attributes: ['id', 'name', 'email', 'avatar', 'position']
        },
        {
          model: Department,
          as: 'parent',
          attributes: ['id', 'name', 'code']
        },
        {
          model: Department,
          as: 'children',
          attributes: ['id', 'name', 'code'],
          where: { status: 1 },
          required: false
        },
        {
          model: User,
          as: 'users',
          attributes: ['id', 'name', 'email', 'position', 'status'],
          where: { status: 1 },
          required: false
        }
      ]
    });

    if (!department) {
      return responseFormat(res, false, null, '部门不存在');
    }

    return responseFormat(res, true, department, '获取成功');
  } catch (error) {
    console.error('获取部门详情错误:', error);
    return responseFormat(res, false, null, '获取部门详情失败');
  }
};

/**
 * 创建部门
 * POST /api/departments
 */
const createDepartment = async (req, res) => {
  try {
    const {
      name,
      code,
      parent_id,
      manager_id,
      description,
      status,
      sort_order
    } = req.body;

    // 参数验证
    if (!name || !code) {
      return responseFormat(res, false, null, '部门名称和编码不能为空');
    }

    // 检查编码唯一性
    const existingDept = await Department.findOne({ where: { code } });
    if (existingDept) {
      return responseFormat(res, false, null, '该部门编码已存在');
    }

    // 检查父部门是否存在
    if (parent_id) {
      const parentDept = await Department.findByPk(parent_id);
      if (!parentDept) {
        return responseFormat(res, false, null, '指定的父部门不存在');
      }
    }

    // 检查部门经理是否存在
    if (manager_id) {
      const manager = await User.findByPk(manager_id);
      if (!manager) {
        return responseFormat(res, false, null, '指定的部门经理不存在');
      }
    }

    // 创建部门
    const department = await Department.create({
      name,
      code,
      parent_id,
      manager_id,
      description,
      status: status !== undefined ? status : 1,
      sort_order: sort_order || 0
    });

    // 获取完整部门信息
    const departmentData = await Department.findByPk(department.id, {
      include: [
        {
          model: User,
          as: 'manager',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    return responseFormat(res, true, departmentData, '创建成功');
  } catch (error) {
    console.error('创建部门错误:', error);
    return responseFormat(res, false, null, '创建部门失败');
  }
};

/**
 * 更新部门
 * PUT /api/departments/:id
 */
const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      code,
      parent_id,
      manager_id,
      description,
      status,
      sort_order
    } = req.body;

    const department = await Department.findByPk(id);
    if (!department) {
      return responseFormat(res, false, null, '部门不存在');
    }

    // 如果更新编码，检查唯一性
    if (code && code !== department.code) {
      const existingDept = await Department.findOne({ where: { code } });
      if (existingDept) {
        return responseFormat(res, false, null, '该部门编码已存在');
      }
    }

    // 防止循环引用（将自己设为父部门）
    if (parent_id && parent_id === parseInt(id)) {
      return responseFormat(res, false, null, '不能将自己设为父部门');
    }

    // 检查父部门是否存在
    if (parent_id !== undefined && parent_id !== department.parent_id) {
      if (parent_id) {
        // 检查是否会导致循环引用
        let checkId = parent_id;
        while (checkId) {
          if (checkId === parseInt(id)) {
            return responseFormat(res, false, null, '不能将子部门设为父部门');
          }
          const parent = await Department.findByPk(checkId);
          checkId = parent ? parent.parent_id : null;
        }
        const parentDept = await Department.findByPk(parent_id);
        if (!parentDept) {
          return responseFormat(res, false, null, '指定的父部门不存在');
        }
      }
    }

    // 检查部门经理是否存在
    if (manager_id !== undefined && manager_id !== department.manager_id) {
      if (manager_id) {
        const manager = await User.findByPk(manager_id);
        if (!manager) {
          return responseFormat(res, false, null, '指定的部门经理不存在');
        }
      }
    }

    // 构建更新数据
    const updateData = {};
    if (name) updateData.name = name;
    if (code) updateData.code = code;
    if (parent_id !== undefined) updateData.parent_id = parent_id;
    if (manager_id !== undefined) updateData.manager_id = manager_id;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (sort_order !== undefined) updateData.sort_order = sort_order;

    // 更新部门
    await department.update(updateData);

    // 获取更新后的部门信息
    const departmentData = await Department.findByPk(id, {
      include: [
        {
          model: User,
          as: 'manager',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    return responseFormat(res, true, departmentData, '更新成功');
  } catch (error) {
    console.error('更新部门错误:', error);
    return responseFormat(res, false, null, '更新部门失败');
  }
};

/**
 * 删除部门
 * DELETE /api/departments/:id
 */
const deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    const department = await Department.findByPk(id);
    if (!department) {
      return responseFormat(res, false, null, '部门不存在');
    }

    // 检查是否有子部门
    const children = await Department.findAll({ where: { parent_id: id } });
    if (children.length > 0) {
      return responseFormat(res, false, null, '该部门存在子部门，请先删除子部门');
    }

    // 检查是否有用户
    const users = await User.findAll({ where: { department_id: id } });
    if (users.length > 0) {
      return responseFormat(res, false, null, '该部门存在用户，请先转移或删除用户');
    }

    await department.destroy();

    return responseFormat(res, true, null, '删除成功');
  } catch (error) {
    console.error('删除部门错误:', error);
    return responseFormat(res, false, null, '删除部门失败');
  }
};

/**
 * 获取部门成员
 * GET /api/departments/:id/members
 */
const getDepartmentMembers = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, pageSize = 50, status } = req.query;

    const department = await Department.findByPk(id);
    if (!department) {
      return responseFormat(res, false, null, '部门不存在');
    }

    const where = { department_id: id };
    if (status !== undefined) {
      where.status = status;
    }

    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      order: [['created_at', 'DESC']],
      limit,
      offset
    });

    return responseFormat(res, true, {
      department: {
        id: department.id,
        name: department.name,
        code: department.code
      },
      list: rows,
      total: count,
      page: parseInt(page),
      pageSize: limit,
      totalPages: Math.ceil(count / limit)
    }, '获取成功');
  } catch (error) {
    console.error('获取部门成员错误:', error);
    return responseFormat(res, false, null, '获取部门成员失败');
  }
};

/**
 * 设置部门经理
 * PUT /api/departments/:id/manager
 */
const setDepartmentManager = async (req, res) => {
  try {
    const { id } = req.params;
    const { manager_id } = req.body;

    const department = await Department.findByPk(id);
    if (!department) {
      return responseFormat(res, false, null, '部门不存在');
    }

    // 检查部门经理是否存在
    if (manager_id) {
      const manager = await User.findByPk(manager_id);
      if (!manager) {
        return responseFormat(res, false, null, '指定的部门经理不存在');
      }
      // 将部门经理分配到该部门
      await User.update({ department_id: id }, { where: { id: manager_id } });
    }

    await department.update({ manager_id });

    return responseFormat(res, true, null, '设置成功');
  } catch (error) {
    console.error('设置部门经理错误:', error);
    return responseFormat(res, false, null, '设置部门经理失败');
  }
};

module.exports = {
  getDepartmentTree,
  getDepartmentList,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getDepartmentMembers,
  setDepartmentManager
};
