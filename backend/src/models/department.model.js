/**
 * 部门模型
 * Department Model
 */
module.exports = (sequelize, DataTypes) => {
  const Department = sequelize.define('Department', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '部门ID'
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '部门名称'
    },
    code: {
      type: DataTypes.STRING,
      unique: true,
      comment: '部门编码'
    },
    parent_id: {
      type: DataTypes.INTEGER,
      comment: '父部门ID'
    },
    manager_id: {
      type: DataTypes.INTEGER,
      comment: '部门经理ID'
    },
    description: {
      type: DataTypes.TEXT,
      comment: '部门描述'
    },
    status: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: '状态: 1启用 0禁用'
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: '排序'
    }
  }, {
    tableName: 'departments',
    timestamps: true,
    underscored: true,
    comment: '部门表'
  });

  return Department;
};
