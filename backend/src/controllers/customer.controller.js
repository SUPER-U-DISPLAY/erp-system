/**
 * 客户控制器
 * Customer Controller
 */
const { Customer, User, CustomerField } = require('../models');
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
 * 生成客户编码
 */
const generateCustomerCode = async () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const prefix = `C${year}${month}`;

  // 查找当月最大编号
  const lastCustomer = await Customer.findOne({
    where: {
      code: { [Op.like]: `${prefix}%` }
    },
    order: [['code', 'DESC']]
  });

  let seq = 1;
  if (lastCustomer && lastCustomer.code) {
    const lastSeq = parseInt(lastCustomer.code.slice(-4));
    seq = lastSeq + 1;
  }

  return `${prefix}${String(seq).padStart(4, '0')}`;
};

/**
 * 获取客户列表
 * GET /api/customers
 */
const getCustomerList = async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      name,
      code,
      type,
      level,
      source,
      industry,
      country,
      city,
      status,
      salesman_id,
      keyword
    } = req.query;

    // 构建查询条件
    const where = {};
    if (name) {
      where.name = { [Op.like]: `%${name}%` };
    }
    if (code) {
      where.code = { [Op.like]: `%${code}%` };
    }
    if (type) {
      where.type = type;
    }
    if (level) {
      where.level = level;
    }
    if (source) {
      where.source = { [Op.like]: `%${source}%` };
    }
    if (industry) {
      where.industry = { [Op.like]: `%${industry}%` };
    }
    if (country) {
      where.country = { [Op.like]: `%${country}%` };
    }
    if (city) {
      where.city = { [Op.like]: `%${city}%` };
    }
    if (status !== undefined) {
      where.status = status;
    }
    if (salesman_id) {
      where.salesman_id = salesman_id;
    }
    // 模糊搜索关键字
    if (keyword) {
      where[Op.or] = [
        { name: { [Op.like]: `%${keyword}%` } },
        { code: { [Op.like]: `%${keyword}%` } },
        { contact_name: { [Op.like]: `%${keyword}%` } },
        { contact_phone: { [Op.like]: `%${keyword}%` } },
        { contact_email: { [Op.like]: `%${keyword}%` } },
        { industry: { [Op.like]: `%${keyword}%` } }
      ];
    }

    // 分页查询
    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await Customer.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'salesman',
          attributes: ['id', 'name', 'email', 'phone']
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name']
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
    console.error('获取客户列表错误:', error);
    return responseFormat(res, false, null, '获取客户列表失败');
  }
};

/**
 * 获取客户详情
 * GET /api/customers/:id
 */
const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await Customer.findByPk(id, {
      include: [
        {
          model: User,
          as: 'salesman',
          attributes: ['id', 'name', 'email', 'phone', 'avatar']
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name']
        }
      ]
    });

    if (!customer) {
      return responseFormat(res, false, null, '客户不存在');
    }

    return responseFormat(res, true, customer, '获取成功');
  } catch (error) {
    console.error('获取客户详情错误:', error);
    return responseFormat(res, false, null, '获取客户详情失败');
  }
};

/**
 * 创建客户
 * POST /api/customers
 */
const createCustomer = async (req, res) => {
  try {
    const {
      name,
      type,
      level,
      source,
      industry,
      country,
      city,
      contact_name,
      contact_phone,
      contact_email,
      address,
      website,
      business_scope,
      custom_fields,
      salesman_id,
      status,
      remark
    } = req.body;

    // 参数验证
    if (!name) {
      return responseFormat(res, false, null, '客户名称不能为空');
    }

    // 生成客户编码
    const code = await generateCustomerCode();

    // 检查业务员是否存在
    if (salesman_id) {
      const salesman = await User.findByPk(salesman_id);
      if (!salesman) {
        return responseFormat(res, false, null, '指定的业务员不存在');
      }
    }

    // 创建客户
    const customer = await Customer.create({
      name,
      code,
      type,
      level,
      source,
      industry,
      country,
      city,
      contact_name,
      contact_phone,
      contact_email,
      address,
      website,
      business_scope,
      custom_fields,
      salesman_id,
      status: status || 1,
      remark,
      created_by: req.userId || null
    });

    // 获取完整客户信息
    const customerData = await Customer.findByPk(customer.id, {
      include: [
        {
          model: User,
          as: 'salesman',
          attributes: ['id', 'name', 'email', 'phone']
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name']
        }
      ]
    });

    return responseFormat(res, true, customerData, '创建成功');
  } catch (error) {
    console.error('创建客户错误:', error);
    return responseFormat(res, false, null, '创建客户失败');
  }
};

