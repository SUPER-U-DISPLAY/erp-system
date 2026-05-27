/**
 * 业绩模型
 * Performance Model
 */
module.exports = (sequelize, DataTypes) => {
  const Performance = sequelize.define('Performance', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '业绩ID'
    },
    order_type: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '订单类型: design设计单 cargo大货单'
    },
    order_no: {
      type: DataTypes.STRING,
      comment: '订单编号'
    },
    order_name: {
      type: DataTypes.STRING,
      comment: '订单名称'
    },
    customer_id: {
      type: DataTypes.INTEGER,
      comment: '关联客户ID（非必填）'
    },
    customer_name: {
      type: DataTypes.STRING,
      comment: '客户名称'
    },
    customer_level: {
      type: DataTypes.STRING,
      comment: '客户等级: A, B, C'
    },
    is_new_customer: {
      type: DataTypes.STRING,
      comment: '新老客户: new_first新客首单, new_return新客返单, old老客户'
    },
    customer_type: {
      type: DataTypes.STRING,
      comment: '客户类型: terminal终端, brand品牌, intermediary中间商, design_co设计公司, install_co安装公司'
    },
    customer_source: {
      type: DataTypes.STRING,
      comment: '客户来源: official官网, aliu1阿里U1, aliu2阿里U2, aliu3阿里U3, aliu4阿里U4, referral客户介绍, development开发, exhibition展会, overseas海外地推'
    },
    amount: {
      type: DataTypes.DECIMAL(15, 2),
      comment: '订单总金额'
    },
    currency: {
      type: DataTypes.STRING,
      defaultValue: 'USD',
      comment: '币种: USD美金, AUD澳币, EUR欧元, CNY人民币, OTHER其他'
    },
    trade_terms: {
      type: DataTypes.STRING,
      comment: '贸易条款: EXW, FOB, CIF, DDU, DDP, OTHER其他'
    },
    baojia_name: {
      type: DataTypes.STRING,
      comment: '报价员'
    },
    sheji_name: {
      type: DataTypes.STRING,
      comment: '设计师'
    },
    gongyi_name: {
      type: DataTypes.STRING,
      comment: '工艺师'
    },
    xiadan_name: {
      type: DataTypes.STRING,
      comment: '项目跟单'
    },
    remark: {
      type: DataTypes.TEXT,
      comment: '备注'
    },
    status: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '状态: 0待审批 1已通过 2已驳回 3已取消'
    },
    approval_by: {
      type: DataTypes.INTEGER,
      comment: '审批人ID'
    },
    approval_at: {
      type: DataTypes.DATE,
      comment: '审批时间'
    },
    approval_remark: {
      type: DataTypes.TEXT,
      comment: '审批备注'
    },
    created_by: {
      type: DataTypes.INTEGER,
      comment: '填报人'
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
    tableName: 'performances',
    timestamps: true,
    underscored: true,
    comment: '业绩表'
  });

  return Performance;
};
