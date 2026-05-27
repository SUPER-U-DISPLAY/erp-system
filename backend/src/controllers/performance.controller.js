/**
 * 业绩控制器
 * Performance Controller
 */
const { Performance, User, Department, Customer } = require('../models');
const { Op, fn, col, literal } = require('sequelize');

/**
 * 统一响应格式
 */
const responseFormat = (res, success, data = null, message = '') => {
  return res.json({ success, data, message });
};

/**
 * 获取业绩列表
 * GET /api/performances
 */
const getPerformanceList = async (req, res) => {
  try {
    const {
      page = 1, pageSize = 10,
      order_name, customer_name, order_no, order_type,
      customer_level, is_new_customer, customer_type, customer_source, currency,
      status, created_by, start_date, end_date
    } = req.query;

    const where = {};
    if (order_name) where.order_name = { [Op.like]: `%${order_name}%` };
    if (customer_name) where.customer_name = { [Op.like]: `%${customer_name}%` };
    if (order_no) where.order_no = { [Op.like]: `%${order_no}%` };
    if (order_type) where.order_type = order_type;
    if (customer_level) where.customer_level = customer_level;
    if (is_new_customer) where.is_new_customer = is_new_customer;
    if (customer_type) where.customer_type = customer_type;
    if (customer_source) where.customer_source = customer_source;
    if (currency) where.currency = currency;
    if (status !== undefined) where.status = status;
    if (created_by) where.created_by = created_by;
    if (start_date) where.created_at = { ...where.created_at, [Op.gte]: start_date };
    if (end_date) where.created_at = { ...where.created_at, [Op.lte]: end_date + ' 23:59:59' };

    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await Performance.findAndCountAll({
      where,
      include: [{
        model: User, as: 'creator',
        attributes: ['id', 'name', 'email'],
        include: [{ model: Department, as: 'department', attributes: ['id', 'name'] }]
      }],
      order: [['created_at', 'DESC']],
      limit, offset
    });

    return responseFormat(res, true, {
      list: rows, total: count,
      page: parseInt(page), pageSize: limit,
      totalPages: Math.ceil(count / limit)
    }, '获取成功');
  } catch (error) {
    console.error('获取业绩列表错误:', error);
    return responseFormat(res, false, null, '获取业绩列表失败');
  }
};

/**
 * 获取业绩详情
 * GET /api/performances/:id
 */
const getPerformanceById = async (req, res) => {
  try {
    const performance = await Performance.findByPk(req.params.id, {
      include: [{
        model: User, as: 'creator',
        attributes: ['id', 'name', 'email'],
        include: [{ model: Department, as: 'department', attributes: ['id', 'name'] }]
      }]
    });
    if (!performance) return responseFormat(res, false, null, '业绩记录不存在');
    return responseFormat(res, true, performance, '获取成功');
  } catch (error) {
    console.error('获取业绩详情错误:', error);
    return responseFormat(res, false, null, '获取业绩详情失败');
  }
};

/**
 * 创建业绩
 * POST /api/performances
 */