/**
 * 更新客户
 * PUT /api/customers/:id
 */
const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      type,
      level,
      source,
      industry,
      country,
      city,
      contact_name,
      contact_phone,
      contact_email,
      address,
      website,
      business_scope,
      custom_fields,
      salesman_id,
      status,
      remark
    } = req.body;

    const customer = await Customer.findByPk(id);
    if (!customer) {
      return responseFormat(res, false, null, '客户不存在');
    }

    // 如果更新业务员，检查是否存在
    if (salesman_id !== undefined && salesman_id !== customer.salesman_id) {
      if (salesman_id) {
        const salesman = await User.findByPk(salesman_id);
        if (!salesman) {
          return responseFormat(res, false, null, '指定的业务员不存在');
        }
      }
    }

    // 构建更新数据
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (type !== undefined) updateData.type = type;
    if (level !== undefined) updateData.level = level;
    if (source !== undefined) updateData.source = source;
    if (industry !== undefined) updateData.industry = industry;
    if (country !== undefined) updateData.country = country;
    if (city !== undefined) updateData.city = city;
    if (contact_name !== undefined) updateData.contact_name = contact_name;
    if (contact_phone !== undefined) updateData.contact_phone = contact_phone;
    if (contact_email !== undefined) updateData.contact_email = contact_email;
    if (address !== undefined) updateData.address = address;
    if (website !== undefined) updateData.website = website;
    if (business_scope !== undefined) updateData.business_scope = business_scope;
    if (custom_fields !== undefined) updateData.custom_fields = custom_fields;
    if (salesman_id !== undefined) updateData.salesman_id = salesman_id;
    if (status !== undefined) updateData.status = status;
    if (remark !== undefined) updateData.remark = remark;

    // 更新客户
    await customer.update(updateData);

    // 获取更新后的客户信息
    const customerData = await Customer.findByPk(id, {
      include: [
        {
          model: User,
          as: 'salesman',
          attributes: ['id', 'name', 'email', 'phone']
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name']
        }
      ]
    });

    return responseFormat(res, true, customerData, '更新成功');
  } catch (error) {
    console.error('更新客户错误:', error);
    return responseFormat(res, false, null, '更新客户失败');
  }
};

/**
 * 删除客户
 * DELETE /api/customers/:id
 */
const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await Customer.findByPk(id);
    if (!customer) {
      return responseFormat(res, false, null, '客户不存在');
    }

    await customer.destroy();

    return responseFormat(res, true, null, '删除成功');
  } catch (error) {
    console.error('删除客户错误:', error);
    return responseFormat(res, false, null, '删除客户失败');
  }
};

/**
 * 批量删除客户
 * DELETE /api/customers/batch
 */
const batchDeleteCustomers = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return responseFormat(res, false, null, '请选择要删除的客户');
    }

    const deletedCount = await Customer.destroy({
      where: { id: ids }
    });

    return responseFormat(res, true, { count: deletedCount }, `成功删除 ${deletedCount} 个客户`);
  } catch (error) {
    console.error('批量删除客户错误:', error);
    return responseFormat(res, false, null, '批量删除客户失败');
  }
};

/**
 * 批量更新客户状态
 * PUT /api/customers/batch/status
 */
