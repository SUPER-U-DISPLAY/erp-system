/**
 * 客户自定义字段控制器
 * Customer Field Controller
 */
const { CustomerField, Customer } = require('../models');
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
 * 获取字段列表
 * GET /api/customer-fields
 */
const getFieldList = async (req, res) => {
  try {
    const { status, is_default } = req.query;

    const where = {};
    if (status !== undefined) {
      where.status = status;
    }
    if (is_default !== undefined) {
      where.is_default = is_default === 'true';
    }

    const fields = await CustomerField.findAll({
      where,
      order: [
        ['sort_order', 'ASC'],
        ['created_at', 'ASC']
      ]
    });

    return responseFormat(res, true, fields, '获取成功');
  } catch (error) {
    console.error('获取字段列表错误:', error);
    return responseFormat(res, false, null, '获取字段列表失败');
  }
};

/**
 * 获取字段详情
 * GET /api/customer-fields/:id
 */
const getFieldById = async (req, res) => {
  try {
    const { id } = req.params;

    const field = await CustomerField.findByPk(id);

    if (!field) {
      return responseFormat(res, false, null, '字段不存在');
    }

    return responseFormat(res, true, field, '获取成功');
  } catch (error) {
    console.error('获取字段详情错误:', error);
    return responseFormat(res, false, null, '获取字段详情失败');
  }
};

/**
 * 创建字段
 * POST /api/customer-fields
 */
const createField = async (req, res) => {
  try {
    const {
      field_name,
      field_code,
      field_type,
      field_options,
      is_required,
      sort_order
    } = req.body;

    // 参数验证
    if (!field_name || !field_code || !field_type) {
      return responseFormat(res, false, null, '字段名称、字段编码和字段类型不能为空');
    }

    // 检查字段编码唯一性
    const existingField = await CustomerField.findOne({
      where: { field_code }
    });
    if (existingField) {
      return responseFormat(res, false, null, '该字段编码已存在');
    }

    // 验证select类型必须有options
    if (field_type === 'select' && (!field_options || !Array.isArray(field_options))) {
      return responseFormat(res, false, null, '下拉类型字段必须提供选项列表');
    }

    // 创建字段
    const field = await CustomerField.create({
      field_name,
      field_code,
      field_type,
      field_options: field_type === 'select' ? field_options : null,
      is_required: is_required || false,
      is_default: false, // 自定义字段默认不是系统默认字段
      sort_order: sort_order || 0,
      status: 1
    });

    return responseFormat(res, true, field, '创建成功');
  } catch (error) {
    console.error('创建字段错误:', error);
    return responseFormat(res, false, null, '创建字段失败');
  }
};

/**
 * 更新字段
 * PUT /api/customer-fields/:id
 */
const updateField = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      field_name,
      field_code,
      field_type,
      field_options,
      is_required,
      sort_order,
      status
    } = req.body;

    const field = await CustomerField.findByPk(id);
    if (!field) {
      return responseFormat(res, false, null, '字段不存在');
    }

    // 系统默认字段不能修改字段编码
    if (field.is_default && field_code && field_code !== field.field_code) {
      return responseFormat(res, false, null, '系统默认字段不能修改字段编码');
    }

    // 检查字段编码唯一性（排除自己）
    if (field_code && field_code !== field.field_code) {
      const existingField = await CustomerField.findOne({
        where: {
          field_code,
          id: { [Op.ne]: id }
        }
      });
      if (existingField) {
        return responseFormat(res, false, null, '该字段编码已存在');
      }
    }

    // 验证select类型必须有options
    if (field_type === 'select' && field_options !== undefined) {
      if (!field_options || !Array.isArray(field_options)) {
        return responseFormat(res, false, null, '下拉类型字段必须提供选项列表');
      }
    }

    // 构建更新数据
    const updateData = {};
    if (field_name !== undefined) updateData.field_name = field_name;
    if (field_code !== undefined) updateData.field_code = field_code;
    if (field_type !== undefined) {
      updateData.field_type = field_type;
      if (field_type !== 'select') {
        updateData.field_options = null;
      }
    }
    if (field_options !== undefined && field_type === 'select') {
      updateData.field_options = field_options;
    }
    if (is_required !== undefined) updateData.is_required = is_required;
    if (sort_order !== undefined) updateData.sort_order = sort_order;
    if (status !== undefined) updateData.status = status;

    await field.update(updateData);

    return responseFormat(res, true, field, '更新成功');
  } catch (error) {
    console.error('更新字段错误:', error);
    return responseFormat(res, false, null, '更新字段失败失败');
  }
};

/**
 * 删除字段
 * DELETE /api/customer-fields/:id
 */
const deleteField = async (req, res) => {
  try {
    const { id } = req.params;

    const field = await CustomerField.findByPk(id);
    if (!field) {
      return responseFormat(res, false, null, '字段不存在');
    }

    // 系统默认字段不能删除
    if (field.is_default) {
      return responseFormat(res, false, null, '系统默认字段不能删除');
    }

    // 检查是否有客户使用此字段
    const customersWithField = await Customer.findOne({
      where: {
        custom_fields: {
          [Op.contains]: [field.field_code]
        }
      }
    });

    if (customersWithField) {
      return responseFormat(res, false, null, '已有客户使用此字段，请先清除客户数据中的相关自定义字段');
    }

    await field.destroy();

    return responseFormat(res, true, null, '删除成功');
  } catch (error) {
    console.error('删除字段错误:', error);
    return responseFormat(res, false, null, '删除字段失败');
  }
};

/**
 * 批量更新字段排序
 * PUT /api/customer-fields/sort
 */
const updateFieldSort = async (req, res) => {
  try {
    const { orders } = req.body;

    if (!orders || !Array.isArray(orders) || orders.length === 0) {
      return responseFormat(res, false, null, '请提供字段排序数据');
    }

    // 更新每个字段的排序
    for (const item of orders) {
      if (item.id && item.sort_order !== undefined) {
        await CustomerField.update(
          { sort_order: item.sort_order },
          { where: { id: item.id } }
        );
      }
    }

    return responseFormat(res, true, null, '排序更新成功');
  } catch (error) {
    console.error('更新字段排序错误:', error);
    return responseFormat(res, false, null, '更新字段排序失败');
  }
};

/**
 * 获取启用状态的字段（用于客户表单）
 * GET /api/customer-fields/active
 */
const getActiveFields = async (req, res) => {
  try {
    const fields = await CustomerField.findAll({
      where: { status: 1 },
      order: [
        ['sort_order', 'ASC'],
        ['created_at', 'ASC']
      ]
    });

    return responseFormat(res, true, fields, '获取成功');
  } catch (error) {
    console.error('获取启用字段错误:', error);
    return responseFormat(res, false, null, '获取启用字段失败');
  }
};

module.exports = {
  getFieldList,
  getFieldById,
  createField,
  updateField,
  deleteField,
  updateFieldSort,
  getActiveFields
};
