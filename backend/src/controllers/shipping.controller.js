/**
 * 出货单控制器
 * Shipping Controller
 */
const { Shipping, User, Project, Purchase } = require('../models');
const { Op } = require('sequelize');

const responseFormat = (res, success, data = null, message = '') => {
  return res.json({ success, data, message });
};

/**
 * 获取出货单列表
 * GET /api/shippings
 */
const getShippingList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status, shipping_no, customer_name } = req.query;
    const where = {};
    if (status !== undefined) where.status = parseInt(status);
    if (shipping_no) where.shipping_no = { [Op.like]: `%${shipping_no}%` };
    if (customer_name) where.customer_name = { [Op.like]: `%${customer_name}%` };

    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await Shipping.findAndCountAll({
      where,
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'project_name', 'project_no'] },
        { model: Purchase, as: 'purchase', attributes: ['id', 'purchase_no', 'item_name'] }
      ],
      order: [['created_at', 'DESC']],
      limit, offset
    });

    return responseFormat(res, true, {
      list: rows, total: count,
      page: parseInt(page), pageSize: limit,
      totalPages: Math.ceil(count / limit)
    }, '获取成功');
  } catch (error) {
    console.error('获取出货单列表错误:', error);
    return responseFormat(res, false, null, '获取出货单列表失败');
  }
};

/**
 * 获取出货单详情
 * GET /api/shippings/:id
 */
const getShippingById = async (req, res) => {
  try {
    const shipping = await Shipping.findByPk(req.params.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'project_name', 'project_no'] },
        { model: Purchase, as: 'purchase', attributes: ['id', 'purchase_no', 'item_name'] }
      ]
    });
    if (!shipping) return responseFormat(res, false, null, '出货单不存在');
    return responseFormat(res, true, shipping, '获取成功');
  } catch (error) {
    console.error('获取出货单详情错误:', error);
    return responseFormat(res, false, null, '获取出货单详情失败');
  }
};

/**
 * 创建出货单
 * POST /api/shippings
 */
const createShipping = async (req, res) => {
  try {
    const {
      project_id, purchase_id, customer_name, customer_address, customer_contact, customer_phone,
      shipping_method, shipping_company, tracking_no, container_no,
      estimated_departure, estimated_arrival, port_of_loading, port_of_discharge,
      total_weight, total_volume, shipping_cost, currency, remark
    } = req.body;

    if (!customer_name) {
      return responseFormat(res, false, null, '客户名称不能为空');
    }

    // 生成出货单编号
    const count = await Shipping.count();
    const shipping_no = `SH-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;

    const shipping = await Shipping.create({
      shipping_no,
      project_id: project_id || null,
      purchase_id: purchase_id || null,
      customer_name,
      customer_address: customer_address || '',
      customer_contact: customer_contact || '',
      customer_phone: customer_phone || '',
      shipping_method: shipping_method || '陆运',
      shipping_company: shipping_company || '',
      tracking_no: tracking_no || '',
      container_no: container_no || '',
      estimated_departure: estimated_departure || null,
      estimated_arrival: estimated_arrival || null,
      port_of_loading: port_of_loading || '',
      port_of_discharge: port_of_discharge || '',
      total_weight: total_weight || 0,
      total_volume: total_volume || 0,
      shipping_cost: shipping_cost || 0,
      currency: currency || 'CNY',
      remark: remark || '',
      status: 0,
      created_by: req.userId
    });

    const shippingData = await Shipping.findByPk(shipping.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'project_name', 'project_no'] },
        { model: Purchase, as: 'purchase', attributes: ['id', 'purchase_no', 'item_name'] }
      ]
    });

    return responseFormat(res, true, shippingData, '创建成功');
  } catch (error) {
    console.error('创建出货单错误:', error);
    return responseFormat(res, false, null, '创建出货单失败');
  }
};

/**
 * 更新出货单
 * PUT /api/shippings/:id
 */
const updateShipping = async (req, res) => {
  try {
    const { id } = req.params;
    const shipping = await Shipping.findByPk(id);
    if (!shipping) return responseFormat(res, false, null, '出货单不存在');

    const updateData = {};
    const fields = ['customer_name', 'customer_address', 'customer_contact', 'customer_phone',
                    'shipping_method', 'shipping_company', 'tracking_no', 'container_no',
                    'estimated_departure', 'estimated_arrival', 'actual_departure', 'actual_arrival',
                    'port_of_loading', 'port_of_discharge', 'total_weight', 'total_volume',
                    'shipping_cost', 'currency', 'remark', 'status'];
    fields.forEach(field => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    await shipping.update(updateData);

    const shippingData = await Shipping.findByPk(id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'project_name', 'project_no'] },
        { model: Purchase, as: 'purchase', attributes: ['id', 'purchase_no', 'item_name'] }
      ]
    });

    return responseFormat(res, true, shippingData, '更新成功');
  } catch (error) {
    console.error('更新出货单错误:', error);
    return responseFormat(res, false, null, '更新出货单失败');
  }
};

/**
 * 删除出货单
 * DELETE /api/shippings/:id
 */
const deleteShipping = async (req, res) => {
  try {
    const shipping = await Shipping.findByPk(req.params.id);
    if (!shipping) return responseFormat(res, false, null, '出货单不存在');
    await shipping.destroy();
    return responseFormat(res, true, null, '删除成功');
  } catch (error) {
    console.error('删除出货单错误:', error);
    return responseFormat(res, false, null, '删除出货单失败');
  }
};

/**
 * 更新出货单状态
 * PUT /api/shippings/:id/status
 */
const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (status < 0 || status > 7) {
      return responseFormat(res, false, null, '状态值无效');
    }

    const shipping = await Shipping.findByPk(id);
    if (!shipping) return responseFormat(res, false, null, '出货单不存在');

    // 更新实际出发/到达日期
    const updateData = { status };
    if (status === 3 && !shipping.actual_departure) updateData.actual_departure = new Date();
    if (status === 6 && !shipping.actual_arrival) updateData.actual_arrival = new Date();

    await shipping.update(updateData);

    return responseFormat(res, true, { id, status }, '状态更新成功');
  } catch (error) {
    console.error('更新出货单状态错误:', error);
    return responseFormat(res, false, null, '更新出货单状态失败');
  }
};

module.exports = {
  getShippingList,
  getShippingById,
  createShipping,
  updateShipping,
  deleteShipping,
  updateStatus
};