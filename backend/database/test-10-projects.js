/**
 * ERP系统 - 10个项目真实业务流程端到端测试
 *
 * 模拟不同角色通过API执行真实业务操作：
 * - 业务员：创建项目、提交内部下单文件
 * - 设计主管：接收项目、分配设计师
 * - 设计师：执行设计任务（布局图、效果图、报价资料）
 * - 报价员：核算报价
 * - 工艺师：绘制施工图
 * - 项目跟单：审核施工图、跟进生产
 * - 下单部：安排下单、区分工厂/外发
 * - 财务：审核价格
 * - 船务：订舱发货
 */

const BASE_URL = 'http://localhost:3000/api';

// ==================== 角色账号 ====================
const USERS = {
  zhang_yewu:   { email: 'zhang.yewu@example.com', password: '123456', name: '张业务', role: '业务员' },
  li_sheji:     { email: 'li.sheji@example.com', password: '123456', name: '李设计', role: '设计主管' },
  sheji_a:      { email: 'sheji.a@example.com', password: '123456', name: '设计师A', role: '设计师' },
  sheji_b:      { email: 'sheji.b@example.com', password: '123456', name: '设计师B', role: '设计师' },
  wang_baojia:  { email: 'wang.baoji@example.com', password: '123456', name: '王报价', role: '报价主管' },
  baojia_a:     { email: 'baojia.a@example.com', password: '123456', name: '报价员A', role: '报价员' },
  liu_gongyi:   { email: 'liu.gongyi@example.com', password: '123456', name: '刘工艺', role: '工艺师' },
  gongyi_b:     { email: 'gongyi.b@example.com', password: '123456', name: '工艺师B', role: '工艺师' },
  chen_xiadan:  { email: 'chen.xiadan@example.com', password: '123456', name: '陈下单', role: '下单员' },
  caigou_a:     { email: 'caigou.a@example.com', password: '123456', name: '采购员A', role: '采购员' },
  zhao_caiwu:   { email: 'zhao.caiwu@example.com', password: '123456', name: '赵财务', role: '财务主管' },
  chengwu:      { email: 'chengwu@example.com', password: '123456', name: '船务专员', role: '船务专员' },
  sun_xiangmu:  { email: 'sun.xiangmu@example.com', password: '123456', name: '孙项目', role: '项目主管' },
  xiadan_a:     { email: 'xiadan.a@example.com', password: '123456', name: '项目跟单A', role: '项目跟单' },
  xiadan_b:     { email: 'xiadan.b@example.com', password: '123456', name: '项目跟单B', role: '项目跟单' },
  zhao_yewu:    { email: 'zhao.yewu@example.com', password: '123456', name: '赵业务', role: '业务员' },
  qian_yewu:    { email: 'qian.yewu@example.com', password: '123456', name: '钱业务', role: '业务员' },
  admin:        { email: 'admin@example.com', password: 'admin123', name: '管理员', role: '管理员' },
};

// Token 缓存
const tokens = {};

// 延迟函数（避免SQLite并发问题）
const delay = (ms = 100) => new Promise(resolve => setTimeout(resolve, ms));

// ==================== 工具函数 ====================
async function api(method, path, data, userKey = 'admin') {
  if (!tokens[userKey]) {
    const user = USERS[userKey];
    if (!user) throw new Error(`用户不存在: ${userKey}`);
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user.email, password: user.password })
    });
    const loginData = await loginRes.json();
    if (!loginData.success) throw new Error(`登录失败 [${userKey}]: ${loginData.message}`);
    tokens[userKey] = loginData.data.token;
  }

  const opts = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${tokens[userKey]}`
    }
  };
  if (data && method !== 'GET') opts.body = JSON.stringify(data);

  const url = method === 'GET' && data
    ? `${BASE_URL}${path}?${new URLSearchParams(data).toString()}`
    : `${BASE_URL}${path}`;

  const res = await fetch(url, opts);

  // 检查HTTP状态码
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status} ${method} ${path}: ${text.substring(0, 200)}`);
  }

  const resData = await res.json();
  if (!resData.success) {
    throw new Error(`API错误 ${method} ${path}: ${resData.message}`);
  }
  await delay(100); // 避免SQLite并发写入冲突
  return resData;
}

function log(step, message, status = '✓') {
  const timestamp = new Date().toLocaleTimeString();
  console.log(`  ${status} [${timestamp}] ${step}: ${message}`);
}

function logProject(projectName, message) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`  📋 ${projectName}`);
  console.log(`${'='.repeat(60)}`);
  if (message) console.log(`  ${message}`);
}

// ==================== 业务流程函数 ====================

// 步骤1: 业务员创建项目
async function createProject(userKey, projectData) {
  log('业务员创建项目', `${USERS[userKey].name} 创建项目: ${projectData.project_name}`, '👤');
  const res = await api('POST', '/projects', projectData, userKey);
  log('项目创建成功', `编号: ${res.data.project_no}, ID: ${res.data.id}`);
  return res.data;
}