const createPerformance = async (req, res) => {
  try {
    const {
      order_type, order_no, order_name,
      customer_id, customer_name, customer_level, is_new_customer, customer_type, customer_source,
      amount, currency, trade_terms,
      baojia_name, sheji_name, gongyi_name, xiadan_name,
      remark, report_date
    } = req.body;

    if (!order_type || !order_no || !order_name) {
      return responseFormat(res, false, null, '订单类型、订单编号和订单名称不能为空');
    }

    // 如果选择了关联客户，自动填充客户信息
    let finalCustomerName = customer_name || '';
    let finalCustomerLevel = customer_level || '';
    let finalCustomerType = customer_type || '';
    let finalIsNewCustomer = is_new_customer || '';
    let finalCustomerSource = customer_source || '';

    if (customer_id) {
      const customer = await Customer.findByPk(customer_id);
      if (customer) {
        finalCustomerName = finalCustomerName || customer.name;
        if (!finalCustomerLevel && customer.level) finalCustomerLevel = customer.level;
        if (!finalCustomerType && customer.type) {
          const typeMap = { '终端': 'terminal', '品牌': 'brand', '中间商': 'intermediary', '设计公司': 'design_co', '安装公司': 'install_co' };
          finalCustomerType = typeMap[customer.type] || customer.type;
        }
        if (!finalCustomerSource && customer.source) {
          const sourceMap = { '官网': 'official', '阿里U1': 'aliu1', '阿里U2': 'aliu2', '阿里U3': 'aliu3', '阿里U4': 'aliu4', '客户介绍': 'referral', '开发': 'development', '展会': 'exhibition', '海外地推': 'overseas' };
          finalCustomerSource = sourceMap[customer.source] || customer.source;
        }
      }
    }

    // 创建业绩记录，支持自定义创建时间
    const createData = {
      order_type, order_no, order_name,
      customer_id: customer_id || null,
      customer_name: finalCustomerName,
      customer_level: finalCustomerLevel,
      is_new_customer: finalIsNewCustomer,
      customer_type: finalCustomerType,
      customer_source: finalCustomerSource,
      amount: amount || 0,
      currency: currency || 'USD',
      trade_terms: trade_terms || '',
      baojia_name: baojia_name || '',
      sheji_name: sheji_name || '',
      gongyi_name: gongyi_name || '',
      xiadan_name: xiadan_name || '',
      remark,
      status: 1,
      created_by: req.userId
    };

    // 如果提供了 report_date，使用它来设置创建时间
    // silent: true 防止 Sequelize 自动覆盖 created_at
    const createOptions = {};
    if (report_date) {
      createOptions.silent = true;
      createData.created_at = new Date(report_date + 'T00:00:00');
    }

    const performance = await Performance.create(createData, createOptions);

    const performanceData = await Performance.findByPk(performance.id, {
      include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }]
    });

    return responseFormat(res, true, performanceData, '创建成功');
  } catch (error) {
    console.error('创建业绩错误:', error);
    return responseFormat(res, false, null, '创建业绩失败');
  }
};

/**
 * 更新业绩
 * PUT /api/performances/:id
 */
const updatePerformance = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      order_type, order_no, order_name,
      customer_id, customer_name, customer_level, is_new_customer, customer_type, customer_source,
      amount, currency, trade_terms,
      baojia_name, sheji_name, gongyi_name, xiadan_name,
      remark, status
    } = req.body;

    const performance = await Performance.findByPk(id);
    if (!performance) return responseFormat(res, false, null, '业绩记录不存在');

    const updateData = {};
    if (order_type !== undefined) updateData.order_type = order_type;
    if (order_no !== undefined) updateData.order_no = order_no;
    if (order_name !== undefined) updateData.order_name = order_name;
    if (customer_id !== undefined) updateData.customer_id = customer_id;
    if (customer_name !== undefined) updateData.customer_name = customer_name;
    if (customer_level !== undefined) updateData.customer_level = customer_level;
    if (is_new_customer !== undefined) updateData.is_new_customer = is_new_customer;
    if (customer_type !== undefined) updateData.customer_type = customer_type;
    if (customer_source !== undefined) updateData.customer_source = customer_source;
    if (amount !== undefined) updateData.amount = amount;
    if (currency !== undefined) updateData.currency = currency;
    if (trade_terms !== undefined) updateData.trade_terms = trade_terms;
    if (baojia_name !== undefined) updateData.baojia_name = baojia_name;
    if (sheji_name !== undefined) updateData.sheji_name = sheji_name;
    if (gongyi_name !== undefined) updateData.gongyi_name = gongyi_name;
    if (xiadan_name !== undefined) updateData.xiadan_name = xiadan_name;
    if (remark !== undefined) updateData.remark = remark;
    if (status !== undefined) updateData.status = status;

    // 如果更新了关联客户，自动填充
    if (customer_id !== undefined && customer_id) {
      const customer = await Customer.findByPk(customer_id);
      if (customer) {
        if (!updateData.customer_name) updateData.customer_name = customer.name;
        if (!updateData.customer_level && customer.level) updateData.customer_level = customer.level;
        if (!updateData.customer_type && customer.type) {
          const typeMap = { '终端': 'terminal', '品牌': 'brand', '中间商': 'intermediary', '设计公司': 'design_co', '安装公司': 'install_co' };
          updateData.customer_type = typeMap[customer.type] || customer.type;
        }
        if (!updateData.customer_source && customer.source) {
          const sourceMap = { '官网': 'official', '阿里U1': 'aliu1', '阿里U2': 'aliu2', '阿里U3': 'aliu3', '阿里U4': 'aliu4', '客户介绍': 'referral', '开发': 'development', '展会': 'exhibition', '海外地推': 'overseas' };
          updateData.customer_source = sourceMap[customer.source] || customer.source;
        }
      }
    }

    await performance.update(updateData);

    const performanceData = await Performance.findByPk(id, {
      include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }]
    });

    return responseFormat(res, true, performanceData, '更新成功');
  } catch (error) {
    console.error('更新业绩错误:', error);
    return responseFormat(res, false, null, '更新业绩失败');
  }
};

