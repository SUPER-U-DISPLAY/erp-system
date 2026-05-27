/**
 * 数据库初始化数据脚本
 * 运行方式: node database/init-data.js
 */
const bcrypt = require('bcryptjs');
const path = require('path');

// 加载环境变量
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// 导入数据库和模型
const { sequelize, Department, User, Role } = require('../src/models');
const { seedCRMData } = require('./seed-crm');
const { initPerformanceData } = require('./init-performance-data');

/**
 * 统一日志输出
 */
const log = {
  info: (msg) => console.log(`[INFO] ${msg}`),
  success: (msg) => console.log(`[SUCCESS] ${msg}`),
  error: (msg) => console.error(`[ERROR] ${msg}`),
  warn: (msg) => console.warn(`[WARN] ${msg}`)
};

/**
 * 初始化角色数据
 */
const initRoles = async () => {
  log.info('开始初始化角色数据...');

  const roles = [
    {
      name: '系统管理员',
      code: 'admin',
      description: '系统最高管理员，拥有所有权限',
      permissions: ['*'],
      status: 1
    },
    {
      name: '部门经理',
      code: 'manager',
      description: '部门经理，可管理本部门用户和业务',
      permissions: ['user:read', 'user:update', 'department:read', 'department:update'],
      status: 1
    },
    {
      name: '普通员工',
      code: 'employee',
      description: '普通员工，仅有基础操作权限',
      permissions: ['user:read:self', 'department:read'],
      status: 1
    }
  ];

  for (const role of roles) {
    const [roleInstance, created] = await Role.findOrCreate({
      where: { code: role.code },
      defaults: role
    });
    if (created) {
      log.success(`创建角色: ${role.name}`);
    } else {
      log.info(`角色已存在: ${role.name}`);
    }
  }

  log.success('角色数据初始化完成');
};

/**
 * 初始化部门数据
 */
const initDepartments = async () => {
  log.info('开始初始化部门数据...');

  const departments = [
    {
      name: '业务部',
      code: 'SALES',
      description: '负责客户开发、订单获取、报价跟进等业务工作',
      sort_order: 1,
      status: 1
    },
    {
      name: '设计部',
      code: 'DESIGN',
      description: '负责产品设计、包装设计、视觉设计等工作',
      sort_order: 2,
      status: 1
    },
    {
      name: '报价部',
      code: 'QUOTE',
      description: '负责产品成本核算、报价单制作、价格策略制定',
      sort_order: 3,
      status: 1
    },
    {
      name: '工艺部',
      code: 'TECH',
      description: '负责生产工艺设计、技术标准制定、生产指导',
      sort_order: 4,
      status: 1
    },
    {
      name: '下单部',
      code: 'ORDER',
      description: '负责订单处理、生产排单、物料采购协调',
      sort_order: 5,
      status: 1
    },
    {
      name: '财务部',
      code: 'FINANCE',
      description: '负责财务核算、账务管理、资金管理',
      sort_order: 6,
      status: 1
    },
    {
      name: '项目部',
      code: 'PROJECT',
      description: '负责项目整体协调、进度跟踪、质量管控',
      sort_order: 7,
      status: 1
    }
  ];

  const createdDepartments = {};

  for (const dept of departments) {
    const [department, created] = await Department.findOrCreate({
      where: { code: dept.code },
      defaults: dept
    });
    createdDepartments[dept.code] = department;
    if (created) {
      log.success(`创建部门: ${dept.name}`);
    } else {
      log.info(`部门已存在: ${dept.name}`);
    }
  }

  log.success('部门数据初始化完成');
  return createdDepartments;
};

/**
 * 初始化管理员账号
 */
const initAdminUser = async (departments) => {
  log.info('开始初始化管理员账号...');

  const adminEmail = 'admin@example.com';
  const adminPassword = 'admin123';

  // 检查管理员是否已存在
  const existingAdmin = await User.findOne({ where: { email: adminEmail } });

  if (existingAdmin) {
    log.info('管理员账号已存在');
    // 更新管理员密码
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    await existingAdmin.update({ password: hashedPassword });
    log.success('管理员密码已重置为: admin123');
    return existingAdmin;
  }

  // 获取业务部作为默认部门
  const defaultDept = departments['SALES'];

  // 创建管理员
  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  const admin = await User.create({
    name: '系统管理员',
    email: adminEmail,
    password: hashedPassword,
    phone: '13800138000',
    department_id: defaultDept ? defaultDept.id : null,
    position: '系统管理员',
    role: 'admin',
    status: 1
  });

  log.success(`创建管理员账号: ${adminEmail} / ${adminPassword}`);

  // 更新业务部经理为管理员
  if (defaultDept) {
    await defaultDept.update({ manager_id: admin.id });
    log.success(`设置管理员为 ${defaultDept.name} 的部门经理`);
  }

  return admin;
};