// 步骤2: 项目阶段流转
async function transitionProject(userKey, projectId, action, note = '') {
  const actionNames = { next: '推进', start: '开始', pause: '暂停', resume: '恢复', complete: '完成', cancel: '取消', goto: '跳转' };
  log('项目流转', `${USERS[userKey].name} 执行: ${actionNames[action] || action}`, '🔀');
  const res = await api('POST', `/projects/${projectId}/transition`, { action, note }, userKey);
  return res.data;
}

// 步骤3: 创建项目任务
async function createTask(userKey, projectId, taskData) {
  log('创建任务', `${USERS[userKey].name} 创建任务: ${taskData.task_name}`, '📝');
  const res = await api('POST', '/tasks', {
    project_id: projectId,
    ...taskData
  }, userKey);
  log('任务创建成功', `任务ID: ${res.data.id}`);
  return res.data;
}

// 步骤4: 更新任务状态
async function updateTaskStatus(userKey, taskId, status, remark = '') {
  const statusNames = { pending: '待处理', processing: '进行中', completed: '已完成', rejected: '已驳回', paused: '已暂停', cancelled: '已取消' };
  log('更新任务状态', `${USERS[userKey].name} 将任务 ${taskId} 状态改为 ${statusNames[status] || status}`, '🔄');
  const res = await api('PUT', `/tasks/${taskId}/status`, { status, remark }, userKey);
  return res.data;
}

// 步骤5: 更新任务进度
async function updateTaskProgress(userKey, taskId, progress) {
  log('更新任务进度', `${USERS[userKey].name} 将任务 ${taskId} 进度更新为 ${progress}%`, '📊');
  const res = await api('PUT', `/tasks/${taskId}/progress`, { progress }, userKey);
  return res.data;
}

// 步骤6: 创建生产任务（注意：必须用 /production 路径）
async function createProductionTask(userKey, projectId, taskData) {
  log('创建生产任务', `${USERS[userKey].name} 创建: ${taskData.task_name}`, '🏭');
  const res = await api('POST', '/production-tasks/production', {
    project_id: projectId,
    ...taskData
  }, userKey);
  log('生产任务创建成功', `ID: ${res.data.id}`);
  return res.data;
}

// 步骤7: 更新生产任务状态（注意：必须用 /production/:id/status 路径）
async function updateProductionStatus(userKey, taskId, status) {
  const statusNames = { pending: '待处理', processing: '进行中', completed: '已完成', paused: '已暂停' };
  log('更新生产任务', `${USERS[userKey].name} -> ${statusNames[status] || status}`, '🔄');
  const res = await api('PUT', `/production-tasks/production/${taskId}/status`, { status }, userKey);
  return res.data;
}

// 步骤8: 更新生产任务进度（注意：必须用 /production/:id/progress 路径）
async function updateProductionProgress(userKey, taskId, progress) {
  const res = await api('PUT', `/production-tasks/production/${taskId}/progress`, { progress }, userKey);
  return res.data;
}

// 步骤9: 提交业绩
async function submitPerformance(userKey, perfData) {
  log('提交业绩', `${USERS[userKey].name} 提交业绩: ${perfData.project_name}`, '💰');
  const res = await api('POST', '/performances', perfData, userKey);
  log('业绩提交成功', `金额: ${perfData.amount} ${perfData.currency}`);
  return res.data;
}

// 辅助函数：获取生产任务的userKey
function getProdUserKey(assigneeName) {
  const mapping = {
    '项目跟单A': 'xiadan_a',
    '项目跟单B': 'xiadan_b',
    '采购员A': 'caigou_a',
    '工艺师B': 'gongyi_b',
    '刘工艺': 'liu_gongyi',
  };
  return mapping[assigneeName] || 'xiadan_a';
}

// 辅助函数：执行完整的生产任务流程
async function executeProductionTask(userKey, projectId, taskDef) {
  const prodTask = await createProductionTask(userKey, projectId, taskDef);
  const executorKey = getProdUserKey(taskDef.assignee_name);
  await updateProductionStatus(executorKey, prodTask.id, 'processing');
  await updateProductionProgress(executorKey, prodTask.id, 100);
  await updateProductionStatus(executorKey, prodTask.id, 'completed');
  return prodTask;
}

// 标准生产任务列表
const STANDARD_PROD_TASKS = [
  { task_name: '工艺会', task_type: 'craft', assignee_name: '项目跟单A' },
  { task_name: '备料', task_type: 'material', assignee_name: '采购员A' },
  { task_name: '开料', task_type: 'cutting', assignee_name: '工艺师B' },
  { task_name: '木工制作', task_type: 'wood', assignee_name: '工艺师B' },
  { task_name: '表面处理', task_type: 'paint', assignee_name: '工艺师B' },
  { task_name: '组装', task_type: 'assemble', assignee_name: '项目跟单B' },
  { task_name: '质检', task_type: 'quality', assignee_name: '项目跟单A' },
  { task_name: '打包', task_type: 'pack', assignee_name: '项目跟单B' },
];