/**
 * 删除业绩
 */
const deletePerformance = async (req, res) => {
  try {
    const performance = await Performance.findByPk(req.params.id);
    if (!performance) return responseFormat(res, false, null, '业绩记录不存在');
    await performance.destroy();
    return responseFormat(res, true, null, '删除成功');
  } catch (error) {
    console.error('删除业绩错误:', error);
    return responseFormat(res, false, null, '删除业绩失败');
  }
};

/**
 * 批量删除业绩
 */
const batchDeletePerformances = async (req, res) => {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return responseFormat(res, false, null, '请选择要删除的业绩记录');
    }
    const deletedCount = await Performance.destroy({ where: { id: ids } });
    return responseFormat(res, true, { count: deletedCount }, `成功删除 ${deletedCount} 条业绩记录`);
  } catch (error) {
    console.error('批量删除业绩错误:', error);
    return responseFormat(res, false, null, '批量删除业绩失败');
  }
};

/**
 * 个人业绩统计
 * GET /api/performances/stats/personal
 */
const getPersonalStats = async (req, res) => {
  try {
    const { user_id, start_date, end_date, group_by = 'month' } = req.query;
    const targetUserId = user_id || req.userId;

    const where = { status: 1, created_by: targetUserId };
    if (start_date) where.created_at = { ...where.created_at, [Op.gte]: start_date };
    if (end_date) where.created_at = { ...where.created_at, [Op.lte]: end_date + ' 23:59:59' };

    let dateFormat = group_by === 'year' ? '%Y' : group_by === 'quarter' ? '%Y-Q' : '%Y-%m';

    const stats = await Performance.findAll({
      where,
      attributes: [
        [literal(`strftime('${dateFormat}', created_at)`), 'period'],
        [fn('COUNT', col('id')), 'order_count'],
        [fn('SUM', col('amount')), 'total_amount'],
      ],
      group: [literal(`strftime('${dateFormat}', created_at)`)],
      order: [[literal('period'), 'ASC']],
      raw: true
    });

    const totalStats = await Performance.findOne({
      where,
      attributes: [
        [fn('COUNT', col('id')), 'order_count'],
        [fn('SUM', col('amount')), 'total_amount'],
      ],
      raw: true
    });

    return responseFormat(res, true, {
      byPeriod: stats.map(item => ({
        period: item.period,
        order_count: parseInt(item.order_count) || 0,
        total_amount: parseFloat(item.total_amount) || 0,
      })),
      summary: {
        order_count: parseInt(totalStats?.order_count) || 0,
        total_amount: parseFloat(totalStats?.total_amount) || 0,
      }
    }, '获取成功');
  } catch (error) {
    console.error('获取个人业绩统计错误:', error);
    return responseFormat(res, false, null, '获取个人业绩统计失败');
  }
};

/**
 * 公司业绩统计
 * GET /api/performances/stats/company
 */
