/**
 * 生产任务模型
 * ProductionTask Model
 */
module.exports = (sequelize, DataTypes) => {
  const ProductionTask = sequelize.define('ProductionTask', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '任务ID'
    },
    project_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '项目ID'
    },
    task_name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '任务名称'
    },
    task_type: {
      type: DataTypes.STRING,
      comment: '任务类型: craft工艺会 material备料 cutting开料 hardware五金 wood木工 paint油漆 assemble组装 quality质检 pack打包'
    },
    assignee_id: {
      type: DataTypes.INTEGER,
      comment: '负责人ID'
    },
    assignee_name: {
      type: DataTypes.STRING,
      comment: '负责人名称'
    },
    status: {
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'paused'),
      defaultValue: 'pending',
      comment: '状态'
    },
    progress: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '进度百分比'
    },
    expected_end: {
      type: DataTypes.DATE,
      comment: '预计完成时间'
    },
    actual_end: {
      type: DataTypes.DATE,
      comment: '实际完成时间'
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
    tableName: 'production_tasks',
    timestamps: true,
    underscored: true,
    comment: '生产任务表'
  });

  return ProductionTask;
};
