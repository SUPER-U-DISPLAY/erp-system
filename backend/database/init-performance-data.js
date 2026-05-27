/**
 * 初始化业绩数据
 * Initial Performance Data
 */
const { Performance, User } = require('../src/models');

const samplePerformances = [
  {
    order_type: 'design', order_no: 'PI2024001', order_name: 'ABC品牌视觉升级项目',
    customer_id: 1, customer_name: 'ABC品牌有限公司', customer_level: 'B', is_new_customer: 'old', customer_type: 'brand',
    amount: 5000, currency: 'USD', remark: '品牌VI设计项目，客户满意度高'
  },
  {
    order_type: 'design', order_no: 'PI2024002', order_name: 'XYZ产品包装设计',
    customer_id: 2, customer_name: 'XYZ科技有限公司', customer_level: 'C', is_new_customer: 'new_first', customer_type: 'terminal',
    amount: 3500, currency: 'USD', remark: '产品包装设计，已交付部分稿件'
  },
  {
    order_type: 'design', order_no: 'PI2024003', order_name: 'DEF集团官网设计',
    customer_id: 3, customer_name: 'DEF集团', customer_level: 'A', is_new_customer: 'old', customer_type: 'brand',
    amount: 8000, currency: 'USD', remark: '企业官网设计项目，包含UI和UX设计'
  },
  {
    order_type: 'cargo', order_no: 'SO2024001', order_name: 'ABC品牌大货生产订单',
    customer_id: 1, customer_name: 'ABC品牌有限公司', customer_level: 'B', is_new_customer: 'old', customer_type: 'brand',
    amount: 25000, currency: 'USD', remark: '品牌产品大货生产，转化订单'
  },
  {
    order_type: 'design', order_no: 'PI2024004', order_name: 'GHI品牌画册设计',
    customer_id: 4, customer_name: 'GHI文化传媒', customer_level: 'B', is_new_customer: 'new_return', customer_type: 'design_co',
    amount: 4200, currency: 'USD', remark: '企业宣传画册设计'
  },
  {
    order_type: 'design', order_no: 'PI2024005', order_name: 'JKL品牌年度服务',
    customer_id: 5, customer_name: 'JKL国际', customer_level: 'A', is_new_customer: 'old', customer_type: 'intermediary',
    amount: 15000, currency: 'USD', remark: '年度品牌服务合同，按月交付'
  },
  {
    order_type: 'design', order_no: 'PI2024006', order_name: 'MNO电商平台设计',
    customer_id: 6, customer_name: 'MNO电子商务', customer_level: 'A', is_new_customer: 'new_first', customer_type: 'terminal',
    amount: 12000, currency: 'USD', remark: '电商平台UI/UX设计'
  },
  {
    order_type: 'cargo', order_no: 'SO2024002', order_name: 'MNO电商大货订单',
    customer_id: 6, customer_name: 'MNO电子商务', customer_level: 'A', is_new_customer: 'old', customer_type: 'terminal',
    amount: 45000, currency: 'USD', remark: '电商产品大货生产'
  },
  {
    order_type: 'design', order_no: 'PI2024007', order_name: 'PQR品牌LOGO设计',
    customer_id: 7, customer_name: 'PQR创意工作室', customer_level: 'C', is_new_customer: 'new_first', customer_type: 'design_co',
    amount: 2800, currency: 'USD', remark: '品牌LOGO及VI基础设计'
  },
  {
    order_type: 'design', order_no: 'PI2024008', order_name: 'STU集团品牌重塑',
    customer_id: 8, customer_name: 'STU集团有限公司', customer_level: 'A', is_new_customer: 'old', customer_type: 'brand',
    amount: 20000, currency: 'USD', remark: '集团品牌全面升级项目'
  },
  {
    order_type: 'design', order_no: 'PI2025001', order_name: 'VWX品牌年度设计服务',
    customer_id: 9, customer_name: 'VWX进出口贸易', customer_level: 'B', is_new_customer: 'old', customer_type: 'intermediary',
    amount: 18000, currency: 'USD', remark: '2025年度设计服务合同'
  },
  {
    order_type: 'design', order_no: 'PI2025002', order_name: 'YZA品牌产品设计',
    customer_id: 10, customer_name: 'YZA创新科技', customer_level: 'B', is_new_customer: 'new_first', customer_type: 'terminal',
    amount: 6500, currency: 'USD', remark: '新产品线设计方案'
  },
  {
    order_type: 'design', order_no: 'PI2025003', order_name: 'BCD品牌包装升级',
    customer_id: 11, customer_name: 'BCD食品工业', customer_level: 'C', is_new_customer: 'new_return', customer_type: 'brand',
    amount: 5500, currency: 'USD', remark: '食品包装全面升级'
  },
  {
    order_type: 'cargo', order_no: 'SO2025001', order_name: 'BCD品牌大货订单',
    customer_id: 11, customer_name: 'BCD食品工业', customer_level: 'C', is_new_customer: 'old', customer_type: 'brand',
    amount: 38000, currency: 'USD', remark: '升级包装产品大货生产'
  },
  {
    order_type: 'design', order_no: 'PI2025004', order_name: 'EFG科技品牌设计',
    customer_id: 12, customer_name: 'EFG科技有限公司', customer_level: 'B', is_new_customer: 'new_first', customer_type: 'terminal',
    amount: 9000, currency: 'USD', remark: '科技公司品牌形象设计'
  },
  {
    order_type: 'design', order_no: 'PI2025005', order_name: 'GHI智能产品设计',
    customer_id: 4, customer_name: 'GHI文化传媒', customer_level: 'B', is_new_customer: 'old', customer_type: 'design_co',
    amount: 7500, currency: 'USD', remark: '智能产品外观及包装设计'
  },
  {
    order_type: 'design', order_no: 'PI2025006', order_name: 'JKL电商视觉设计',
    customer_id: 5, customer_name: 'JKL国际', customer_level: 'A', is_new_customer: 'old', customer_type: 'intermediary',
    amount: 11000, currency: 'USD', remark: '电商平台整体视觉升级'
  },
  {
    order_type: 'design', order_no: 'PI2025007', order_name: 'MNO品牌活动物料',
    customer_id: 6, customer_name: 'MNO电子商务', customer_level: 'A', is_new_customer: 'old', customer_type: 'terminal',
    amount: 4000, currency: 'USD', remark: '品牌推广活动物料设计'
  },
  {
    order_type: 'cargo', order_no: 'SO2025002', order_name: 'PQR品牌大货订单',
    customer_id: 7, customer_name: 'PQR创意工作室', customer_level: 'C', is_new_customer: 'old', customer_type: 'design_co',
    amount: 22000, currency: 'USD', remark: '品牌产品大货生产'
  },
  {
    order_type: 'design', order_no: 'PI2025008', order_name: 'STU集团品牌物料制作',
    customer_id: 8, customer_name: 'STU集团有限公司', customer_level: 'A', is_new_customer: 'old', customer_type: 'brand',
    amount: 8500, currency: 'USD', remark: '集团品牌物料设计及制作'
  },
];