// ==================== 10个项目测试场景 ====================

async function testProject1() {
  // 项目1: 美国纽约手机旗舰店 - 设计转大货（完整全流程）
  logProject('项目1: 美国纽约手机旗舰店', '设计转大货 - 完整全流程');

  // 1. 业务员张业务创建项目
  const project = await createProject('zhang_yewu', {
    project_name: '美国纽约手机旗舰店',
    project_type: 'design_to_cargo',
    customer_name: 'Apple Premium Reseller NYC',
    pi_no: 'PI-2026-001',
    order_amount: 150000,
    currency: 'USD',
    salesman_name: '张业务',
    priority: 8,
    expected_end_date: '2026-09-15',
    description: '美国纽约Apple授权经销商旗舰店装修，面积约300平方米'
  });

  // 2. 设计主管接收项目（推进到下一阶段）
  await transitionProject('li_sheji', project.id, 'next', '设计主管接收，开始设计阶段');

  // 3. 设计主管分配任务给设计师
  const task1 = await createTask('li_sheji', project.id, {
    task_name: '平面布局图设计（一稿）',
    task_type: 'layout',
    task_stage: 'design',
    assignee_name: '设计师A',
    priority: 9
  });
  const task2 = await createTask('li_sheji', project.id, {
    task_name: '报价资料整理',
    task_type: 'quote',
    task_stage: 'design',
    assignee_name: '报价员A',
    priority: 9
  });

  // 4. 设计师A执行布局图
  await updateTaskStatus('sheji_a', task1.id, 'processing');
  await updateTaskProgress('sheji_a', task1.id, 50);
  await updateTaskProgress('sheji_a', task1.id, 100);
  await updateTaskStatus('sheji_a', task1.id, 'completed', '布局图一稿完成');

  // 5. 报价员A执行报价
  await updateTaskStatus('baojia_a', task2.id, 'processing');
  await updateTaskProgress('baojia_a', task2.id, 100);
  await updateTaskStatus('baojia_a', task2.id, 'completed', '报价核算完成，总金额$150,000');

  // 6. 创建效果图任务
  const task3 = await createTask('li_sheji', project.id, {
    task_name: '3D效果图制作',
    task_type: 'effect',
    task_stage: 'design',
    assignee_name: '设计师B',
    priority: 8
  });
  await updateTaskStatus('sheji_b', task3.id, 'processing');
  await updateTaskProgress('sheji_b', task3.id, 100);
  await updateTaskStatus('sheji_b', task3.id, 'completed', '效果图完成');

  // 7. 客户确认，转大货阶段 - 创建施工图任务
  const task4 = await createTask('li_sheji', project.id, {
    task_name: '施工图绘制',
    task_type: 'construction',
    task_stage: 'cargo',
    assignee_name: '刘工艺',
    priority: 9
  });
  await updateTaskStatus('liu_gongyi', task4.id, 'processing');
  await updateTaskProgress('liu_gongyi', task4.id, 100);
  await updateTaskStatus('liu_gongyi', task4.id, 'completed', '施工图完成，已发送业务员翻译');

  // 8. 项目跟单审核施工图
  const task5 = await createTask('sun_xiangmu', project.id, {
    task_name: '施工图审核',
    task_type: 'review',
    task_stage: 'cargo',
    assignee_name: '项目跟单A',
    priority: 8
  });
  await updateTaskStatus('xiadan_a', task5.id, 'processing');
  await updateTaskStatus('xiadan_a', task5.id, 'completed', '施工图审核通过');

  // 9. 下单部安排生产
  const task6 = await createTask('chen_xiadan', project.id, {
    task_name: '生产下单安排',
    task_type: 'ordering',
    task_stage: 'cargo',
    assignee_name: '陈下单',
    priority: 9
  });
  await updateTaskStatus('chen_xiadan', task6.id, 'processing');
  await updateTaskStatus('chen_xiadan', task6.id, 'completed', '已安排工厂生产，部分外发采购');

  // 10. 财务审核
  const task7 = await createTask('zhao_caiwu', project.id, {
    task_name: '订单价格审核',
    task_type: 'finance_review',
    task_stage: 'cargo',
    assignee_name: '赵财务',
    priority: 8
  });
  await updateTaskStatus('zhao_caiwu', task7.id, 'processing');
  await updateTaskStatus('zhao_caiwu', task7.id, 'completed', '价格审核通过');

  // 11. 创建生产任务并执行（使用正确的 /production 路径）
  for (const pt of STANDARD_PROD_TASKS) {
    await executeProductionTask('sun_xiangmu', project.id, pt);
  }

  // 12. 发货
  const task8 = await createTask('sun_xiangmu', project.id, {
    task_name: '订舱发货',
    task_type: 'shipping',
    task_stage: 'cargo',
    assignee_name: '船务专员',
    priority: 10
  });
  await updateTaskStatus('chengwu', task8.id, 'processing');
  await updateTaskStatus('chengwu', task8.id, 'completed', '已订舱，预计2026-08-20发货');

  // 13. 业务员提交业绩
  await submitPerformance('zhang_yewu', {
    project_id: project.id,
    project_name: '美国纽约手机旗舰店',
    customer_name: 'Apple Premium Reseller NYC',
    order_no: 'PI-2026-001',
    order_type: 'design_to_cargo',
    amount: 150000,
    currency: 'USD',
    order_date: '2026-05-26',
    payment_status: 'partial',
    payment_amount: 45000
  });

  // 14. 完成项目
  await transitionProject('zhang_yewu', project.id, 'complete', '项目全部完成，客户确认收货');
  log('项目完成', '项目1全流程测试通过！', '🎉');
}

