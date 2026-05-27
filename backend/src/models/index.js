/**
 * 模型索引文件
 * 统一导出所有模型和数据库连接
 */
const sequelize = require('../config/database');
const { DataTypes } = require('sequelize');

// 导入模型定义
const DepartmentModel = require('./department.model')(sequelize, DataTypes);
const UserModel = require('./user.model')(sequelize, DataTypes);
const RoleModel = require('./role.model')(sequelize, DataTypes);
const CustomerModel = require('./customer.model')(sequelize, DataTypes);
const CustomerFieldModel = require('./customerField.model')(sequelize, DataTypes);
const PerformanceModel = require('./performance.model')(sequelize, DataTypes);
const ProjectModel = require('./project.model')(sequelize, DataTypes);
const ProjectTaskModel = require('./projectTask.model')(sequelize, DataTypes);
const ProjectParticipantModel = require('./projectParticipant.model')(sequelize, DataTypes);
const FlowTemplateModel = require('./flowTemplate.model')(sequelize, DataTypes);
const ProductionTaskModel = require('./productionTask.model')(sequelize, DataTypes);
const PurchaseModel = require('./purchase.model')(sequelize, DataTypes);
const ShippingModel = require('./shipping.model')(sequelize, DataTypes);

// ==================== 关联关系设置 ====================

// Department 关联
DepartmentModel.hasMany(UserModel, {
  foreignKey: 'department_id',
  as: 'users'
});
UserModel.belongsTo(DepartmentModel, {
  foreignKey: 'department_id',
  as: 'department'
});

// Department 自关联（父子部门）
DepartmentModel.hasOne(DepartmentModel, {
  foreignKey: 'parent_id',
  as: 'parent'
});
DepartmentModel.hasMany(DepartmentModel, {
  foreignKey: 'parent_id',
  as: 'children'
});

// Department 经理关联（用户作为部门经理）
DepartmentModel.belongsTo(UserModel, {
  foreignKey: 'manager_id',
  as: 'manager'
});
UserModel.hasMany(DepartmentModel, {
  foreignKey: 'manager_id',
  as: 'managedDepartments'
});

// User 自关联（上下级）
UserModel.hasOne(UserModel, {
  foreignKey: 'manager_id',
  as: 'manager'
});
UserModel.hasMany(UserModel, {
  foreignKey: 'manager_id',
  as: 'subordinates'
});

// Performance 与 User 的关联（填报人）
PerformanceModel.belongsTo(UserModel, {
  foreignKey: 'created_by',
  as: 'creator'
});
UserModel.hasMany(PerformanceModel, {
  foreignKey: 'created_by',
  as: 'performances'
});

// Performance 与 User 的关联（审批人）
PerformanceModel.belongsTo(UserModel, {
  foreignKey: 'approval_by',
  as: 'approver'
});
UserModel.hasMany(PerformanceModel, {
  foreignKey: 'approval_by',
  as: 'approvedPerformances'
});

// 注意：Role 模型作为独立的数据字典使用
// User.role 是字符串字段，存储角色代码（如 'admin', 'manager', 'employee'）
// 不使用外键关联，允许存储灵活的角色代码

// ==================== 客户相关关联 ====================

// Customer 与 User (业务员) 关联
CustomerModel.belongsTo(UserModel, {
  foreignKey: 'salesman_id',
  as: 'salesman'
});
UserModel.hasMany(CustomerModel, {
  foreignKey: 'salesman_id',
  as: 'customers'
});

// Customer 与 User (创建人) 关联
CustomerModel.belongsTo(UserModel, {
  foreignKey: 'created_by',
  as: 'creator'
});
UserModel.hasMany(CustomerModel, {
  foreignKey: 'created_by',
  as: 'createdCustomers'
});

// ==================== 项目相关关联 ====================

// Project 与 User (业务员) 关联
ProjectModel.belongsTo(UserModel, {
  foreignKey: 'salesman_id',
  as: 'salesman'
});
UserModel.hasMany(ProjectModel, {
  foreignKey: 'salesman_id',
  as: 'projects'
});

// Project 与 User (项目主管) 关联
ProjectModel.belongsTo(UserModel, {
  foreignKey: 'project_manager_id',
  as: 'projectManager'
});

// Project 与 User (创建人) 关联
ProjectModel.belongsTo(UserModel, {
  foreignKey: 'created_by',
  as: 'creator'
});
UserModel.hasMany(ProjectModel, {
  foreignKey: 'created_by',
  as: 'createdProjects'
});

// Project 与 ProjectTask 关联
ProjectModel.hasMany(ProjectTaskModel, {
  foreignKey: 'project_id',
  as: 'tasks'
});
ProjectTaskModel.belongsTo(ProjectModel, {
  foreignKey: 'project_id',
  as: 'project'
});

// Project 与 ProjectParticipant 关联
ProjectModel.hasMany(ProjectParticipantModel, {
  foreignKey: 'project_id',
  as: 'participants'
});
ProjectParticipantModel.belongsTo(ProjectModel, {
  foreignKey: 'project_id',
  as: 'project'
});

// Project 与 ProductionTask 关联
ProjectModel.hasMany(ProductionTaskModel, {
  foreignKey: 'project_id',
  as: 'productionTasks'
});
ProductionTaskModel.belongsTo(ProjectModel, {
  foreignKey: 'project_id',
  as: 'project'
});

// ==================== 采购单关联 ====================
PurchaseModel.belongsTo(UserModel, {
  foreignKey: 'created_by',
  as: 'creator'
});
UserModel.hasMany(PurchaseModel, {
  foreignKey: 'created_by',
  as: 'purchases'
});

PurchaseModel.belongsTo(ProjectModel, {
  foreignKey: 'project_id',
  as: 'project'
});
ProjectModel.hasMany(PurchaseModel, {
  foreignKey: 'project_id',
  as: 'purchases'
});

// ==================== 出货单关联 ====================
ShippingModel.belongsTo(UserModel, {
  foreignKey: 'created_by',
  as: 'creator'
});
UserModel.hasMany(ShippingModel, {
  foreignKey: 'created_by',
  as: 'shippings'
});

ShippingModel.belongsTo(ProjectModel, {
  foreignKey: 'project_id',
  as: 'project'
});
ProjectModel.hasMany(ShippingModel, {
  foreignKey: 'project_id',
  as: 'shippings'
});

ShippingModel.belongsTo(PurchaseModel, {
  foreignKey: 'purchase_id',
  as: 'purchase'
});
PurchaseModel.hasMany(ShippingModel, {
  foreignKey: 'purchase_id',
  as: 'shippings'
});

// ==================== 导出 ====================
module.exports = {
  sequelize,
  Department: DepartmentModel,
  User: UserModel,
  Role: RoleModel,
  Customer: CustomerModel,
  CustomerField: CustomerFieldModel,
  Performance: PerformanceModel,
  Project: ProjectModel,
  ProjectTask: ProjectTaskModel,
  ProjectParticipant: ProjectParticipantModel,
  FlowTemplate: FlowTemplateModel,
  ProductionTask: ProductionTaskModel,
  Purchase: PurchaseModel,
  Shipping: ShippingModel
};
