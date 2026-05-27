/**
 * 认证控制器
 * Auth Controller
 */
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User, Department } = require('../models');
const { authenticate } = require('../middleware/auth.middleware');

// 加载环境变量
require('dotenv').config();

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
 * 用户注册
 * POST /api/auth/register
 */
const register = async (req, res) => {
  try {
    const { name, email, password, phone, department_id, position, role } = req.body;

    // 参数验证
    if (!name || !email || !password) {
      return responseFormat(res, false, null, '用户名、邮箱和密码不能为空');
    }

    // 检查邮箱是否已被注册
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return responseFormat(res, false, null, '该邮箱已被注册');
    }

    // 密码加密
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      department_id,
      position,
      role: role || 'employee'
    });

    // 生成 token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // 移除密码返回用户信息
    const userData = user.toJSON();
    delete userData.password;

    return responseFormat(res, true, {
      user: userData,
      token
    }, '注册成功');
  } catch (error) {
    console.error('注册错误:', error);
    return responseFormat(res, false, null, '注册失败: ' + error.message);
  }
};

/**
 * 用户登录
 * POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 参数验证
    if (!email || !password) {
      return responseFormat(res, false, null, '邮箱和密码不能为空');
    }

    // 查找用户
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return responseFormat(res, false, null, '邮箱或密码错误');
    }

    // 检查用户状态
    if (user.status !== 1) {
      return responseFormat(res, false, null, '账号已被禁用，请联系管理员');
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return responseFormat(res, false, null, '邮箱或密码错误');
    }

    // 更新最后登录时间
    await user.update({ last_login: new Date() });

    // 生成 token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // 获取用户部门信息
    let department = null;
    if (user.department_id) {
      department = await Department.findByPk(user.department_id);
    }

    // 移除密码返回用户信息
    const userData = user.toJSON();
    delete userData.password;

    return responseFormat(res, true, {
      user: userData,
      department,
      token
    }, '登录成功');
  } catch (error) {
    console.error('登录错误:', error);
    return responseFormat(res, false, null, '登录失败: ' + error.message);
  }
};

/**
 * 用户登出
 * POST /api/auth/logout
 */
const logout = async (req, res) => {
  try {
    // 在服务端可以添加 token 黑名单机制
    // 当前简化版本，前端清除 token 即可
    return responseFormat(res, true, null, '登出成功');
  } catch (error) {
    console.error('登出错误:', error);
    return responseFormat(res, false, null, '登出失败');
  }
};

/**
 * 获取当前用户信息
 * GET /api/auth/me
 */
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Department,
          as: 'department',
          attributes: ['id', 'name', 'code']
        }
      ]
    });

    if (!user) {
      return responseFormat(res, false, null, '用户不存在');
    }

    return responseFormat(res, true, user, '获取成功');
  } catch (error) {
    console.error('获取当前用户错误:', error);
    return responseFormat(res, false, null, '获取用户信息失败');
  }
};

/**
 * 修改密码
 * PUT /api/auth/change-password
 */
const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.userId;

    // 参数验证
    if (!oldPassword || !newPassword) {
      return responseFormat(res, false, null, '旧密码和新密码不能为空');
    }

    // 获取用户
    const user = await User.findByPk(userId);
    if (!user) {
      return responseFormat(res, false, null, '用户不存在');
    }

    // 验证旧密码
    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      return responseFormat(res, false, null, '旧密码错误');
    }

    // 新密码加密
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 更新密码
    await user.update({ password: hashedPassword });

    return responseFormat(res, true, null, '密码修改成功');
  } catch (error) {
    console.error('修改密码错误:', error);
    return responseFormat(res, false, null, '修改密码失败');
  }
};

/**
 * 刷新 Token
 * POST /api/auth/refresh-token
 */
const refreshToken = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId);
    if (!user) {
      return responseFormat(res, false, null, '用户不存在');
    }

    // 生成新 token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    return responseFormat(res, true, { token }, 'Token 刷新成功');
  } catch (error) {
    console.error('刷新 Token 错误:', error);
    return responseFormat(res, false, null, 'Token 刷新失败');
  }
};

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
  changePassword,
  refreshToken
};