async function testProject2() {
  // 项目2: 澳洲悉尼咖啡连锁店 - 大货单（完整大货流程）
  logProject('项目2: 澳洲悉尼咖啡连锁店', '大货单 - 完整大货流程');

  const project = await createProject('zhao_yewu', {
    project_name: '澳洲悉尼咖啡连锁店',
    project_type: 'cargo',
    customer_name: 'Starbucks Australia',
    pi_no: 'PI-2026-002',
    order_amount: 85000,
    currency: 'USD',
    salesman_name: '赵业务',
    priority: 7,
    expected_end_date: '2026-08-01',
    description: '悉尼3家Starbucks门店展示道具定制'
  });

  await transitionProject('sun_xiangmu', project.id, 'next', '项目主管接收，开始大货流程');

  // 施工图
  const t1 = await createTask('sun_xiangmu', project.id, {
    task_name: '施工图绘制', task_type: 'construction', task_stage: 'cargo',
    assignee_name: '刘工艺', priority: 9
  });
  await updateTaskStatus('liu_gongyi', t1.id, 'processing');
  await updateTaskProgress('liu_gongyi', t1.id, 100);
  await updateTaskStatus('liu_gongyi', t1.id, 'completed');

  // 生产任务
  for (const pt of STANDARD_PROD_TASKS) {
    await executeProductionTask('sun_xiangmu', project.id, pt);
  }

  await submitPerformance('zhao_yewu', {
    project_id: project.id, project_name: '澳洲悉尼咖啡连锁店',
    customer_name: 'Starbucks Australia', order_no: 'PI-2026-002',
    order_type: 'cargo', amount: 85000, currency: 'USD',
    order_date: '2026-05-26', payment_status: 'paid', payment_amount: 85000
  });

  await transitionProject('zhao_yewu', project.id, 'complete', '项目完成');
  log('项目完成', '项目2大货流程测试通过！', '🎉');
}

async function testProject3() {
  // 项目3: 英国伦敦珠宝展示店 - 设计单（完整设计流程）
  logProject('项目3: 英国伦敦珠宝展示店', '设计单 - 完整设计流程');

  const project = await createProject('wang_baojia', {
    project_name: '英国伦敦珠宝展示店',
    project_type: 'design',
    customer_name: 'Tiffany & Co UK',
    pi_no: 'PI-2026-003',
    order_amount: 200000,
    currency: 'GBP',
    salesman_name: '王报价',
    priority: 9,
    expected_end_date: '2026-07-10',
    description: '伦敦Tiffany旗舰店展示柜设计，面积约200平方米'
  });

  await transitionProject('li_sheji', project.id, 'next', '设计主管接收，开始设计');

  // 设计任务
  const tasks = [
    { task_name: '平面布局图设计', task_type: 'layout', assignee_name: '设计师A', userKey: 'sheji_a' },
    { task_name: '3D效果图制作', task_type: 'effect', assignee_name: '设计师B', userKey: 'sheji_b' },
    { task_name: '报价资料整理', task_type: 'quote', assignee_name: '报价员A', userKey: 'baojia_a' },
  ];

  for (const t of tasks) {
    const task = await createTask('li_sheji', project.id, {
      task_name: t.task_name, task_type: t.task_type, task_stage: 'design',
      assignee_name: t.assignee_name, priority: 8
    });
    await updateTaskStatus(t.userKey, task.id, 'processing');
    await updateTaskProgress(t.userKey, task.id, 100);
    await updateTaskStatus(t.userKey, task.id, 'completed');
  }

  await submitPerformance('wang_baojia', {
    project_id: project.id, project_name: '英国伦敦珠宝展示店',
    customer_name: 'Tiffany & Co UK', order_no: 'PI-2026-003',
    order_type: 'design', amount: 200000, currency: 'GBP',
    order_date: '2026-05-26', payment_status: 'paid', payment_amount: 200000
  });

  await transitionProject('wang_baojia', project.id, 'complete', '设计完成，客户满意');
  log('项目完成', '项目3设计单流程测试通过！', '🎉');
}

