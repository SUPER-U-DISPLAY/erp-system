/**
 * 采购单控制器
 * Purchase Controller
 */
const { Purchase, User, Project } = require('../models');
const { Op } = require('sequelize');

const responseFormat = (res, success, data = null, message = '') => {
  return res.json({ success, data, message });
};

/**
 * 获取采购单列表
 * GET /api/purchases
 */
const getPurchaseList = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, status, supplier_name, purchase_no } = req.query;
    const where = {};
    if (status !== undefined) where.status = parseInt(status);
    if (supplier_name) where.supplier_name = { [Op.like]: `%${supplier_name}%` };
    if (purchase_no) where.purchase_no = { [Op.like]: `%${purchase_no}%` };

    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;

    const { count, rows } = await Purchase.findAndCountAll({
      where,
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'project_name', 'project_no'] }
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
    console.error('获取采购单列表错误:', error);
    return responseFormat(res, false, null, '获取采购单列表失败');
  }
};

/**
 * 获取采购单详情
 * GET /api/purchases/:id
 */
const getPurchaseById = async (req, res) => {
  try {
    const purchase = await Purchase.findByPk(req.params.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'project_name', 'project_no'] }
      ]
    });
    if (!purchase) return responseFormat(res, false, null, '采购单不存在');
    return responseFormat(res, true, purchase, '获取成功');
  } catch (error) {
    console.error('获取采购单详情错误:', error);
    return responseFormat(res, false, null, '获取采购单详情失败');
  }
};

/**
 * 创建采购单
 * POST /api/purchases
 */
const createPurchase = async (req, res) => {
  try {
    const {
      project_id, supplier_name, supplier_contact, supplier_phone,
      item_name, item_spec, quantity, unit, unit_price, currency,
      delivery_date, delivery_address, remark
    } = req.body;

    if (!supplier_name || !item_name) {
      return responseFormat(res, false, null, '供应商名称和采购物品名称不能为空');
    }

    // 生成采购单编号
    const count = await Purchase.count();
    const purchase_no = `PO-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;

    const total_amount = (quantity || 1) * (unit_price || 0);

    const purchase = await Purchase.create({
      purchase_no,
      project_id: project_id || null,
      supplier_name,
      supplier_contact: supplier_contact || '',
      supplier_phone: supplier_phone || '',
      item_name,
      item_spec: item_spec || '',
      quantity: quantity || 1,
      unit: unit || '件',
      unit_price: unit_price || 0,
      total_amount,
      currency: currency || 'CNY',
      delivery_date: delivery_date || null,
      delivery_address: delivery_address || '',
      remark: remark || '',
      status: 0,
      created_by: req.userId
    });

    const purchaseData = await Purchase.findByPk(purchase.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'project_name', 'project_no'] }
      ]
    });

    return responseFormat(res, true, purchaseData, '创建成功');
  } catch (error) {
    console.error('创建采购单错误:', error);
    return responseFormat(res, false, null, '创建采购单失败');
  }
};

/**
 * 更新采购单
 * PUT /api/purchases/:id
 */
const updatePurchase = async (req, res) => {
  try {
    const { id } = req.params;
    const purchase = await Purchase.findByPk(id);
    if (!purchase) return responseFormat(res, false, null, '采购单不存在');

    const updateData = {};
    const fields = ['supplier_name', 'supplier_contact', 'supplier_phone', 'item_name', 
                    'item_spec', 'quantity', 'unit', 'unit_price', 'currency', 
                    'delivery_date', 'delivery_address', 'remark', 'status'];
    fields.forEach(field => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    // 重新计算总金额
    if (updateData.quantity !== undefined || updateData.unit_price !== undefined) {
      const qty = updateData.quantity || purchase.quantity;
      const price = updateData.unit_price || purchase.unit_price;
      updateData.total_amount = qty * price;
    }

    await purchase.update(updateData);

    const purchaseData = await Purchase.findByPk(id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'project_name', 'project_no'] }
      ]
    });

    return responseFormat(res, true, purchaseData, '更新成功');
  } catch (error) {
    console.error('更新采购单错误:', error);
    return responseFormat(res, false, null, '更新采购单失败');
  }
};

/**
 * 删除采购单
 * DELETE /api/purchases/:id
 */
const deletePurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findByPk(req.params.id);
    if (!purchase) return responseFormat(res, false, null, '采购单不存在');
    await purchase.destroy();
    return responseFormat(res, true, null, '删除成功');
  } catch (error) {
    console.error('删除采购单错误:', error);
    return responseFormat(res, false, null, '删除采购单失败');
  }
};

/**
 * 更新采购单状态
 * PUT /api/purchases/:id/status
 */
const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (status < 0 || status > 5) {
      return responseFormat(res, false, null, '状态值无效');
    }

    const purchase = await Purchase.findByPk(id);
    if (!purchase) return responseFormat(res, false, null, '采购单不存在');

    await purchase.update({ status });

    return responseFormat(res, true, { id, status }, '状态更新成功');
  } catch (error) {
    console.error('更新采购单状态错误:', error);
    return responseFormat(res, false, null, '更新采购单状态失败');
  }
};

module.exports = {
  getPurchaseList,
  getPurchaseById,
  createPurchase,
  updatePurchase,
  deletePurchase,
  updateStatus
};