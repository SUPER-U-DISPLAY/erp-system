/**
 * 用户模型
 * User Model
 */
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: '用户ID'
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '用户名'
    },
    email: {
      type: DataTypes.STRING,
      unique: true,
      comment: '邮箱'
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: '密码'
    },
    phone: {
      type: DataTypes.STRING,
      comment: '手机号'
    },
    avatar: {
      type: DataTypes.STRING,
      comment: '头像'
    },
    department_id: {
      type: DataTypes.INTEGER,
      comment: '部门ID'
    },
    position: {
      type: DataTypes.STRING,
      comment: '职位'
    },
    role: {
      type: DataTypes.STRING,
      defaultValue: 'employee',
      comment: '角色: admin, manager, employee'
    },
    status: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: '状态: 1启用 0禁用'
    },
    last_login: {
      type: DataTypes.DATE,
      comment: '最后登录时间'
    }
  }, {
    tableName: 'users',
    timestamps: true,
    underscored: true,
    comment: '用户表'
  });

  return User;
};