async function testProject4() {
  // 项目4: 日本东京美妆店铺 - 设计转大货（客户中途取消）
  logProject('项目4: 日本东京美妆店铺', '设计转大货 - 客户中途取消');

  const project = await createProject('zhang_yewu', {
    project_name: '日本东京美妆店铺',
    project_type: 'design_to_cargo',
    customer_name: 'Shiseido Tokyo',
    pi_no: 'PI-2026-004',
    order_amount: 120000,
    currency: 'USD',
    salesman_name: '张业务',
    priority: 6,
    expected_end_date: '2026-08-20',
    description: '东京银座资生堂旗舰店装修设计'
  });

  await transitionProject('li_sheji', project.id, 'next', '设计主管接收');

  // 做了一部分设计
  const t1 = await createTask('li_sheji', project.id, {
    task_name: '平面布局图设计', task_type: 'layout', task_stage: 'design',
    assignee_name: '设计师A', priority: 8
  });
  await updateTaskStatus('sheji_a', t1.id, 'processing');
  await updateTaskProgress('sheji_a', t1.id, 60);

  // 客户取消
  await transitionProject('zhang_yewu', project.id, 'cancel', '客户因预算原因取消项目');
  await updateTaskStatus('sheji_a', t1.id, 'cancelled', '项目取消');
  log('项目取消', '项目4客户取消流程测试通过！', '⚠️');
}

async function testProject5() {
  // 项目5: 德国慕尼黑运动品牌店 - 大货单（生产暂停后恢复）
  logProject('项目5: 德国慕尼黑运动品牌店', '大货单 - 生产暂停后恢复');

  const project = await createProject('zhao_yewu', {
    project_name: '德国慕尼黑运动品牌店',
    project_type: 'cargo',
    customer_name: 'Adidas Germany',
    pi_no: 'PI-2026-005',
    order_amount: 95000,
    currency: 'EUR',
    salesman_name: '赵业务',
    priority: 7,
    expected_end_date: '2026-09-01',
    description: '慕尼黑Adidas旗舰店展示道具'
  });

  await transitionProject('sun_xiangmu', project.id, 'next', '项目主管接收');

  // 施工图
  const t1 = await createTask('sun_xiangmu', project.id, {
    task_name: '施工图绘制', task_type: 'construction', task_stage: 'cargo',
    assignee_name: '刘工艺', priority: 9
  });
  await updateTaskStatus('liu_gongyi', t1.id, 'processing');
  await updateTaskProgress('liu_gongyi', t1.id, 100);
  await updateTaskStatus('liu_gongyi', t1.id, 'completed');

  // 生产到一半暂停（完成前4个生产任务）
  for (let i = 0; i < 4; i++) {
    await executeProductionTask('sun_xiangmu', project.id, STANDARD_PROD_TASKS[i]);
  }

  // 暂停项目
  await transitionProject('sun_xiangmu', project.id, 'pause', '客户要求暂停，等待新的设计确认');
  log('项目暂停', '生产暂停', '⏸️');

  // 恢复项目
  await transitionProject('sun_xiangmu', project.id, 'resume', '客户确认新方案，恢复生产');
  log('项目恢复', '生产恢复', '▶️');

  // 继续完成剩余生产任务
  for (let i = 4; i < STANDARD_PROD_TASKS.length; i++) {
    await executeProductionTask('sun_xiangmu', project.id, STANDARD_PROD_TASKS[i]);
  }

  await transitionProject('sun_xiangmu', project.id, 'complete', '项目完成');
  log('项目完成', '项目5暂停恢复流程测试通过！', '🎉');
}