/**
 * 初始化示例用户
 */
const initSampleUsers = async (departments) => {
  log.info('开始初始化示例用户...');

  const sampleUsers = [
    {
      name: '张业务',
      email: 'zhang.yewu@example.com',
      phone: '13800138001',
      department: 'SALES',
      position: '业务主管',
      role: 'manager'
    },
    {
      name: '李设计',
      email: 'li.sheji@example.com',
      phone: '13800138002',
      department: 'DESIGN',
      position: '设计主管',
      role: 'manager'
    },
    {
      name: '王报价',
      email: 'wang.baoji@example.com',
      phone: '13800138003',
      department: 'QUOTE',
      position: '报价主管',
      role: 'manager'
    },
    {
      name: '刘工艺',
      email: 'liu.gongyi@example.com',
      phone: '13800138004',
      department: 'TECH',
      position: '工艺工程师',
      role: 'employee'
    },
    {
      name: '陈下单',
      email: 'chen.xiadan@example.com',
      phone: '13800138005',
      department: 'ORDER',
      position: '下单员',
      role: 'employee'
    },
    {
      name: '赵财务',
      email: 'zhao.caiwu@example.com',
      phone: '13800138006',
      department: 'FINANCE',
      position: '财务主管',
      role: 'manager'
    },
    {
      name: '孙项目',
      email: 'sun.xiangmu@example.com',
      phone: '13800138007',
      department: 'PROJECT',
      position: '项目经理',
      role: 'manager'
    },
    {
      name: '周员工',
      email: 'zhou.yuangong@example.com',
      phone: '13800138008',
      department: 'SALES',
      position: '业务员',
      role: 'employee'
    }
  ];

  const defaultPassword = '123456';
  const hashedPassword = await bcrypt.hash(defaultPassword, 10);

  for (const user of sampleUsers) {
    const existingUser = await User.findOne({ where: { email: user.email } });

    if (!existingUser) {
      const dept = departments[user.department];
      await User.create({
        name: user.name,
        email: user.email,
        password: hashedPassword,
        phone: user.phone,
        department_id: dept ? dept.id : null,
        position: user.position,
        role: user.role,
        status: 1
      });
      log.success(`创建示例用户: ${user.name} (${user.email})`);
    } else {
      log.info(`用户已存在: ${user.name}`);
    }
  }

  log.success(`所有示例用户密码统一为: ${defaultPassword}`);
  log.success('示例用户数据初始化完成');
};

/**
 * 主函数
 */
const initDatabase = async () => {
  log.info('========================================');
  log.info('      ERP 系统数据库初始化开始');
  log.info('========================================');
  log.info('');

  try {
    // 连接数据库
    await sequelize.authenticate();
    log.success('数据库连接成功');

    // 同步模型（仅在开发环境使用）
    await sequelize.sync({ alter: true });
    log.success('数据库模型同步完成');
    log.info('');

    // 初始化数据
    await initRoles();
    log.info('');

    const departments = await initDepartments();
    log.info('');

    await initAdminUser(departments);
    log.info('');

    await initSampleUsers(departments);
    log.info('');

    // 初始化CRM数据
    await seedCRMData();
    log.info('');

    // 初始化业绩数据
    await initPerformanceData();
    log.info('');

    log.info('========================================');
    log.success('      数据库初始化全部完成！');
    log.info('========================================');
    log.info('');
    log.info('默认管理员账号: admin@example.com');
    log.info('默认管理员密码: admin123');
    log.info('');
    log.info('请尽快修改默认密码以确保系统安全！');
    log.info('');

    process.exit(0);
  } catch (error) {
    log.error(`初始化失败: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
};

// 运行初始化
initDatabase();
