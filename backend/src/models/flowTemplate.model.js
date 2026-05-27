/**
 * 流程模板模型
 * FlowTemplate Model
 */
module.exports = (sequelize, DataTypes) => {
  const FlowTemplate = sequelize.define('FlowTemplate', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '模板ID'
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '模板名称'
    },
    code: {
      type: DataTypes.STRING,
      unique: true,
      comment: '模板编码'
    },
    type: {
      type: DataTypes.ENUM('design', 'cargo'),
      comment: '模板类型'
    },
    steps: {
      type: DataTypes.JSON,
      comment: '步骤配置 JSON数组'
    },
    description: {
      type: DataTypes.TEXT,
      comment: '描述'
    },
    status: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: '状态: 1启用 0禁用'
    }
  }, {
    tableName: 'flow_templates',
    timestamps: true,
    underscored: true,
    comment: '流程模板表'
  });

  return FlowTemplate;
};
