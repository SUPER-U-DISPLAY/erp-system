/**
 * CRM 系统初始数据
 * CRM Initial Data Seeder
 */
const { Customer, CustomerField } = require('../src/models');

/**
 * 初始自定义字段配置
 */
const initialCustomerFields = [
  {
    field_name: '年销售额',
    field_code: 'annual_sales',
    field_type: 'number',
    is_required: false,
    is_default: false,
    sort_order: 1,
    status: 1
  },
  {
    field_name: '客户性质',
    field_code: 'customer_nature',
    field_type: 'select',
    field_options: ['国有企业', '民营企业', '外资企业', '合资企业', '政府机构', '事业单位'],
    is_required: false,
    is_default: false,
    sort_order: 2,
    status: 1
  },
  {
    field_name: '企业规模',
    field_code: 'company_size',
    field_type: 'select',
    field_options: ['微型(1-20人)', '小型(20-100人)', '中型(100-500人)', '大型(500-1000人)', '超大型(1000人以上)'],
    is_required: false,
    is_default: false,
    sort_order: 3,
    status: 1
  },
  {
    field_name: '信用等级',
    field_code: 'credit_level',
    field_type: 'select',
    field_options: ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC', 'CC', 'C'],
    is_required: false,
    is_default: false,
    sort_order: 4,
    status: 1
  },
  {
    field_name: '合作意向',
    field_code: 'cooperation_intent',
    field_type: 'select',
    field_options: ['高', '中', '低'],
    is_required: false,
    is_default: false,
    sort_order: 5,
    status: 1
  },
  {
    field_name: '备注信息',
    field_code: 'extra_remark',
    field_type: 'textarea',
    is_required: false,
    is_default: false,
    sort_order: 6,
    status: 1
  }
];

/**
 * 初始客户数据
 */