async function testProject6() {
  // 项目6: 加拿大温哥华眼镜店 - 设计单（设计稿多次修改）
  logProject('项目6: 加拿大温哥华眼镜店', '设计单 - 设计稿多次修改');

  const project = await createProject('qian_yewu', {
    project_name: '加拿大温哥华眼镜店',
    project_type: 'design',
    customer_name: 'LensCrafters Vancouver',
    pi_no: 'PI-2026-006',
    order_amount: 60000,
    currency: 'CAD',
    salesman_name: '钱业务',
    priority: 5,
    expected_end_date: '2026-08-01',
    description: '温哥华LensCrafters门店展示柜设计'
  });

  await transitionProject('li_sheji', project.id, 'next', '设计主管接收');

  // 布局图一稿被驳回
  const t1 = await createTask('li_sheji', project.id, {
    task_name: '平面布局图（一稿）', task_type: 'layout', task_stage: 'design',
    assignee_name: '设计师A', priority: 8
  });
  await updateTaskStatus('sheji_a', t1.id, 'processing');
  await updateTaskProgress('sheji_a', t1.id, 100);
  await updateTaskStatus('sheji_a', t1.id, 'rejected', '客户要求修改布局');
  log('布局图一稿被驳回', '需要修改', '🔄');

  // 布局图二稿
  const t2 = await createTask('li_sheji', project.id, {
    task_name: '平面布局图（二稿）', task_type: 'layout', task_stage: 'design',
    assignee_name: '设计师A', priority: 9
  });
  await updateTaskStatus('sheji_a', t2.id, 'processing');
  await updateTaskProgress('sheji_a', t2.id, 100);
  await updateTaskStatus('sheji_a', t2.id, 'completed', '二稿通过');

  // 效果图一稿被驳回
  const t3 = await createTask('li_sheji', project.id, {
    task_name: '3D效果图（一稿）', task_type: 'effect', task_stage: 'design',
    assignee_name: '设计师B', priority: 8
  });
  await updateTaskStatus('sheji_b', t3.id, 'processing');
  await updateTaskProgress('sheji_b', t3.id, 100);
  await updateTaskStatus('sheji_b', t3.id, 'rejected', '客户要求调整配色');
  log('效果图一稿被驳回', '需要修改配色', '🔄');

  // 效果图二稿通过
  const t4 = await createTask('li_sheji', project.id, {
    task_name: '3D效果图（二稿）', task_type: 'effect', task_stage: 'design',
    assignee_name: '设计师B', priority: 9
  });
  await updateTaskStatus('sheji_b', t4.id, 'processing');
  await updateTaskProgress('sheji_b', t4.id, 100);
  await updateTaskStatus('sheji_b', t4.id, 'completed', '二稿通过');

  // 报价
  const t5 = await createTask('li_sheji', project.id, {
    task_name: '报价资料整理', task_type: 'quote', task_stage: 'design',
    assignee_name: '报价员A', priority: 8
  });
  await updateTaskStatus('baojia_a', t5.id, 'processing');
  await updateTaskProgress('baojia_a', t5.id, 100);
  await updateTaskStatus('baojia_a', t5.id, 'completed');

  await transitionProject('qian_yewu', project.id, 'complete', '设计完成');
  log('项目完成', '项目6多次修改流程测试通过！', '🎉');
}

async function testProject7() {
  // 项目7: 法国巴黎奢侈品店 - 设计转大货（快速推进到发货）
  logProject('项目7: 法国巴黎奢侈品店', '设计转大货 - 快速推进');

  const project = await createProject('zhang_yewu', {
    project_name: '法国巴黎奢侈品店',
    project_type: 'design_to_cargo',
    customer_name: 'Louis Vuitton Paris',
    pi_no: 'PI-2026-007',
    order_amount: 350000,
    currency: 'EUR',
    salesman_name: '张业务',
    priority: 10,
    expected_end_date: '2026-07-15',
    description: '巴黎LV旗舰店装修，最高优先级'
  });

  await transitionProject('li_sheji', project.id, 'next', '设计主管接收，最高优先级');

  // 快速完成设计阶段
  const designTasks = [
    { task_name: '布局图', task_type: 'layout', assignee_name: '设计师A', userKey: 'sheji_a' },
    { task_name: '效果图', task_type: 'effect', assignee_name: '设计师B', userKey: 'sheji_b' },
    { task_name: '报价资料', task_type: 'quote', assignee_name: '报价员A', userKey: 'baojia_a' },
  ];
  for (const dt of designTasks) {
    const t = await createTask('li_sheji', project.id, {
      ...dt, task_stage: 'design', priority: 10
    });
    await updateTaskStatus(dt.userKey, t.id, 'processing');
    await updateTaskProgress(dt.userKey, t.id, 100);
    await updateTaskStatus(dt.userKey, t.id, 'completed');
  }

  // 快速完成大货阶段
  const t = await createTask('sun_xiangmu', project.id, {
    task_name: '施工图绘制', task_type: 'construction', task_stage: 'cargo',
    assignee_name: '刘工艺', priority: 10
  });
  await updateTaskStatus('liu_gongyi', t.id, 'processing');
  await updateTaskProgress('liu_gongyi', t.id, 100);
  await updateTaskStatus('liu_gongyi', t.id, 'completed');

  // 快速完成生产
  for (const pt of STANDARD_PROD_TASKS) {
    await executeProductionTask('sun_xiangmu', project.id, pt);
  }

  await transitionProject('zhang_yewu', project.id, 'complete', '快速完成');
  log('项目完成', '项目7快速推进测试通过！', '🎉');
}

