/**
 * 项目任务模型
 * ProjectTask Model
 */
module.exports = (sequelize, DataTypes) => {
  const ProjectTask = sequelize.define('ProjectTask', {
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
      comment: '任务类型: layout布局图 effect效果图 quote报价资料 construction施工图 produce生产 quality质检 pack打包 ship发货 after_sale售后'
    },
    task_stage: {
      type: DataTypes.ENUM('design', 'cargo'),
      comment: '所属阶段: design设计 cargo大货'
    },
    assignee_id: {
      type: DataTypes.INTEGER,
      comment: '负责人ID'
    },
    assignee_name: {
      type: DataTypes.STRING,
      comment: '负责人名称'
    },
    reviewer_id: {
      type: DataTypes.INTEGER,
      comment: '审核人ID'
    },
    priority: {
      type: DataTypes.INTEGER,
      defaultValue: 5,
      comment: '优先级 1-10'
    },
    version: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: '版本号/稿号'
    },
    status: {
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'rejected', 'cancelled'),
      defaultValue: 'pending',
      comment: '状态'
    },
    progress: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '进度百分比 0-100'
    },
    expected_start: {
      type: DataTypes.DATE,
      comment: '预计开始时间'
    },
    expected_end: {
      type: DataTypes.DATE,
      comment: '预计结束时间'
    },
    actual_start: {
      type: DataTypes.DATE,
      comment: '实际开始时间'
    },
    actual_end: {
      type: DataTypes.DATE,
      comment: '实际结束时间'
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '排序'
    },
    remark: {
      type: DataTypes.TEXT,
      comment: '备注'
    },
    attachment: {
      type: DataTypes.JSON,
      comment: '附件'
    },
    created_by: {
      type: DataTypes.INTEGER,
      comment: '创建人'
    }
  }, {
    tableName: 'project_tasks',
    timestamps: true,
    underscored: true,
    comment: '项目任务表'
  });

  return ProjectTask;
};