const getCompanyStats = async (req, res) => {
  try {
    const { start_date, end_date, group_by = 'month' } = req.query;
    const where = { status: 1 };
    if (start_date) where.created_at = { ...where.created_at, [Op.gte]: start_date };
    if (end_date) where.created_at = { ...where.created_at, [Op.lte]: end_date + ' 23:59:59' };

    let dateFormat = group_by === 'year' ? '%Y' : group_by === 'quarter' ? '%Y-Q' : '%Y-%m';

    // 按订单类型统计
    const typeStats = await Performance.findAll({
      where,
      attributes: ['order_type', [fn('COUNT', col('id')), 'order_count'], [fn('SUM', col('amount')), 'total_amount']],
      group: ['order_type'], raw: true
    });

    // 按币种统计
    const currencyStats = await Performance.findAll({
      where,
      attributes: ['currency', [fn('COUNT', col('id')), 'order_count'], [fn('SUM', col('amount')), 'total_amount']],
      group: ['currency'], raw: true
    });

    // 按时间趋势
    const trendStats = await Performance.findAll({
      where,
      attributes: [
        [literal(`strftime('${dateFormat}', created_at)`), 'period'],
        [fn('COUNT', col('id')), 'order_count'],
        [fn('SUM', col('amount')), 'total_amount'],
      ],
      group: [literal(`strftime('${dateFormat}', created_at)`)],
      order: [[literal('period'), 'ASC']],
      raw: true
    });

    // 按客户等级统计
    const levelStats = await Performance.findAll({
      where,
      attributes: ['customer_level', [fn('COUNT', col('id')), 'order_count'], [fn('SUM', col('amount')), 'total_amount']],
      group: ['customer_level'], raw: true
    });

    // 按新老客户统计
    const newCustomerStats = await Performance.findAll({
      where,
      attributes: ['is_new_customer', [fn('COUNT', col('id')), 'order_count'], [fn('SUM', col('amount')), 'total_amount']],
      group: ['is_new_customer'], raw: true
    });

    // 总计
    const totalStats = await Performance.findOne({
      where,
      attributes: [
        [fn('COUNT', col('id')), 'order_count'],
        [fn('SUM', col('amount')), 'total_amount'],
      ],
      raw: true
    });

    const currencyLabels = { USD: '美金', AUD: '澳币', EUR: '欧元', CNY: '人民币', OTHER: '其他' };
    const orderTypeLabels = { design: '设计单', cargo: '大货单' };
    const newCustomerLabels = { new_first: '新客首单', new_return: '新客返单', old: '老客户' };

    return responseFormat(res, true, {
      summary: {
        order_count: parseInt(totalStats?.order_count) || 0,
        total_amount: parseFloat(totalStats?.total_amount) || 0,
      },
      byOrderType: typeStats.map(item => ({
        order_type: item.order_type,
        order_type_label: orderTypeLabels[item.order_type] || item.order_type,
        order_count: parseInt(item.order_count) || 0,
        total_amount: parseFloat(item.total_amount) || 0,
      })),
      byCurrency: currencyStats.map(item => ({
        currency: item.currency,
        currency_label: currencyLabels[item.currency] || item.currency,
        order_count: parseInt(item.order_count) || 0,
        total_amount: parseFloat(item.total_amount) || 0,
      })),
      byCustomerLevel: levelStats.map(item => ({
        customer_level: item.customer_level,
        order_count: parseInt(item.order_count) || 0,
        total_amount: parseFloat(item.total_amount) || 0,
      })),
      byNewCustomer: newCustomerStats.map(item => ({
        is_new_customer: item.is_new_customer,
        label: newCustomerLabels[item.is_new_customer] || item.is_new_customer,
        order_count: parseInt(item.order_count) || 0,
        total_amount: parseFloat(item.total_amount) || 0,
      })),
      byPeriod: trendStats.map(item => ({
        period: item.period,
        order_count: parseInt(item.order_count) || 0,
        total_amount: parseFloat(item.total_amount) || 0,
      })),
    }, '获取成功');
  } catch (error) {
    console.error('获取公司业绩统计错误:', error);
    return responseFormat(res, false, null, '获取公司业绩统计失败');
  }
};

/**
 * 导出业绩数据
 * GET /api/performances/export
 */