async function testProject8() {
  // 项目8: 韩国首尔服装店 - 大货单（质检不通过返工）
  logProject('项目8: 韩国首尔服装店', '大货单 - 质检不通过返工');

  const project = await createProject('zhao_yewu', {
    project_name: '韩国首尔服装店',
    project_type: 'cargo',
    customer_name: 'Samsung Fashion Seoul',
    pi_no: 'PI-2026-008',
    order_amount: 75000,
    currency: 'USD',
    salesman_name: '赵业务',
    priority: 6,
    expected_end_date: '2026-08-15',
    description: '首尔三星服饰旗舰店展示道具'
  });

  await transitionProject('sun_xiangmu', project.id, 'next', '项目主管接收');

  // 施工图
  const t1 = await createTask('sun_xiangmu', project.id, {
    task_name: '施工图绘制', task_type: 'construction', task_stage: 'cargo',
    assignee_name: '刘工艺', priority: 9
  });
  await updateTaskStatus('liu_gongyi', t1.id, 'processing');
  await updateTaskProgress('liu_gongyi', t1.id, 100);
  await updateTaskStatus('liu_gongyi', t1.id, 'completed');

  // 生产到质检（完成前6个生产任务）
  for (let i = 0; i < 6; i++) {
    await executeProductionTask('sun_xiangmu', project.id, STANDARD_PROD_TASKS[i]);
  }

  // 质检不通过，需要返工
  const pt_quality = await createProductionTask('sun_xiangmu', project.id, {
    task_name: '质检（第一次）', task_type: 'quality', assignee_name: '项目跟单A'
  });
  await updateProductionStatus('xiadan_a', pt_quality.id, 'processing');
  await updateProductionStatus('xiadan_a', pt_quality.id, 'paused', '质检不通过，需要返工油漆');
  log('质检不通过', '油漆需要返工', '❌');

  // 返工
  const pt_rework = await createProductionTask('sun_xiangmu', project.id, {
    task_name: '油漆返工', task_type: 'paint', assignee_name: '工艺师B'
  });
  await updateProductionStatus('gongyi_b', pt_rework.id, 'processing');
  await updateProductionProgress('gongyi_b', pt_rework.id, 100);
  await updateProductionStatus('gongyi_b', pt_rework.id, 'completed');
  log('返工完成', '油漆返工完成', '✅');

  // 重新质检
  const pt_quality2 = await createProductionTask('sun_xiangmu', project.id, {
    task_name: '质检（第二次）', task_type: 'quality', assignee_name: '项目跟单A'
  });
  await updateProductionStatus('xiadan_a', pt_quality2.id, 'processing');
  await updateProductionProgress('xiadan_a', pt_quality2.id, 100);
  await updateProductionStatus('xiadan_a', pt_quality2.id, 'completed');
  log('质检通过', '第二次质检通过', '✅');

  // 打包
  const pt_pack = await createProductionTask('sun_xiangmu', project.id, {
    task_name: '打包', task_type: 'pack', assignee_name: '项目跟单B'
  });
  await updateProductionStatus('xiadan_b', pt_pack.id, 'processing');
  await updateProductionProgress('xiadan_b', pt_pack.id, 100);
  await updateProductionStatus('xiadan_b', pt_pack.id, 'completed');

  await transitionProject('sun_xiangmu', project.id, 'complete', '项目完成');
  log('项目完成', '项目8质检返工流程测试通过！', '🎉');
}

async function testProject9() {
  // 项目9: 意大利米兰家具展厅 - 设计单（客户确认后不下大货）
  logProject('项目9: 意大利米兰家具展厅', '设计单 - 客户确认后不下大货');

  const project = await createProject('qian_yewu', {
    project_name: '意大利米兰家具展厅',
    project_type: 'design',
    customer_name: 'Minotti Milan',
    pi_no: 'PI-2026-009',
    order_amount: 180000,
    currency: 'EUR',
    salesman_name: '钱业务',
    priority: 8,
    expected_end_date: '2026-09-01',
    description: '米兰Minotti家具展厅设计'
  });

  await transitionProject('li_sheji', project.id, 'next', '设计主管接收');

  // 完成设计
  const designTasks = [
    { task_name: '布局图', task_type: 'layout', assignee_name: '设计师A', userKey: 'sheji_a' },
    { task_name: '效果图', task_type: 'effect', assignee_name: '设计师B', userKey: 'sheji_b' },
    { task_name: '报价资料', task_type: 'quote', assignee_name: '报价员A', userKey: 'baojia_a' },
  ];
  for (const dt of designTasks) {
    const t = await createTask('li_sheji', project.id, {
      ...dt, task_stage: 'design', priority: 8
    });
    await updateTaskStatus(dt.userKey, t.id, 'processing');
    await updateTaskProgress(dt.userKey, t.id, 100);
    await updateTaskStatus(dt.userKey, t.id, 'completed');
  }

  await transitionProject('qian_yewu', project.id, 'complete', '设计完成，客户暂不下大货单');
  log('设计完成', '客户确认设计方案但暂不下大货', '📋');
}

