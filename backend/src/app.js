const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// 加载环境变量
dotenv.config();

// 导入路由
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const departmentRoutes = require('./routes/department.routes');
const customerRoutes = require('./routes/customer.routes');
const customerFieldRoutes = require('./routes/customerField.routes');
const performanceRoutes = require('./routes/performance.routes');
const projectRoutes = require('./routes/project.routes');
const taskRoutes = require('./routes/task.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const purchaseRoutes = require('./routes/purchase.routes');
const shippingRoutes = require('./routes/shipping.routes');

// 导入数据库连接
const sequelize = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/customer-fields', customerFieldRoutes);
app.use('/api/performances', performanceRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/production-tasks', taskRoutes); // 生产任务路由别名
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/purchases', purchaseRoutes); // 采购单路由
app.use('/api/shippings', shippingRoutes); // 出货单路由

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: '服务器运行正常', timestamp: new Date() });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: '服务器内部错误',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 数据库连接并启动服务器
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');

    // 同步数据库模型（开发环境使用，生产环境建议使用迁移）
    await sequelize.sync({ alter: true });
    console.log('数据库模型同步完成');

    // 初始化流程模板数据
    await initializeFlowTemplates();

    app.listen(PORT, () => {
      console.log(`服务器运行在端口 ${PORT}`);
      console.log(`API地址: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('无法连接到数据库:', error);
    process.exit(1);
  }
}

/**
 * 初始化流程模板数据
 */
async function initializeFlowTemplates() {
  try {
    const { FlowTemplate } = require('./models');

    // 检查是否已存在模板
    const existingTemplates = await FlowTemplate.count();
    if (existingTemplates > 0) {
      console.log('流程模板已存在，跳过初始化');
      return;
    }

    // 设计单流程模板
    const designFlow = {
      name: '设计单流程',
      code: 'FLOW_DESIGN',
      type: 'design',
      description: '标准设计单项目流程',
      status: 1,
      steps: [
        { name: '立项', type: 'design', priority: 10 },
        { name: '布局图设计', type: 'layout', priority: 8 },
        { name: '成本核算', type: 'costing', priority: 7 },
        { name: '效果图设计', type: 'effect', priority: 8 },
        { name: '报价资料整理', type: 'quote', priority: 6 },
        { name: '报价确认', type: 'quote', priority: 7 },
        { name: 'PI发送', type: 'pi', priority: 9 },
        { name: '定金支付', type: 'deposit', priority: 10 },
        { name: '转大货', type: 'transfer', priority: 10 }
      ]
    };

    // 大货单流程模板
    const cargoFlow = {
      name: '大货单流程',
      code: 'FLOW_CARGO',
      type: 'cargo',
      description: '标准大货单项目流程',
      status: 1,
      steps: [
        { name: '立项', type: 'design', priority: 10 },
        { name: '施工图设计', type: 'construction', priority: 9 },
        { name: '客户确认', type: 'confirm', priority: 8 },
        { name: '下单生产', type: 'order', priority: 10 },
        { name: '生产制作', type: 'produce', priority: 7 },
        { name: '质检', type: 'quality', priority: 8 },
        { name: '打包', type: 'pack', priority: 6 },
        { name: '发货', type: 'ship', priority: 9 },
        { name: '交付', type: 'deliver', priority: 10 },
        { name: '售后服务(如需要)', type: 'after_sale', priority: 5 }
      ]
    };

    // 设计转大货流程模板
    const designToCargoFlow = {
      name: '设计转大货流程',
      code: 'FLOW_DESIGN_TO_CARGO',
      type: 'design_to_cargo',
      description: '从设计单转为大货单的完整流程',
      status: 1,
      steps: [
        { name: '设计阶段', type: 'design', priority: 10 },
        { name: '布局图设计', type: 'layout', priority: 8 },
        { name: '效果图设计', type: 'effect', priority: 8 },
        { name: '报价资料', type: 'quote', priority: 6 },
        { name: 'PI确认', type: 'pi', priority: 9 },
        { name: '定金支付', type: 'deposit', priority: 10 },
        { name: '施工图', type: 'construction', priority: 9 },
        { name: '生产制作', type: 'produce', priority: 7 },
        { name: '质检', type: 'quality', priority: 8 },
        { name: '打包发货', type: 'pack', priority: 6 },
        { name: '交付', type: 'deliver', priority: 10 }
      ]
    };

    // 创建模板
    await FlowTemplate.bulkCreate([designFlow, cargoFlow, designToCargoFlow]);
    console.log('流程模板初始化完成');
  } catch (error) {
    console.error('初始化流程模板失败:', error);
  }
}

startServer();
