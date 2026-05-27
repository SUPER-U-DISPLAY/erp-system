/**
 * 项目模型
 * Project Model
 */
module.exports = (sequelize, DataTypes) => {
  const Project = sequelize.define('Project', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '项目ID'
    },
    project_no: {
      type: DataTypes.STRING,
      unique: true,
      comment: '项目编号'
    },
    project_name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '项目名称'
    },
    project_type: {
      type: DataTypes.ENUM('design', 'cargo', 'design_to_cargo'),
      comment: '项目类型: design设计单 cargo大货单 design_to_cargo设计转大货'
    },
    customer_id: {
      type: DataTypes.INTEGER,
      comment: '客户ID'
    },
    customer_name: {
      type: DataTypes.STRING,
      comment: '客户名称'
    },
    pi_no: {
      type: DataTypes.STRING,
      comment: 'PI号'
    },
    order_amount: {
      type: DataTypes.DECIMAL(15, 2),
      comment: '订单金额'
    },
    currency: {
      type: DataTypes.STRING,
      defaultValue: 'USD',
      comment: '货币'
    },
    current_stage: {
      type: DataTypes.STRING,
      comment: '当前阶段'
    },
    current_step: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: '当前步骤'
    },
    stage_status: {
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'paused', 'cancelled'),
      defaultValue: 'pending',
      comment: '阶段状态'
    },
    priority: {
      type: DataTypes.INTEGER,
      defaultValue: 5,
      comment: '优先级 1-10'
    },
    start_date: {
      type: DataTypes.DATEONLY,
      comment: '开始日期'
    },
    expected_end_date: {
      type: DataTypes.DATEONLY,
      comment: '预计结束日期'
    },
    actual_end_date: {
      type: DataTypes.DATEONLY,
      comment: '实际结束日期'
    },
    salesman_id: {
      type: DataTypes.INTEGER,
      comment: '业务员ID'
    },
    salesman_name: {
      type: DataTypes.STRING,
      comment: '业务员名称'
    },
    project_manager_id: {
      type: DataTypes.INTEGER,
      comment: '项目主管ID'
    },
    custom_fields: {
      type: DataTypes.JSON,
      comment: '自定义字段'
    },
    description: {
      type: DataTypes.TEXT,
      comment: '项目描述'
    },
    created_by: {
      type: DataTypes.INTEGER,
      comment: '创建人'
    },
    status: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: '状态: 1进行中 2已完成 0已取消 3暂停'
    }
  }, {
    tableName: 'projects',
    timestamps: true,
    underscored: true,
    comment: '项目表'
  });

  return Project;
};