async function testProject10() {
  // 项目10: 澳大利亚墨尔本超市货架 - 大货单（正常生产流程）
  logProject('项目10: 澳大利亚墨尔本超市货架', '大货单 - 正常生产流程');

  const project = await createProject('zhao_yewu', {
    project_name: '澳大利亚墨尔本超市货架',
    project_type: 'cargo',
    customer_name: 'Woolworths Melbourne',
    pi_no: 'PI-2026-010',
    order_amount: 45000,
    currency: 'AUD',
    salesman_name: '赵业务',
    priority: 5,
    expected_end_date: '2026-07-20',
    description: '墨尔本Woolworths超市货架定制'
  });

  await transitionProject('sun_xiangmu', project.id, 'next', '项目主管接收');

  // 施工图
  const t1 = await createTask('sun_xiangmu', project.id, {
    task_name: '施工图绘制', task_type: 'construction', task_stage: 'cargo',
    assignee_name: '工艺师B', priority: 8
  });
  await updateTaskStatus('gongyi_b', t1.id, 'processing');
  await updateTaskProgress('gongyi_b', t1.id, 100);
  await updateTaskStatus('gongyi_b', t1.id, 'completed');

  // 正常生产流程（进行到一半，模拟当前状态）
  for (let i = 0; i < STANDARD_PROD_TASKS.length; i++) {
    const pt = await createProductionTask('sun_xiangmu', project.id, STANDARD_PROD_TASKS[i]);
    const executorKey = getProdUserKey(STANDARD_PROD_TASKS[i].assignee_name);
    if (i < 5) {
      // 前5个已完成
      await updateProductionStatus(executorKey, pt.id, 'processing');
      await updateProductionProgress(executorKey, pt.id, 100);
      await updateProductionStatus(executorKey, pt.id, 'completed');
    } else if (i === 5) {
      // 第6个进行中
      await updateProductionStatus(executorKey, pt.id, 'processing');
      await updateProductionProgress(executorKey, pt.id, 60);
      log('生产进行中', `${STANDARD_PROD_TASKS[i].task_name} 进度60%`, '🔄');
    }
    // 后2个待处理
  }

  log('项目进行中', '项目10正常生产中（进行到组装阶段）', '🔄');
}

// ==================== 主测试流程 ====================
async function runAllTests() {
  console.log('\n' + '='.repeat(70));
  console.log('  ERP系统 - 10个项目真实业务流程端到端测试');
  console.log('  测试时间: ' + new Date().toLocaleString());
  console.log('='.repeat(70) + '\n');

  const tests = [
    testProject1,  // 设计转大货 - 完整全流程
    testProject2,  // 大货单 - 完整大货流程
    testProject3,  // 设计单 - 完整设计流程
    testProject4,  // 设计转大货 - 客户中途取消
    testProject5,  // 大货单 - 生产暂停后恢复
    testProject6,  // 设计单 - 设计稿多次修改
    testProject7,  // 设计转大货 - 快速推进到发货
    testProject8,  // 大货单 - 质检不通过返工
    testProject9,  // 设计单 - 客户确认后不下大货
    testProject10, // 大货单 - 正常生产流程（进行中）
  ];

  let passed = 0;
  let failed = 0;
  const errors = [];

  for (let i = 0; i < tests.length; i++) {
    try {
      await tests[i]();
      passed++;
    } catch (error) {
      console.error(`\n  ❌ 项目${i + 1}测试失败: ${error.message}`);
      errors.push({ project: i + 1, error: error.message });
      failed++;
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log(`  测试结果: ${passed} 通过, ${failed} 失败, 共 ${tests.length} 个项目`);
  if (errors.length > 0) {
    console.log('\n  失败详情:');
    for (const e of errors) {
      console.log(`    项目${e.project}: ${e.error}`);
    }
  }
  console.log('='.repeat(70) + '\n');

  // 验证最终数据
  console.log('--- 最终数据验证 ---');
  try {
    const stats = await api('GET', '/projects/stats');
    if (stats.success) {
      console.log(`  项目统计: ${JSON.stringify(stats.data, null, 2)}`);
    }
  } catch (e) {
    console.log(`  项目统计获取失败: ${e.message}`);
  }

  try {
    const taskStats = await api('GET', '/tasks', { page: 1, page_size: 1 });
    if (taskStats.success) {
      console.log(`  任务总数: ${taskStats.data.count}`);
    }
  } catch (e) {
    console.log(`  任务统计获取失败: ${e.message}`);
  }

  try {
    const perfStats = await api('GET', '/performances', { page: 1, page_size: 1 });
    if (perfStats.success) {
      console.log(`  业绩总数: ${perfStats.data.count}`);
    }
  } catch (e) {
    console.log(`  业绩统计获取失败: ${e.message}`);
  }

  process.exit(failed > 0 ? 1 : 0);
}

runAllTests().catch(err => {
  console.error('测试执行失败:', err);
  process.exit(1);
});
