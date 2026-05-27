/**
 * 创建10个测试项目
 * 测试不同的项目类型和情况
 */
const sequelize = require('../src/config/database');
const { Project, ProjectTask, ProjectParticipant, ProductionTask } = require('../src/models');

async function initTestProjects() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');

    // 测试项目数据
    const testProjects = [
      {
        project_name: '美国纽约手机旗舰店',
        project_type: 'design_to_cargo',
        customer_name: 'Apple Premium Reseller NYC',
        pi_no: 'PI-2024-0001',
        order_amount: 150000,
        currency: 'USD',
        current_stage: 'design_layout',
        stage_status: 'processing',
        start_date: '2024-01-15',
        expected_end_date: '2024-04-15',
        salesman_name: '张业务',
        priority: 8
      },
      {
        project_name: '澳洲悉尼咖啡连锁店',
        project_type: 'cargo',
        customer_name: 'Starbucks Australia',
        pi_no: 'PI-2024-0002',
        order_amount: 85000,
        currency: 'USD',
        current_stage: 'production',
        stage_status: 'processing',
        start_date: '2024-02-01',
        expected_end_date: '2024-05-01',
        salesman_name: '李业务',
        priority: 7
      },
      {
        project_name: '英国伦敦珠宝展示店',
        project_type: 'design',
        customer_name: 'Tiffany & Co UK',
        pi_no: 'PI-2024-0003',
        order_amount: 200000,
        currency: 'GBP',
        current_stage: 'design_effect',
        stage_status: 'processing',
        start_date: '2024-02-10',
        expected_end_date: '2024-06-10',
        salesman_name: '王业务',
        priority: 9
      },
      {
        project_name: '日本东京美妆店铺',
        project_type: 'design_to_cargo',
        customer_name: 'Shiseido Tokyo',
        pi_no: 'PI-2024-0004',
        order_amount: 120000,
        currency: 'USD',
        current_stage: 'quote',
        stage_status: 'processing',
        start_date: '2024-01-20',
        expected_end_date: '2024-05-20',
        salesman_name: '张业务',
        priority: 6
      },
      {
        project_name: '德国慕尼黑运动品牌店',
        project_type: 'cargo',
        customer_name: 'Adidas Germany',
        pi_no: 'PI-2024-0005',
        order_amount: 95000,
        currency: 'EUR',
        current_stage: 'construction_drawing',
        stage_status: 'processing',
        start_date: '2024-02-15',
        expected_end_date: '2024-06-15',
        salesman_name: '赵业务',
        priority: 7
      },
      {
        project_name: '加拿大温哥华眼镜店',
        project_type: 'design',
        customer_name: 'LensCrafters Vancouver',
        pi_no: 'PI-2024-0006',
        order_amount: 60000,
        currency: 'CAD',
        current_stage: 'design_effect',
        stage_status: 'processing',
        start_date: '2024-03-01',
        expected_end_date: '2024-07-01',
        salesman_name: '钱业务',
        priority: 5
      },
      {
        project_name: '法国巴黎奢侈品店',
        project_type: 'design_to_cargo',
        customer_name: 'Louis Vuitton Paris',
        pi_no: 'PI-2024-0007',
        order_amount: 350000,
        currency: 'EUR',
        current_stage: 'shipping',
        stage_status: 'processing',
        start_date: '2023-11-01',
        expected_end_date: '2024-03-01',
        salesman_name: '孙业务',
        priority: 10,
        actual_end_date: '2024-03-15'
      },
      {
        project_name: '韩国首尔服装店',
        project_type: 'cargo',
        customer_name: 'Samsung Fashion Seoul',
        pi_no: 'PI-2024-0008',
        order_amount: 75000,
        currency: 'USD',
        current_stage: 'production',
        stage_status: 'paused',
        start_date: '2024-01-05',
        expected_end_date: '2024-04-05',
        salesman_name: '周业务',
        priority: 6,
        description: '客户要求暂停生产，等待新的设计确认'
      },
      {
        project_name: '意大利米兰家具展厅',
        project_type: 'design',
        customer_name: 'Minotti Milan',
        pi_no: 'PI-2024-0009',
        order_amount: 180000,
        currency: 'EUR',
        current_stage: 'customer_confirm',
        stage_status: 'pending',
        start_date: '2024-02-20',
        expected_end_date: '2024-08-20',
        salesman_name: '吴业务',
        priority: 8
      },
      {
        project_name: '澳大利亚墨尔本超市货架',
        project_type: 'cargo',
        customer_name: 'Woolworths Melbourne',
        pi_no: 'PI-2024-0010',
        order_amount: 45000,
        currency: 'AUD',
        current_stage: 'quality_check',
        stage_status: 'processing',
        start_date: '2024-01-25',
        expected_end_date: '2024-04-25',
        salesman_name: '郑业务',
        priority: 5
      }
    ];

    // 创建项目
    for (let i = 0; i < testProjects.length; i++) {
      const projectData = testProjects[i];
      
      // 生成项目编号
      const date = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      projectData.project_no = `PROJ-${year}${month}${day}-${String(i + 1).padStart(3, '0')}`;
      projectData.status = projectData.stage_status === 'paused' ? 3 : 1;
      projectData.created_by = 1;

      const project = await Project.create(projectData);
      console.log(`✓ 创建项目: ${project.project_name} (${project.project_no})`);

      // 根据项目类型创建相应任务
      const tasks = [];

      if (projectData.project_type === 'design' || projectData.project_type === 'design_to_cargo') {
        tasks.push(
          { task_name: '平面布局图设计', task_type: 'layout', task_stage: 'design', priority: 7, status: 'pending', assignee_name: '设计师A' },
          { task_name: '3D效果图制作', task_type: 'effect', task_stage: 'design', priority: 6, status: 'pending', assignee_name: '设计师B' },
          { task_name: '报价资料整理', task_type: 'quote', task_stage: 'design', priority: 9, status: 'pending', assignee_name: '报价员A' }
        );
      }

      if (projectData.project_type === 'cargo' || projectData.project_type === 'design_to_cargo') {
        tasks.push(
          { task_name: '施工图绘制', task_type: 'construction', task_stage: 'cargo', priority: 8, status: 'pending', assignee_name: '工艺师A' },
          { task_name: '客户图纸确认', task_type: 'customer_confirm', task_stage: 'cargo', priority: 7, status: 'pending', assignee_name: '张业务' }
        );
      }

      // 创建任务
      for (const task of tasks) {
        task.project_id = project.id;
        task.created_by = 1;
        task.progress = 0;
        await ProjectTask.create(task);
        console.log(`  └─ 创建任务: ${task.task_name}`);
      }

      // 为大货单创建生产任务
      if (projectData.project_type === 'cargo' || projectData.project_type === 'design_to_cargo') {
        const productionTasks = [
          { task_name: '工艺会', task_type: 'craft', assignee_name: '项目跟单A', expected_end: '2024-04-10' },
          { task_name: '备料', task_type: 'material', assignee_name: '采购员A', expected_end: '2024-04-15' },
          { task_name: '开料', task_type: 'cutting', assignee_name: '木工A', expected_end: '2024-04-20' },
          { task_name: '木工制作', task_type: 'wood', assignee_name: '木工A', expected_end: '2024-04-25' },
          { task_name: '表面处理', task_type: 'paint', assignee_name: '油漆工A', expected_end: '2024-04-28' },
          { task_name: '组装', task_type: 'assemble', assignee_name: '组装工A', expected_end: '2024-04-30' },
          { task_name: '质检', task_type: 'quality', assignee_name: '质检员A', expected_end: '2024-05-02' },
          { task_name: '打包', task_type: 'pack', assignee_name: '打包工A', expected_end: '2024-05-03' }
        ];

        for (const prodTask of productionTasks) {
          prodTask.project_id = project.id;
          prodTask.created_by = 1;
          prodTask.status = 'pending';
          prodTask.progress = 0;

          // 根据当前阶段设置部分任务已完成
          if (projectData.current_stage === 'production') {
            const productionOrder = ['craft', 'material', 'cutting', 'wood', 'paint', 'assemble', 'quality', 'pack'];
            const currentIndex = productionOrder.indexOf(prodTask.task_type);
            if (currentIndex < 5) {
              prodTask.status = 'completed';
              prodTask.progress = 100;
            } else if (currentIndex === 5) {
              prodTask.status = 'processing';
              prodTask.progress = 60;
            }
          } else if (projectData.current_stage === 'quality_check') {
            prodTask.status = 'completed';
            prodTask.progress = 100;
          } else if (projectData.current_stage === 'shipping') {
            prodTask.status = 'completed';
            prodTask.progress = 100;
          }

          await ProductionTask.create(prodTask);
          console.log(`  └─ 创建生产任务: ${prodTask.task_name} [${prodTask.status}]`);
        }
      }

      // 添加项目参与人
      await ProjectParticipant.create({
        project_id: project.id,
        user_id: 1,
        user_name: 'admin',
        role: '管理员'
      });
      await ProjectParticipant.create({
        project_id: project.id,
        user_id: 2,
        user_name: projectData.salesman_name,
        role: '业务员'
      });
    }

    console.log('\n========================================');
    console.log('测试项目创建完成！共创建10个项目');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('创建测试项目失败:', error);
    process.exit(1);
  }
}

initTestProjects();
