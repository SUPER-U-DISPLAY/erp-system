/**
 * 项目参与人模型
 * ProjectParticipant Model
 */
module.exports = (sequelize, DataTypes) => {
  const ProjectParticipant = sequelize.define('ProjectParticipant', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      comment: 'ID'
    },
    project_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '项目ID'
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '用户ID'
    },
    user_name: {
      type: DataTypes.STRING,
      comment: '用户名称'
    },
    role: {
      type: DataTypes.STRING,
      comment: '在项目中的角色'
    },
    join_date: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      comment: '加入日期'
    }
  }, {
    tableName: 'project_participants',
    timestamps: true,
    underscored: true,
    comment: '项目参与人表'
  });

  return ProjectParticipant;
};
