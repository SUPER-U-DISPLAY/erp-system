/**
 * 用户控制器
 * User Controller
 */
const bcrypt = require('bcryptjs');
const { User, Department, Role } = require('../models');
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
 * 获取用户列表
 * GET /api/users
 */
const getUserList = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      name,
      email,
      role,
      department_id,
      status
    } = req.query;

    // 构建查询条件
    const where = {};
    if (name) {
      where.name = { [Op.like]: `%${name}%` };
    }
    if (email) {
      where.email = { [Op.like]: `%${email}%` };
    }
    if (role) {
      where.role = role;
    }
    if (department_id) {
      where.department_id = department_id;
    }
    if (status !== undefined) {
      where.status = status;
    }

    // 分页查询
    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Department,
          as: 'department',
          attributes: ['id', 'name', 'code']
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
    console.error('获取用户列表错误:', error);
    return responseFormat(res, false, null, '获取用户列表失败');
  }
};

/**
 * 获取用户详情
 * GET /api/users/:id
 */
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Department,
          as: 'department',
          attributes: ['id', 'name', 'code', 'manager_id']
        }
      ]
    });

    if (!user) {
      return responseFormat(res, false, null, '用户不存在');
    }

    return responseFormat(res, true, user, '获取成功');
  } catch (error) {
    console.error('获取用户详情错误:', error);
    return responseFormat(res, false, null, '获取用户详情失败');
  }
};

/**
 * 创建用户
 * POST /api/users
 */
const createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      avatar,
      department_id,
      position,
      role
    } = req.body;

    // 参数验证
    if (!name || !email || !password) {
      return responseFormat(res, false, null, '用户名、邮箱和密码不能为空');
    }

    // 检查邮箱唯一性
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return responseFormat(res, false, null, '该邮箱已被注册');
    }

    // 检查部门是否存在
    if (department_id) {
      const department = await Department.findByPk(department_id);
      if (!department) {
        return responseFormat(res, false, null, '指定的部门不存在');
      }
    }

    // 密码加密
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      avatar,
      department_id,
      position,
      role: role || 'employee'
    });

    // 获取完整用户信息
    const userData = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Department,
          as: 'department',
          attributes: ['id', 'name', 'code']
        }
      ]
    });

    return responseFormat(res, true, userData, '创建成功');
  } catch (error) {
    console.error('创建用户错误:', error);
    return responseFormat(res, false, null, '创建用户失败');
  }
};

/**
 * 更新用户
 * PUT /api/users/:id
 */
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      email,
      password,
      phone,
      avatar,
      department_id,
      position,
      role,
      status
    } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return responseFormat(res, false, null, '用户不存在');
    }

    // 如果更新邮箱，检查唯一性
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return responseFormat(res, false, null, '该邮箱已被注册');
      }
    }

    // 如果更新部门，检查部门是否存在
    if (department_id !== undefined && department_id !== user.department_id) {
      if (department_id) {
        const department = await Department.findByPk(department_id);
        if (!department) {
          return responseFormat(res, false, null, '指定的部门不存在');
        }
      }
    }

    // 构建更新数据
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (password) updateData.password = await bcrypt.hash(password, 10);
    if (phone !== undefined) updateData.phone = phone;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (department_id !== undefined) updateData.department_id = department_id;
    if (position !== undefined) updateData.position = position;
    if (role) updateData.role = role;
    if (status !== undefined) updateData.status = status;

    // 更新用户
    await user.update(updateData);

    // 获取更新后的用户信息
    const userData = await User.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Department,
          as: 'department',
          attributes: ['id', 'name', 'code']
        }
      ]
    });

    return responseFormat(res, true, userData, '更新成功');
  } catch (error) {
    console.error('更新用户错误:', error);
    return responseFormat(res, false, null, '更新用户失败');
  }
};

/**
 * 删除用户
 * DELETE /api/users/:id
 */
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // 不能删除自己
    if (parseInt(id) === req.userId) {
      return responseFormat(res, false, null, '不能删除当前登录用户');
    }

    const user = await User.findByPk(id);
    if (!user) {
      return responseFormat(res, false, null, '用户不存在');
    }

    await user.destroy();

    return responseFormat(res, true, null, '删除成功');
  } catch (error) {
    console.error('删除用户错误:', error);
    return responseFormat(res, false, null, '删除用户失败');
  }
};

/**
 * 批量删除用户
 * DELETE /api/users/batch
 */
const batchDeleteUsers = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return responseFormat(res, false, null, '请选择要删除的用户');
    }

    // 排除当前登录用户
    const filteredIds = ids.filter(id => id !== req.userId);

    if (filteredIds.length === 0) {
      return responseFormat(res, false, null, '不能删除当前登录用户');
    }

    const deletedCount = await User.destroy({
      where: { id: filteredIds }
    });

    return responseFormat(res, true, { count: deletedCount }, `成功删除 ${deletedCount} 个用户`);
  } catch (error) {
    console.error('批量删除用户错误:', error);
    return responseFormat(res, false, null, '批量删除用户失败');
  }
};

/**
 * 重置用户密码
 * POST /api/users/:id/reset-password
 */
const resetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return responseFormat(res, false, null, '用户不存在');
    }

    // 使用默认密码或新密码
    const password = newPassword || '123456';
    const hashedPassword = await bcrypt.hash(password, 10);

    await user.update({ password: hashedPassword });

    return responseFormat(res, true, null, '密码重置成功');
  } catch (error) {
    console.error('重置密码错误:', error);
    return responseFormat(res, false, null, '重置密码失败');
  }
};

module.exports = {
  getUserList,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  batchDeleteUsers,
  resetPassword
};
