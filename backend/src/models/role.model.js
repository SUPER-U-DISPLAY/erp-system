/**
 * 角色模型
 * Role Model
 */
module.exports = (sequelize, DataTypes) => {
  const Role = sequelize.define('Role', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '角色ID'
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '角色名称'
    },
    code: {
      type: DataTypes.STRING,
      unique: true,
      comment: '角色编码'
    },
    description: {
      type: DataTypes.TEXT,
      comment: '角色描述'
    },
    permissions: {
      type: DataTypes.JSON,
      comment: '权限列表'
    },
    status: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: '状态: 1启用 0禁用'
    }
  }, {
    tableName: 'roles',
    timestamps: true,
    underscored: true,
    comment: '角色表'
  });

  return Role;
};
