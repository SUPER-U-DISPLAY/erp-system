/**
 * 出货单模型
 * Shipping Order Model
 */
module.exports = (sequelize, DataTypes) => {
  const Shipping = sequelize.define('Shipping', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '出货单ID'
    },
    shipping_no: {
      type: DataTypes.STRING,
      comment: '出货单编号'
    },
    project_id: {
      type: DataTypes.INTEGER,
      comment: '关联项目ID'
    },
    purchase_id: {
      type: DataTypes.INTEGER,
      comment: '关联采购单ID'
    },
    customer_name: {
      type: DataTypes.STRING,
      comment: '客户名称'
    },
    customer_address: {
      type: DataTypes.STRING,
      comment: '客户地址'
    },
    customer_contact: {
      type: DataTypes.STRING,
      comment: '客户联系人'
    },
    customer_phone: {
      type: DataTypes.STRING,
      comment: '客户电话'
    },
    shipping_method: {
      type: DataTypes.STRING,
      comment: '运输方式: 海运/空运/陆运/快递'
    },
    shipping_company: {
      type: DataTypes.STRING,
      comment: '物流公司'
    },
    tracking_no: {
      type: DataTypes.STRING,
      comment: '物流单号'
    },
    container_no: {
      type: DataTypes.STRING,
      comment: '集装箱号'
    },
    estimated_departure: {
      type: DataTypes.DATE,
      comment: '预计出发日期'
    },
    estimated_arrival: {
      type: DataTypes.DATE,
      comment: '预计到达日期'
    },
    actual_departure: {
      type: DataTypes.DATE,
      comment: '实际出发日期'
    },
    actual_arrival: {
      type: DataTypes.DATE,
      comment: '实际到达日期'
    },
    port_of_loading: {
      type: DataTypes.STRING,
      comment: '装货港'
    },
    port_of_discharge: {
      type: DataTypes.STRING,
      comment: '卸货港'
    },
    total_weight: {
      type: DataTypes.DECIMAL(10, 2),
      comment: '总重量(kg)'
    },
    total_volume: {
      type: DataTypes.DECIMAL(10, 2),
      comment: '总体积(m³)'
    },
    shipping_cost: {
      type: DataTypes.DECIMAL(15, 2),
      comment: '运费'
    },
    currency: {
      type: DataTypes.STRING,
      defaultValue: 'CNY',
      comment: '币种'
    },
    status: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '状态: 0待安排 1已订舱 2已装货 3已发出 4运输中 5已到达 6已签收 7已取消'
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
    tableName: 'shippings',
    timestamps: true,
    underscored: true,
    comment: '出货单表'
  });

  return Shipping;
};