const initialCustomers = [
  {
    name: '阿里巴巴（中国）有限公司',
    code: 'C202601001',
    type: 'company',
    level: 'A',
    source: '网络推广',
    industry: '互联网',
    country: '中国',
    city: '杭州',
    contact_name: '张明',
    contact_phone: '13800138001',
    contact_email: 'zhangming@alibaba.com',
    address: '浙江省杭州市余杭区阿里巴巴西溪园区',
    website: 'https://www.alibaba.com',
    business_scope: '电子商务、云计算、数字媒体',
    salesman_id: 1,
    status: 3,
    remark: '重要客户，年合作额超过500万'
  },
  {
    name: '腾讯科技（深圳）有限公司',
    code: 'C202601002',
    type: 'company',
    level: 'A',
    source: '行业展会',
    industry: '互联网',
    country: '中国',
    city: '深圳',
    contact_name: '李华',
    contact_phone: '13800138002',
    contact_email: 'lihua@tencent.com',
    address: '广东省深圳市南山区科技中一路腾讯大厦',
    website: 'https://www.tencent.com',
    business_scope: '社交网络、游戏、云计算',
    salesman_id: 1,
    status: 3,
    remark: '战略合作伙伴'
  },
  {
    name: '华为技术有限公司',
    code: 'C202601003',
    type: 'company',
    level: 'A',
    source: '客户推荐',
    industry: '通信设备',
    country: '中国',
    city: '深圳',
    contact_name: '王芳',
    contact_phone: '13800138003',
    contact_email: 'wangfang@huawei.com',
    address: '广东省深圳市龙岗区华为技术有限公司',
    website: 'https://www.huawei.com',
    business_scope: '通信设备、智能手机、企业网络',
    salesman_id: 2,
    status: 3,
    remark: '全球领先的ICT基础设施和智能终端提供商'
  },
  {
    name: '京东集团',
    code: 'C202601004',
    type: 'company',
    level: 'B',
    source: '网络推广',
    industry: '电子商务',
    country: '中国',
    city: '北京',
    contact_name: '刘强',
    contact_phone: '13800138004',
    contact_email: 'liuqiang@jd.com',
    address: '北京市亦庄经济开发区科创十一街18号院',
    website: 'https://www.jd.com',
    business_scope: '电商、物流、科技',
    salesman_id: 1,
    status: 2,
    remark: '正在洽谈物流系统合作'
  },
  {
    name: '美团',
    code: 'C202601005',
    type: 'company',
    level: 'B',
    source: '行业展会',
    industry: '本地生活服务',
    country: '中国',
    city: '北京',
    contact_name: '陈静',
    contact_phone: '13800138005',
    contact_email: 'chenjing@meituan.com',
    address: '北京市朝阳区望京东路6号望京国际研发园',
    website: 'https://www.meituan.com',
    business_scope: '外卖、酒旅、到店',
    salesman_id: 2,
    status: 2,
    remark: '潜在餐饮行业解决方案客户'
  },
  {
    name: '字节跳动',
    code: 'C202601006',
    type: 'company',
    level: 'A',
    source: '客户推荐',
    industry: '互联网',
    country: '中国',
    city: '北京',
    contact_name: '赵磊',
    contact_phone: '13800138006',
    contact_email: 'zhaolei@bytedance.com',
    address: '北京市海淀区科技中心',
    website: 'https://www.bytedance.com',
    business_scope: '内容平台、短视频、在线教育',
    salesman_id: 1,
    status: 3,
    remark: '今日头条、抖音母公司'
  },
  {
    name: '小米科技有限责任公司',
    code: 'C202601007',
    type: 'company',
    level: 'B',
    source: '网络推广',
    industry: '智能硬件',
    country: '中国',
    city: '北京',
    contact_name: '孙伟',
    contact_phone: '13800138007',
    contact_email: 'sunwei@xiaomi.com',
    address: '北京市海淀区小米科技园',
    website: 'https://www.mi.com',
    business_scope: '智能手机、智能硬件、IoT平台',
    salesman_id: 3,
    status: 2,
    remark: 'IoT物联网解决方案合作中'
  },
  {
    name: '百度在线网络技术有限公司',
    code: 'C202601008',
    type: 'company',
    level: 'B',
    source: '行业展会',
    industry: '互联网',
    country: '中国',
    city: '北京',
    contact_name: '周敏',
    contact_phone: '13800138008',
    contact_email: 'zhoumin@baidu.com',
    address: '北京市海淀区上地十街10号百度大厦',
    website: 'https://www.baidu.com',
    business_scope: '搜索引擎、人工智能、自动驾驶',
    salesman_id: 2,
    status: 1,
    remark: 'AI解决方案潜在客户'
  },
  {
    name: '网易（杭州）网络有限公司',
    code: 'C202601009',
    type: 'company',
    level: 'C',
    source: '客户推荐',
    industry: '互联网',
    country: '中国',
    city: '杭州',
    contact_name: '吴婷',
    contact_phone: '13800138009',
    contact_email: 'wuting@163.com',
    address: '浙江省杭州市滨江区网商路599号网易大厦',
    website: 'https://www.163.com',
    business_scope: '游戏、邮箱、在线教育',
    salesman_id: 3,
    status: 1,
    remark: '游戏业务部门有需求'
  },
  {
    name: '拼多多',
    code: 'C202601010',
    type: 'company',
    level: 'C',
    source: '网络推广',
    industry: '电子商务',
    country: '中国',
    city: '上海',
    contact_name: '郑涛',
    contact_phone: '13800138010',
    contact_email: 'zhengtao@pinduoduo.com',
    address: '上海市长宁区娄山关路533号金虹桥国际中心',
    website: 'https://www.pinduoduo.com',
    business_scope: '社交电商',
    salesman_id: 1,
    status: 1,
    remark: '拼团模式电商平台'
  },
  {
    name: '滴滴出行科技有限公司',
    code: 'C202601011',
    type: 'company',
    level: 'B',
    source: '行业展会',
    industry: '出行服务',
    country: '中国',
    city: '北京',
    contact_name: '黄丽',
    contact_phone: '13800138011',
    contact_email: 'huangli@didiglobal.com',
    address: '北京市海淀区西北旺东路10号院',
    website: 'https://www.didiglobal.com',
    business_scope: '网约车、共享单车、汽车服务',
    salesman_id: 2,
    status: 2,
    remark: '大数据分析合作中'
  },
  {
    name: '王五（个人客户）',
    code: 'C202601012',
    type: 'individual',
    level: 'D',
    source: '电话营销',
    industry: '其他',
    country: '中国',
    city: '上海',
    contact_name: '王五',
    contact_phone: '13900139001',
    contact_email: 'wangwu@example.com',
    address: '上海市浦东新区世纪大道',
    salesman_id: 3,
    status: 1,
    remark: '个人潜在客户'
  },
  {
    name: '上海汽车集团股份有限公司',
    code: 'C202601013',
    type: 'company',
    level: 'A',
    source: '客户推荐',
    industry: '汽车制造',
    country: '中国',
    city: '上海',
    contact_name: '许刚',
    contact_phone: '13800138013',
    contact_email: 'xugang@saicmotor.com',
    address: '上海市静安区威海路489号',
    website: 'https://www.saicmotor.com',
    business_scope: '汽车制造、新能源汽车、汽车金融',
    salesman_id: 1,
    status: 3,
    remark: '汽车智能化解决方案战略合作'
  },
  {
    name: '中国移动通信集团有限公司',
    code: 'C202601014',
    type: 'company',
    level: 'A',
    source: '政府渠道',
    industry: '通信运营商',
    country: '中国',
    city: '北京',
    contact_name: '马超',
    contact_phone: '13800138014',
    contact_email: 'machao@chinamobile.com',
    address: '北京市西城区金融街29号',
    website: 'https://www.chinamobile.com',
    business_scope: '移动通信、物联网、云计算',
    salesman_id: 1,
    status: 3,
    remark: '5G物联网项目合作'
  },
  {
    name: '比亚迪股份有限公司',
    code: 'C202601015',
    type: 'company',
    level: 'B',
    source: '行业展会',
    industry: '新能源汽车',
    country: '中国',
    city: '深圳',
    contact_name: '林峰',
    contact_phone: '13800138015',
    contact_email: 'linfeng@byd.com',
    address: '广东省深圳市坪山区比亚迪路3009号',
    website: 'https://www.byd.com',
    business_scope: '新能源汽车、动力电池、轨道交通',
    salesman_id: 2,
    status: 2,
    remark: '智能制造解决方案客户'
  },
  {
    name: '张伟（个人客户）',
    code: 'C202601016',
    type: 'individual',
    level: 'C',
    source: '朋友介绍',
    industry: '其他',
    country: '中国',
    city: '广州',
    contact_name: '张伟',
    contact_phone: '13900139002',
    contact_email: 'zhangwei@example.com',
    salesman_id: 3,
    status: 0,
    remark: '流失客户，需求不符合'
  },
  {
    name: '万科企业股份有限公司',
    code: 'C202601017',
    type: 'company',
    level: 'B',
    source: '客户推荐',
    industry: '房地产',
    country: '中国',
    city: '深圳',
    contact_name: '钱云',
    contact_phone: '13800138017',
    contact_email: 'qianyun@vanke.com',
    address: '广东省深圳市盐田区大梅沙环梅路33号万科中心',
    website: 'https://www.vanke.com',
    business_scope: '房地产开发、物业管理、长租公寓',
    salesman_id: 1,
    status: 2,
    remark: '智慧社区解决方案合作中'
  },
  {
    name: '中国平安保险（集团）股份有限公司',
    code: 'C202601018',
    type: 'company',
    level: 'A',
    source: '行业展会',
    industry: '金融保险',
    country: '中国',
    city: '深圳',
    contact_name: '钟华',
    contact_phone: '13800138018',
    contact_email: 'zhonghua@pingan.com',
    address: '广东省深圳市福田区益田路5033号平安金融中心',
    website: 'https://www.pingan.com',
    business_scope: '保险、银行、投资',
    salesman_id: 1,
    status: 3,
    remark: '金融科技战略合作伙伴'
  },
  {
    name: '李娜（个人客户）',
    code: 'C202601019',
    type: 'individual',
    level: 'D',
    source: '网络推广',
    industry: '其他',
    country: '中国',
    city: '成都',
    contact_name: '李娜',
    contact_phone: '13900139003',
    contact_email: 'lina@example.com',
    salesman_id: 3,
    status: 1,
    remark: '小规模个人采购'
  },
  {
    name: '海尔智家股份有限公司',
    code: 'C202601020',
    type: 'company',
    level: 'B',
    source: '行业展会',
    industry: '家电制造',
    country: '中国',
    city: '青岛',
    contact_name: '曹明',
    contact_phone: '13800138020',
    contact_email: 'caoming@haier.com',
    address: '山东省青岛市崂山区海尔路1号海尔工业园',
    website: 'https://www.haier.com',
    business_scope: '家电制造、智能家居、物联网',
    salesman_id: 2,
    status: 2,
    remark: '智慧家居生态合作'
  }
];