const batchUpdateStatus = async (req, res) => {
  try {
    const { ids, status } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return responseFormat(res, false, null, '请选择要更新的客户');
    }

    if (status === undefined || ![0, 1, 2, 3].includes(parseInt(status))) {
      return responseFormat(res, false, null, '无效的状态值');
    }

    const updatedCount = await Customer.update(
      { status },
      { where: { id: ids } }
    );

    return responseFormat(res, true, { count: updatedCount[0] }, `成功更新 ${updatedCount[0]} 个客户状态`);
  } catch (error) {
    console.error('批量更新客户状态错误:', error);
    return responseFormat(res, false, null, '批量更新客户状态失败');
  }
};

/**
 * 批量分配业务员
 * PUT /api/customers/batch/salesman
 */
const batchAssignSalesman = async (req, res) => {
  try {
    const { ids, salesman_id } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return responseFormat(res, false, null, '请选择要分配的客户');
    }

    // 检查业务员是否存在
    if (salesman_id) {
      const salesman = await User.findByPk(salesman_id);
      if (!salesman) {
        return responseFormat(res, false, null, '指定的业务员不存在');
      }
    }

    const updatedCount = await Customer.update(
      { salesman_id },
      { where: { id: ids } }
    );

    return responseFormat(res, true, { count: updatedCount[0] }, `成功分配 ${updatedCount[0]} 个客户`);
  } catch (error) {
    console.error('批量分配业务员错误:', error);
    return responseFormat(res, false, null, '批量分配业务员失败');
  }
};

/**
 * 获取客户统计
 * GET /api/customers/stats
 */
const getCustomerStats = async (req, res) => {
  try {
    const stats = await Customer.findAll({
      attributes: [
        'status',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    });

    const levelStats = await Customer.findAll({
      attributes: [
        'level',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['level'],
      raw: true
    });

    const typeStats = await Customer.findAll({
      attributes: [
        'type',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['type'],
      raw: true
    });

    // 格式化统计数据
    const statusMap = {
      0: { label: '已流失', name: '流失' },
      1: { label: '潜在客户', name: '潜在' },
      2: { label: '跟进中', name: '跟进中' },
      3: { label: '已成交', name: '成交' }
    };

    const formattedStats = {
      total: 0,
      byStatus: [],
      byLevel: [],
      byType: []
    };

    stats.forEach(item => {
      const statusInfo = statusMap[item.status] || { label: '未知', name: '未知' };
      formattedStats.byStatus.push({
        status: item.status,
        label: statusInfo.label,
        count: parseInt(item.count)
      });
      formattedStats.total += parseInt(item.count);
    });

    levelStats.forEach(item => {
      formattedStats.byLevel.push({
        level: item.level,
        count: parseInt(item.count)
      });
    });

    typeStats.forEach(item => {
      formattedStats.byType.push({
        type: item.type,
        count: parseInt(item.count)
      });
    });

    return responseFormat(res, true, formattedStats, '获取成功');
  } catch (error) {
    console.error('获取客户统计错误:', error);
    return responseFormat(res, false, null, '获取客户统计失败');
  }
};

/**
 * 转移客户给其他业务员
 * PUT /api/customers/:id/transfer
 */
const transferCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { salesman_id } = req.body;

    if (!salesman_id) {
      return responseFormat(res, false, null, '请指定目标业务员');
    }

    const customer = await Customer.findByPk(id);
    if (!customer) {
      return responseFormat(res, false, null, '客户不存在');
    }

    // 检查业务员是否存在
    const salesman = await User.findByPk(salesman_id);
    if (!salesman) {
      return responseFormat(res, false, null, '指定的业务员不存在');
    }

    await customer.update({ salesman_id });

    const customerData = await Customer.findByPk(id, {
      include: [
        {
          model: User,
          as: 'salesman',
          attributes: ['id', 'name', 'email', 'phone']
        }
      ]
    });

    return responseFormat(res, true, customerData, '转移成功');
  } catch (error) {
    console.error('转移客户错误:', error);
    return responseFormat(res, false, null, '转移客户失败');
  }
};

module.exports = {
  getCustomerList,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  batchDeleteCustomers,
  batchUpdateStatus,
  batchAssignSalesman,
  getCustomerStats,
  transferCustomer
};
