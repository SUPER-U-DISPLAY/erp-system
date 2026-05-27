/**
 * 补充用户数据 & 清理测试数据脚本
 *
 * 功能：
 * 1. 清空 Project、ProjectTask、ProjectParticipant、ProductionTask、Performance 表
 * 2. 保留 Customer、CustomerField、Department、FlowTemplate 数据
 * 3. 补充 10 个新用户（密码统一为 123456）
 *
 * 运行方式: cd backend && NODE_PATH=./node_modules node ../database/init-users.js
 */
const bcrypt = require('bcryptjs');
const path = require('path');

// 加载环境变量
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

// 导入数据库和模型（脚本位于 database/，模型位于 backend/src/）
const {
  sequelize,
  Department,
  User,
  Project,
  ProjectTask,
  ProjectParticipant,
  ProductionTask,
  Performance,
  Customer,
  CustomerField,
  FlowTemplate
} = require('../backend/src/models');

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
 * 清空测试数据（保留客户、部门、流程模板）
 */
const cleanTestData = async () => {
  log.info('========================================');
  log.info('  开始清理测试数据');
  log.info('========================================');

  // 1. 清空 ProductionTask
  const prodTaskCount = await ProductionTask.count();
  if (prodTaskCount > 0) {
    await ProductionTask.destroy({ where: {}, force: true });
    log.success(`已清空 ProductionTask 表 (${prodTaskCount} 条记录)`);
  } else {
    log.info('ProductionTask 表无数据，跳过');
  }

  // 2. 清空 ProjectParticipant
  const participantCount = await ProjectParticipant.count();
  if (participantCount > 0) {
    await ProjectParticipant.destroy({ where: {}, force: true });
    log.success(`已清空 ProjectParticipant 表 (${participantCount} 条记录)`);
  } else {
    log.info('ProjectParticipant 表无数据，跳过');
  }

  // 3. 清空 ProjectTask
  const taskCount = await ProjectTask.count();
  if (taskCount > 0) {
    await ProjectTask.destroy({ where: {}, force: true });
    log.success(`已清空 ProjectTask 表 (${taskCount} 条记录)`);
  } else {
    log.info('ProjectTask 表无数据，跳过');
  }

  // 4. 清空 Project
  const projectCount = await Project.count();
  if (projectCount > 0) {
    await Project.destroy({ where: {}, force: true });
    log.success(`已清空 Project 表 (${projectCount} 条记录)`);
  } else {
    log.info('Project 表无数据，跳过');
  }

  // 5. 清空 Performance
  const perfCount = await Performance.count();
  if (perfCount > 0) {
    await Performance.destroy({ where: {}, force: true });
    log.success(`已清空 Performance 表 (${perfCount} 条记录)`);
  } else {
    log.info('Performance 表无数据，跳过');
  }

  log.info('');
  log.info('--- 保留数据统计 ---');
  const customerCount = await Customer.count();
  const customerFieldCount = await CustomerField.count();
  const deptCount = await Department.count();
  const flowCount = await FlowTemplate.count();
  log.info(`Customer: ${customerCount} 条`);
  log.info(`CustomerField: ${customerFieldCount} 条`);
  log.info(`Department: ${deptCount} 条`);
  log.info(`FlowTemplate: ${flowCount} 条`);
  log.success('测试数据清理完成');
  log.info('');
};

/**
 * 补充新用户
 */
