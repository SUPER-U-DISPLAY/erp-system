/**
 * 采购单模型
 * Purchase Order Model
 */
module.exports = (sequelize, DataTypes) => {
  const Purchase = sequelize.define('Purchase', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '采购单ID'
    },
    purchase_no: {
      type: DataTypes.STRING,
      comment: '采购单编号'
    },
    project_id: {
      type: DataTypes.INTEGER,
      comment: '关联项目ID'
    },
    supplier_name: {
      type: DataTypes.STRING,
      comment: '供应商名称'
    },
    supplier_contact: {
      type: DataTypes.STRING,
      comment: '供应商联系人'
    },
    supplier_phone: {
      type: DataTypes.STRING,
      comment: '供应商电话'
    },
    item_name: {
      type: DataTypes.STRING,
      comment: '采购物品名称'
    },
    item_spec: {
      type: DataTypes.STRING,
      comment: '物品规格'
    },
    quantity: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: '数量'
    },
    unit: {
      type: DataTypes.STRING,
      defaultValue: '件',
      comment: '单位'
    },
    unit_price: {
      type: DataTypes.DECIMAL(10, 2),
      comment: '单价'
    },
    total_amount: {
      type: DataTypes.DECIMAL(15, 2),
      comment: '总金额'
    },
    currency: {
      type: DataTypes.STRING,
      defaultValue: 'CNY',
      comment: '币种'
    },
    delivery_date: {
      type: DataTypes.DATE,
      comment: '预计交货日期'
    },
    delivery_address: {
      type: DataTypes.STRING,
      comment: '交货地址'
    },
    status: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '状态: 0待确认 1已确认 2已下单 3已收货 4已入库 5已取消'
    },
    remark: {
      type: DataTypes.TEXT,
      comment: '备注'
    },
    created_by: {
      type: DataTypes.INTEGER,
      comment: '创建人'
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '创建时间'
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '更新时间'
    }
  }, {
    tableName: 'purchases',
    timestamps: true,
    underscored: true,
    comment: '采购单表'
  });

  return Purchase;
};