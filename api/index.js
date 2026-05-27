// Vercel Serverless Function - 将 Express 应用导出
const { sequelize } = require('../backend/src/config/database');
const { app, initializeFlowTemplates } = require('../backend/src/app');

let dbReady = false;

async function ensureDb() {
  if (dbReady) return;
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    await initializeFlowTemplates();
    dbReady = true;
    console.log('Vercel: 数据库初始化完成');
  } catch (error) {
    console.error('Vercel: 数据库初始化失败:', error);
    throw error;
  }
}

module.exports = async (req, res) => {
  await ensureDb();
  return app(req, res);
};