const createNewUsers = async () => {
  log.info('========================================');
  log.info('  开始补充新用户');
  log.info('========================================');

  const defaultPassword = '123456';
  const hashedPassword = await bcrypt.hash(defaultPassword, 10);

  // 新用户列表
  const newUsers = [
    // 业务部（部门ID=1）
    {
      name: '赵业务',
      email: 'zhao.yewu@example.com',
      department_id: 1,
      position: '业务员',
      role: 'employee'
    },
    {
      name: '钱业务',
      email: 'qian.yewu@example.com',
      department_id: 1,
      position: '业务员',
      role: 'employee'
    },
    // 设计部（部门ID=2）
    {
      name: '设计师A',
      email: 'sheji.a@example.com',
      department_id: 2,
      position: '设计师',
      role: 'employee'
    },
    {
      name: '设计师B',
      email: 'sheji.b@example.com',
      department_id: 2,
      position: '设计师',
      role: 'employee'
    },
    // 报价部（部门ID=3）
    {
      name: '报价员A',
      email: 'baojia.a@example.com',
      department_id: 3,
      position: '报价员',
      role: 'employee'
    },
    // 工艺部（部门ID=4）
    {
      name: '工艺师B',
      email: 'gongyi.b@example.com',
      department_id: 4,
      position: '工艺师',
      role: 'employee'
    },
    // 下单部（部门ID=5）
    {
      name: '采购员A',
      email: 'caigou.a@example.com',
      department_id: 5,
      position: '采购员',
      role: 'employee'
    },
    // 财务部（部门ID=6）
    {
      name: '船务专员',
      email: 'chengwu@example.com',
      department_id: 6,
      position: '船务专员',
      role: 'employee'
    },
    // 项目部（部门ID=7）
    {
      name: '项目跟单A',
      email: 'xiadan.a@example.com',
      department_id: 7,
      position: '项目跟单',
      role: 'employee'
    },
    {
      name: '项目跟单B',
      email: 'xiadan.b@example.com',
      department_id: 7,
      position: '项目跟单',
      role: 'employee'
    }
  ];

  let createdCount = 0;
  let skippedCount = 0;

  for (const userData of newUsers) {
    const existingUser = await User.findOne({ where: { email: userData.email } });

    if (existingUser) {
      log.info(`用户已存在，跳过: ${userData.name} (${userData.email})`);
      skippedCount++;
      continue;
    }

    await User.create({
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      department_id: userData.department_id,
      position: userData.position,
      role: userData.role,
      status: 1
    });
    log.success(`创建用户: ${userData.name} (${userData.email}) - ${userData.position} [部门ID=${userData.department_id}]`);
    createdCount++;
  }

  log.info('');
  log.info(`新用户创建完成: 新增 ${createdCount} 个, 跳过 ${skippedCount} 个`);
  log.info(`所有新用户密码统一为: ${defaultPassword}`);
  log.info('');
};

/**
 * 输出最终用户列表
 */
const printUserSummary = async () => {
  log.info('========================================');
  log.info('  当前全部用户列表');
  log.info('========================================');

  const users = await User.findAll({
    include: [
      {
        model: Department,
        as: 'department',
        attributes: ['id', 'name', 'code']
      }
    ],
    order: [['id', 'ASC']]
  });

  console.log('');
  console.log('ID | 姓名 | 邮箱 | 部门 | 职位 | 角色 | 状态');
  console.log('---|------|------|------|------|------|------');

  for (const user of users) {
    const deptName = user.department ? user.department.name : '无';
    const statusText = user.status === 1 ? '启用' : '禁用';
    console.log(
      `${String(user.id).padStart(2)} | ${user.name.padEnd(8)} | ${user.email.padEnd(28)} | ${deptName.padEnd(6)} | ${user.position.padEnd(8)} | ${user.role.padEnd(8)} | ${statusText}`
    );
  }

  console.log('');
  log.success(`共计 ${users.length} 个用户`);
  log.info('');
};

/**
 * 主函数
 */
const main = async () => {
  log.info('');
  log.info('========================================');
  log.info('  ERP 系统用户数据补充 & 测试数据清理');
  log.info('========================================');
  log.info('');

  try {
    // 连接数据库
    await sequelize.authenticate();
    log.success('数据库连接成功');
    log.info('');

    // 1. 清理测试数据
    await cleanTestData();

    // 2. 补充新用户
    await createNewUsers();

    // 3. 输出用户汇总
    await printUserSummary();

    log.info('========================================');
    log.success('  全部操作完成！');
    log.info('========================================');
    log.info('');

    process.exit(0);
  } catch (error) {
    log.error(`操作失败: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
};

// 运行
main();