/**
 * 执行数据初始化
 */
async function seedCRMData() {
  try {
    console.log('开始初始化CRM数据...');

    // 检查是否已有数据
    const existingFields = await CustomerField.count();
    const existingCustomers = await Customer.count();

    // 初始化自定义字段
    if (existingFields === 0) {
      console.log('初始化自定义字段...');
      for (const field of initialCustomerFields) {
        await CustomerField.create(field);
      }
      console.log(`成功创建 ${initialCustomerFields.length} 个自定义字段`);
    } else {
      console.log('自定义字段已存在，跳过初始化');
    }

    // 初始化客户数据
    if (existingCustomers === 0) {
      console.log('初始化客户数据...');
      for (const customer of initialCustomers) {
        await Customer.create(customer);
      }
      console.log(`成功创建 ${initialCustomers.length} 个客户`);
    } else {
      console.log('客户数据已存在，跳过初始化');
    }

    console.log('CRM数据初始化完成！');
  } catch (error) {
    console.error('CRM数据初始化失败:', error);
    throw error;
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  const { sequelize } = require('../src/models');

  sequelize.sync({ alter: true }).then(async () => {
    console.log('数据库同步完成');
    await seedCRMData();
    process.exit(0);
  }).catch(error => {
    console.error('数据库同步失败:', error);
    process.exit(1);
  });
}

module.exports = { seedCRMData, initialCustomerFields, initialCustomers };