async function initPerformanceData() {
  const count = await Performance.count();
  if (count > 0) {
    console.log(`[INFO] Performance 表已有 ${count} 条数据，跳过`);
    return;
  }

  // 获取用户列表用于设置 created_by
  const users = await User.findAll({ attributes: ['id'] });
  if (users.length === 0) {
    console.log('[WARN] 没有用户数据，跳过业绩初始化');
    return;
  }

  const records = samplePerformances.map((item, index) => ({
    ...item,
    created_by: users[index % users.length].id,
  }));

  await Performance.bulkCreate(records);
  console.log(`成功创建 ${records.length} 条业绩记录`);

  // 统计
  const stats = await Performance.findAll({
    attributes: [
      'order_type',
      [Performance.sequelize.fn('COUNT', Performance.sequelize.col('id')), 'count'],
      [Performance.sequelize.fn('SUM', Performance.sequelize.col('amount')), 'total_amount']
    ],
    group: ['order_type'],
    raw: true
  });

  console.log('\n=== 业绩数据统计 ===');
  stats.forEach(item => {
    const typeLabel = item.order_type === 'design' ? '设计单' : '大货单';
    console.log(`${typeLabel}: ${item.count} 单, 总额: $${parseFloat(item.total_amount || 0).toLocaleString()}`);
  });
}

module.exports = { initPerformanceData, samplePerformances };
