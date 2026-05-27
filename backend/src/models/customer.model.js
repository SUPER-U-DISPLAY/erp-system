/**
 * 客户模型
 * Customer Model
 */
module.exports = (sequelize, DataTypes) => {
  const Customer = sequelize.define('Customer', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '客户ID'
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '客户名称'
    },
    code: {
      type: DataTypes.STRING,
      unique: true,
      comment: '客户编码'
    },
    type: {
      type: DataTypes.ENUM('individual', 'company'),
      comment: '客户类型: individual个人, company企业'
    },
    level: {
      type: DataTypes.ENUM('A', 'B', 'C', 'D'),
      comment: '客户等级 A最优'
    },
    source: {
      type: DataTypes.STRING,
      comment: '客户来源'
    },
    industry: {
      type: DataTypes.STRING,
      comment: '所属行业'
    },
    country: {
      type: DataTypes.STRING,
      comment: '国家'
    },
    city: {
      type: DataTypes.STRING,
      comment: '城市'
    },
    contact_name: {
      type: DataTypes.STRING,
      comment: '联系人姓名'
    },
    contact_phone: {
      type: DataTypes.STRING,
      comment: '联系人电话'
    },
    contact_email: {
      type: DataTypes.STRING,
      comment: '联系人邮箱'
    },
    address: {
      type: DataTypes.TEXT,
      comment: '地址'
    },
    website: {
      type: DataTypes.STRING,
      comment: '网站'
    },
    business_scope: {
      type: DataTypes.STRING,
      comment: '经营范围'
    },
    custom_fields: {
      type: DataTypes.JSON,
      comment: '自定义字段'
    },
    salesman_id: {
      type: DataTypes.INTEGER,
      comment: '负责业务员'
    },
    status: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: '状态: 1潜在 2跟进中 3已成交 0已流失'
    },
    remark: {
      type: DataTypes.TEXT,
      comment: '备注'
    },
    created_by: {
      type: DataTypes.INTEGER,
      comment: '创建人'
    }
  }, {
    tableName: 'customers',
    timestamps: true,
    underscored: true,
    comment: '客户表'
  });

  return Customer;
};
