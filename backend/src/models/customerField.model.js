/**
 * 客户自定义字段模型
 * Customer Field Model
 */
module.exports = (sequelize, DataTypes) => {
  const CustomerField = sequelize.define('CustomerField', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '字段ID'
    },
    field_name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '字段名称'
    },
    field_code: {
      type: DataTypes.STRING,
      unique: true,
      comment: '字段编码'
    },
    field_type: {
      type: DataTypes.ENUM('text', 'number', 'select', 'date', 'textarea'),
      comment: '字段类型: text文本, number数字, select下拉, date日期, textarea多行文本'
    },
    field_options: {
      type: DataTypes.JSON,
      comment: '选项列表(用于select类型)'
    },
    is_required: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: '是否必填'
    },
    is_default: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: '是否系统默认字段'
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '排序顺序'
    },
    status: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: '状态: 1启用 0禁用'
    }
  }, {
    tableName: 'customer_fields',
    timestamps: true,
    underscored: true,
    comment: '客户自定义字段配置表'
  });

  return CustomerField;
};
