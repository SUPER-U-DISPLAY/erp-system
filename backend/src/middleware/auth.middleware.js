/**
 * 认证中间件
 * Authentication Middleware
 */
const jwt = require('jsonwebtoken');
const { User } = require('../models');

// 加载环境变量
require('dotenv').config();

/**
 * JWT 验证中间件
 * 验证请求头中的 token
 */
const authenticate = async (req, res, next) => {
  try {
    // 获取 token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: '未提供认证令牌，请先登录'
      });
    }

    const token = authHeader.split(' ')[1];

    // 验证 token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 查询用户信息
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用户不存在或已被禁用'
      });
    }

    if (user.status !== 1) {
      return res.status(401).json({
        success: false,
        message: '用户账号已被禁用'
      });
    }

    // 将用户信息挂载到请求对象
    req.user = user;
    req.userId = decoded.id;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: '认证令牌已过期，请重新登录'
      });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: '无效的认证令牌'
      });
    }
    console.error('认证中间件错误:', error);
    return res.status(500).json({
      success: false,
      message: '认证验证失败'
    });
  }
};

/**
 * 角色权限检查中间件
 * @param {string[]} allowedRoles - 允许访问的角色数组
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '请先登录'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: '您没有权限执行此操作'
      });
    }

    next();
  };
};

/**
 * 权限检查中间件
 * @param {string[]} permissions - 需要的权限数组
 */
const checkPermission = (...permissions) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: '请先登录'
        });
      }

      // 管理员拥有所有权限
      if (req.user.role === 'admin') {
        return next();
      }

      // TODO: 从数据库或缓存获取用户完整权限进行比对
      // 当前简化版本只检查角色
      next();
    } catch (error) {
      console.error('权限检查错误:', error);
      return res.status(500).json({
        success: false,
        message: '权限验证失败'
      });
    }
  };
};

/**
 * 部门负责人检查中间件
 */
const isDepartmentManager = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '请先登录'
      });
    }

    // 管理员拥有所有权限
    if (req.user.role === 'admin') {
      return next();
    }

    // TODO: 检查用户是否为指定部门的负责人
    next();
  } catch (error) {
    console.error('部门负责人检查错误:', error);
    return res.status(500).json({
      success: false,
      message: '部门权限验证失败'
    });
  }
};

module.exports = {
  authenticate,
  authorize,
  checkPermission,
  isDepartmentManager
};