const exportPerformances = async (req, res) => {
  try {
    const { order_type, customer_level, is_new_customer, format = 'json' } = req.query;
    const where = { status: 1 };
    if (order_type) where.order_type = order_type;
    if (customer_level) where.customer_level = customer_level;
    if (is_new_customer) where.is_new_customer = is_new_customer;

    const performances = await Performance.findAll({
      where,
      include: [{ model: User, as: 'creator', attributes: ['id', 'name'] }],
      order: [['created_at', 'DESC']]
    });

    const orderTypeLabels = { design: '设计单', cargo: '大货单' };
    const currencyLabels = { USD: '美金', AUD: '澳币', EUR: '欧元', CNY: '人民币', OTHER: '其他' };
    const newCustomerLabels = { new_first: '新客首单', new_return: '新客返单', old: '老客户' };
    const customerTypeLabels = { terminal: '终端', brand: '品牌', intermediary: '中间商', design_co: '设计公司', install_co: '安装公司' };
    const customerSourceLabels = { official: '官网', aliu1: '阿里U1', aliu2: '阿里U2', aliu3: '阿里U3', aliu4: '阿里U4', referral: '客户介绍', development: '开发', exhibition: '展会', overseas: '海外地推' };
    const tradeTermsLabels = { EXW: 'EXW', FOB: 'FOB', CIF: 'CIF', DDU: 'DDU', DDP: 'DDP', OTHER: '其他' };

    const exportData = performances.map(item => ({
      id: item.id,
      order_type: orderTypeLabels[item.order_type] || item.order_type,
      order_no: item.order_no,
      order_name: item.order_name,
      customer_name: item.customer_name || '-',
      customer_level: item.customer_level || '-',
      is_new_customer: newCustomerLabels[item.is_new_customer] || (item.is_new_customer || '-'),
      customer_type: customerTypeLabels[item.customer_type] || (item.customer_type || '-'),
      customer_source: customerSourceLabels[item.customer_source] || (item.customer_source || '-'),
      amount: parseFloat(item.amount),
      currency: currencyLabels[item.currency] || item.currency,
      trade_terms: tradeTermsLabels[item.trade_terms] || (item.trade_terms || '-'),
      baojia_name: item.baojia_name || '-',
      sheji_name: item.sheji_name || '-',
      gongyi_name: item.gongyi_name || '-',
      xiadan_name: item.xiadan_name || '-',
      remark: item.remark,
      created_at: item.createdAt
    }));

    if (format === 'csv') {
      const headers = ['序号', '订单类型', '订单编号', '订单名称', '客户名称', '客户等级', '新老客户', '客户类型', '客户来源', '订单金额', '币种', '贸易条款', '报价员', '设计师', '工艺师', '项目跟单', '备注', '创建时间'];
      const csvRows = [headers.join(',')];
      exportData.forEach((row, index) => {
        csvRows.push([
          index + 1, row.order_type, row.order_no, row.order_name, row.customer_name,
          row.customer_level, row.is_new_customer, row.customer_type, row.customer_source,
          row.amount, row.currency, row.trade_terms,
          row.baojia_name, row.sheji_name, row.gongyi_name, row.xiadan_name,
          `"${(row.remark || '').replace(/"/g, '""')}"`, row.created_at
        ].join(','));
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=performances_${Date.now()}.csv`);
      return res.send(csvRows.join('\n'));
    }

    return responseFormat(res, true, { count: exportData.length, data: exportData }, '导出成功');
  } catch (error) {
    console.error('导出业绩数据错误:', error);
    return responseFormat(res, false, null, '导出业绩数据失败');
  }
};

/**
 * 获取图表数据
 * GET /api/performances/chart
 */
const getChartData = async (req, res) => {
  try {
    const { start_date, end_date, group_by = 'month' } = req.query;
    const where = { status: 1 };
    if (start_date) where.created_at = { ...where.created_at, [Op.gte]: start_date };
    if (end_date) where.created_at = { ...where.created_at, [Op.lte]: end_date + ' 23:59:59' };

    let dateFormat = group_by === 'year' ? '%Y' : group_by === 'quarter' ? '%Y-Q' : '%Y-%m';

    const trendData = await Performance.findAll({
      where,
      attributes: [
        [literal(`strftime('${dateFormat}', created_at)`), 'period'],
        [fn('COUNT', col('id')), 'order_count'],
        [fn('SUM', col('amount')), 'total_amount'],
      ],
      group: [literal(`strftime('${dateFormat}', created_at)`)],
      order: [[literal('period'), 'ASC']],
      raw: true
    });

    const typeDistribution = await Performance.findAll({
      where,
      attributes: ['order_type', [fn('SUM', col('amount')), 'value'], [fn('COUNT', col('id')), 'count']],
      group: ['order_type'], raw: true
    });

    const orderTypeLabels = { design: '设计单', cargo: '大货单' };

    return responseFormat(res, true, {
      trend: trendData.map(item => ({
        period: item.period,
        order_count: parseInt(item.order_count) || 0,
        total_amount: parseFloat(item.total_amount) || 0,
      })),
      typeDistribution: typeDistribution.map(item => ({
        name: orderTypeLabels[item.order_type] || item.order_type,
        value: parseFloat(item.value) || 0,
        count: parseInt(item.count) || 0
      }))
    }, '获取成功');
  } catch (error) {
    console.error('获取图表数据错误:', error);
    return responseFormat(res, false, null, '获取图表数据失败');
  }
};

/**
 * 灵活图表数据聚合API - 支持自定义维度
 * POST /api/performances/analytics
 */
const getAnalyticsData = async (req, res) => {
  try {
    const { 
      dimensions = [],      // 维度字段数组 ['order_type', 'customer_level']
      metrics = [],         // 指标数组 [{ field: 'amount', agg: 'sum', alias: 'total_amount' }]
      filters = {},         // 筛选条件 { order_type: 'cargo', start_date: '2025-01-01' }
      group_by = null,      // 时间分组: day/week/month/quarter/year
      sort_by = null,       // 排序字段
      sort_order = 'desc',  // 排序方向
      limit = 100           // 限制返回条数
    } = req.body;

    // 构建WHERE条件
    const where = { status: 1 };
    
    // 处理筛选条件
    if (filters.order_type) where.order_type = filters.order_type;
    if (filters.customer_level) where.customer_level = filters.customer_level;
    if (filters.customer_type) where.customer_type = filters.customer_type;
    if (filters.customer_source) where.customer_source = filters.customer_source;
    if (filters.is_new_customer) where.is_new_customer = filters.is_new_customer;
    if (filters.currency) where.currency = filters.currency;
    if (filters.trade_terms) where.trade_terms = filters.trade_terms;
    if (filters.start_date) where.created_at = { ...where.created_at, [Op.gte]: filters.start_date };
    if (filters.end_date) where.created_at = { ...where.created_at, [Op.lte]: filters.end_date + ' 23:59:59' };
    if (filters.baojia_name) where.baojia_name = { [Op.like]: `%${filters.baojia_name}%` };
    if (filters.sheji_name) where.sheji_name = { [Op.like]: `%${filters.sheji_name}%` };

    // 构建属性列表
    const attributes = [];
    const groupFields = [];

    // 添加维度字段
    dimensions.forEach(dim => {
      if (dim === 'period' && group_by) {
        // 时间维度特殊处理
        let dateFormat;
        switch(group_by) {
          case 'day': dateFormat = '%Y-%m-%d'; break;
          case 'week': dateFormat = '%Y-W%W'; break;
          case 'month': dateFormat = '%Y-%m'; break;
          case 'quarter': dateFormat = '%Y-Q%Q'; break;
          case 'year': dateFormat = '%Y'; break;
          default: dateFormat = '%Y-%m';
        }
        attributes.push([literal(`strftime('${dateFormat}', created_at)`), 'period']);
        groupFields.push(literal(`strftime('${dateFormat}', created_at)`));
      } else if (dim === 'creator_name') {
        attributes.push(['created_by', 'creator_id']);
        groupFields.push('created_by');
      } else {
        attributes.push(dim);
        groupFields.push(dim);
      }
    });

    // 添加指标字段
    metrics.forEach(metric => {
      const { field, agg, alias } = metric;
      let sequelizeAgg;
      switch(agg) {
        case 'sum': sequelizeAgg = fn('SUM', col(field)); break;
        case 'count': sequelizeAgg = fn('COUNT', col(field)); break;
        case 'avg': sequelizeAgg = fn('AVG', col(field)); break;
        case 'max': sequelizeAgg = fn('MAX', col(field)); break;
        case 'min': sequelizeAgg = fn('MIN', col(field)); break;
        default: sequelizeAgg = fn('SUM', col(field));
      }
      attributes.push([sequelizeAgg, alias || `${agg}_${field}`]);
    });

    // 如果没有指定指标，默认统计订单数和金额
    if (metrics.length === 0) {
      attributes.push([fn('COUNT', col('id')), 'order_count']);
      attributes.push([fn('SUM', col('amount')), 'total_amount']);
    }

    // 构建查询选项
    const queryOptions = {
      where,
      attributes,
      raw: true
    };

    // 添加分组
    if (groupFields.length > 0) {
      queryOptions.group = groupFields;
    }

    // 添加排序
    if (sort_by) {
      queryOptions.order = [[sort_by, sort_order.toUpperCase()]];
    } else if (dimensions.includes('period') || group_by) {
      queryOptions.order = [['period', 'ASC']];
    }

    // 添加限制
    if (limit) {
      queryOptions.limit = parseInt(limit);
    }

    // 执行查询
    const data = await Performance.findAll(queryOptions);

    // 处理结果 - 转换数值类型
    const processedData = data.map(item => {
      const processed = { ...item };
      metrics.forEach(metric => {
        const key = metric.alias || `${metric.agg}_${metric.field}`;
        if (processed[key] !== undefined) {
          processed[key] = parseFloat(processed[key]) || 0;
        }
      });
      // 默认字段也转换
      if (processed.order_count !== undefined) {
        processed.order_count = parseInt(processed.order_count) || 0;
      }
      if (processed.total_amount !== undefined) {
        processed.total_amount = parseFloat(processed.total_amount) || 0;
      }
      return processed;
    });

    // 获取汇总数据
    const summaryMetrics = metrics.length > 0 ? metrics : [
      { field: 'id', agg: 'count', alias: 'total_orders' },
      { field: 'amount', agg: 'sum', alias: 'total_amount' }
    ];
    
    const summaryAttributes = summaryMetrics.map(m => {
      const { field, agg, alias } = m;
      let sequelizeAgg;
      switch(agg) {
        case 'sum': sequelizeAgg = fn('SUM', col(field)); break;
        case 'count': sequelizeAgg = fn('COUNT', col(field)); break;
        case 'avg': sequelizeAgg = fn('AVG', col(field)); break;
        default: sequelizeAgg = fn('SUM', col(field));
      }
      return [sequelizeAgg, alias];
    });

    const summary = await Performance.findOne({
      where,
      attributes: summaryAttributes,
      raw: true
    });

    // 转换汇总数据
    const processedSummary = {};
    if (summary) {
      Object.keys(summary).forEach(key => {
        processedSummary[key] = parseFloat(summary[key]) || 0;
      });
    }

    return responseFormat(res, true, {
      data: processedData,
      summary: processedSummary,
      meta: {
        dimensions,
        metrics,
        filters,
        group_by,
        total_records: processedData.length
      }
    }, '获取成功');

  } catch (error) {
    console.error('获取分析数据错误:', error);
    return responseFormat(res, false, null, '获取分析数据失败: ' + error.message);
  }
};

/**
 * 获取可用的维度和指标列表
 * GET /api/performances/analytics/meta
 */
const getAnalyticsMeta = async (req, res) => {
  try {
    const dimensions = [
      { field: 'order_type', label: '订单类型', type: 'enum', options: [
        { value: 'design', label: '设计单' },
        { value: 'cargo', label: '大货单' }
      ]},
      { field: 'customer_level', label: '客户等级', type: 'enum', options: [
        { value: 'A', label: 'A' },
        { value: 'B', label: 'B' },
        { value: 'C', label: 'C' }
      ]},
      { field: 'customer_type', label: '客户类型', type: 'enum', options: [
        { value: 'terminal', label: '终端' },
        { value: 'brand', label: '品牌' },
        { value: 'intermediary', label: '中间商' },
        { value: 'design_co', label: '设计公司' },
        { value: 'install_co', label: '安装公司' }
      ]},
      { field: 'customer_source', label: '客户来源', type: 'enum', options: [
        { value: 'official', label: '官网' },
        { value: 'aliu1', label: '阿里U1' },
        { value: 'aliu2', label: '阿里U2' },
        { value: 'aliu3', label: '阿里U3' },
        { value: 'aliu4', label: '阿里U4' },
        { value: 'referral', label: '客户介绍' },
        { value: 'development', label: '开发' },
        { value: 'exhibition', label: '展会' },
        { value: 'overseas', label: '海外地推' }
      ]},
      { field: 'is_new_customer', label: '新老客户', type: 'enum', options: [
        { value: 'new_first', label: '新客首单' },
        { value: 'new_return', label: '新客返单' },
        { value: 'old', label: '老客户' }
      ]},
      { field: 'currency', label: '币种', type: 'enum', options: [
        { value: 'USD', label: '美金' },
        { value: 'AUD', label: '澳币' },
        { value: 'EUR', label: '欧元' },
        { value: 'CNY', label: '人民币' },
        { value: 'OTHER', label: '其他' }
      ]},
      { field: 'trade_terms', label: '贸易条款', type: 'enum', options: [
        { value: 'EXW', label: 'EXW' },
        { value: 'FOB', label: 'FOB' },
        { value: 'CIF', label: 'CIF' },
        { value: 'DDU', label: 'DDU' },
        { value: 'DDP', label: 'DDP' },
        { value: 'OTHER', label: '其他' }
      ]},
      { field: 'period', label: '时间周期', type: 'time', options: [
        { value: 'day', label: '按日' },
        { value: 'week', label: '按周' },
        { value: 'month', label: '按月' },
        { value: 'quarter', label: '按季度' },
        { value: 'year', label: '按年' }
      ]},
      { field: 'baojia_name', label: '报价员', type: 'text' },
      { field: 'sheji_name', label: '设计师', type: 'text' },
      { field: 'gongyi_name', label: '工艺师', type: 'text' },
      { field: 'xiadan_name', label: '项目跟单', type: 'text' }
    ];

    const metrics = [
      { field: 'amount', label: '订单金额', type: 'currency', aggregations: ['sum', 'avg', 'max', 'min'] },
      { field: 'id', label: '订单数量', type: 'count', aggregations: ['count'] },
    ];

    const chartTypes = [
      { type: 'line', label: '折线图', icon: 'TrendCharts', supportedDimensions: ['period'], supportedMetrics: ['sum', 'avg'] },
      { type: 'bar', label: '柱状图', icon: 'Histogram', supportedDimensions: ['*'], supportedMetrics: ['sum', 'count', 'avg'] },
      { type: 'pie', label: '饼图', icon: 'PieChart', supportedDimensions: ['*'], supportedMetrics: ['sum', 'count'] },
      { type: 'doughnut', label: '环形图', icon: 'PieChart', supportedDimensions: ['*'], supportedMetrics: ['sum', 'count'] },
      { type: 'table', label: '数据表格', icon: 'Grid', supportedDimensions: ['*'], supportedMetrics: ['*'] }
    ];

    return responseFormat(res, true, {
      dimensions,
      metrics,
      chartTypes
    }, '获取成功');

  } catch (error) {
    console.error('获取分析元数据错误:', error);
    return responseFormat(res, false, null, '获取分析元数据失败');
  }
};

/**
 * 获取待审批业绩列表
 * GET /api/performances/pending
 */
const getPendingPerformances = async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    const where = { status: 0 }; // 待审批状态
    
    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;
    
    const { count, rows } = await Performance.findAndCountAll({
      where,
      include: [{
        model: User, as: 'creator',
        attributes: ['id', 'name', 'email']
      }],
      order: [['created_at', 'DESC']],
      limit, offset
    });
    
    return responseFormat(res, true, {
      list: rows, total: count,
      page: parseInt(page), pageSize: limit,
      totalPages: Math.ceil(count / limit)
    }, '获取成功');
  } catch (error) {
    console.error('获取待审批业绩错误:', error);
    return responseFormat(res, false, null, '获取待审批业绩失败');
  }
};

/**
 * 审批业绩
 * PUT /api/performances/:id/approve
 */
const approvePerformance = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remark } = req.body; // status: 1通过, 2驳回
    
    if (status !== 1 && status !== 2) {
      return responseFormat(res, false, null, '审批状态无效');
    }
    
    const performance = await Performance.findByPk(id);
    if (!performance) {
      return responseFormat(res, false, null, '业绩记录不存在');
    }
    
    if (performance.status !== 0) {
      return responseFormat(res, false, null, '该业绩已审批，无法重复操作');
    }
    
    await performance.update({
      status,
      approval_by: req.userId,
      approval_at: new Date(),
      approval_remark: remark || ''
    });
    
    const performanceData = await Performance.findByPk(id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'approver', attributes: ['id', 'name', 'email'] }
      ]
    });
    
    return responseFormat(res, true, performanceData, status === 1 ? '审批通过' : '审批驳回');
  } catch (error) {
    console.error('审批业绩错误:', error);
    return responseFormat(res, false, null, '审批业绩失败');
  }
};

/**
 * 获取我审批的业绩列表
 * GET /api/performances/my-approved
 */
const getMyApprovedPerformances = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status } = req.query;
    const where = { approval_by: req.userId };
    if (status !== undefined) where.status = parseInt(status);
    
    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;
    
    const { count, rows } = await Performance.findAndCountAll({
      where,
      include: [{
        model: User, as: 'creator',
        attributes: ['id', 'name', 'email']
      }],
      order: [['approval_at', 'DESC']],
      limit, offset
    });
    
    return responseFormat(res, true, {
      list: rows, total: count,
      page: parseInt(page), pageSize: limit,
      totalPages: Math.ceil(count / limit)
    }, '获取成功');
  } catch (error) {
    console.error('获取我审批的业绩错误:', error);
    return responseFormat(res, false, null, '获取我审批的业绩失败');
  }
};

module.exports = {
  getPerformanceList,
  getPerformanceById,
  createPerformance,
  updatePerformance,
  deletePerformance,
  batchDeletePerformances,
  getPersonalStats,
  getCompanyStats,
  exportPerformances,
  getChartData,
  getAnalyticsData,
  getAnalyticsMeta,
  getPendingPerformances,
  approvePerformance,
  getMyApprovedPerformances
};
