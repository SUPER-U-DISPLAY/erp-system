<template>
  <el-container class="layout-container">
    <el-aside width="200px">
      <div class="logo">ERP系统</div>
      <el-menu
        :default-active="activeMenu"
        router
        background-color="#001529"
        text-color="#fff"
        active-text-color="#409eff"
      >
        <el-menu-item index="/dashboard">
          <el-icon><Odometer /></el-icon>
          <span>工作台</span>
        </el-menu-item>
        <el-menu-item index="/projects">
          <el-icon><FolderOpened /></el-icon>
          <span>项目管理</span>
        </el-menu-item>
        <el-menu-item index="/tasks">
          <el-icon><List /></el-icon>
          <span>任务管理</span>
        </el-menu-item>
        <el-menu-item index="/customers">
          <el-icon><User /></el-icon>
          <span>客户管理</span>
        </el-menu-item>
        <el-sub-menu index="/performance">
          <template #title>
            <el-icon><TrendCharts /></el-icon>
            <span>业绩管理</span>
          </template>
          <el-menu-item index="/performance">业绩列表</el-menu-item>
          <el-menu-item index="/performance/approval">业绩审批</el-menu-item>
          <el-menu-item index="/performance/analytics">数据分析</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/purchase">
          <el-icon><ShoppingCart /></el-icon>
          <span>采购管理</span>
        </el-menu-item>
        <el-menu-item index="/shipping">
          <el-icon><Van /></el-icon>
          <span>出货管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header>
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item v-if="breadcrumbParent" :to="{ path: breadcrumbParent.path }">
              {{ breadcrumbParent.label }}
            </el-breadcrumb-item>
            <el-breadcrumb-item>{{ pageTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              <el-avatar :size="32">{{ userStore.userInfo?.name?.charAt(0) }}</el-avatar>
              <span class="user-name">{{ userStore.userInfo?.name }}</span>
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessageBox } from 'element-plus'
import { ArrowDown } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 当前激活的菜单项（项目详情页也高亮项目管理）
const activeMenu = computed(() => {
  if (route.path.startsWith('/projects')) {
    return '/projects'
  }
  return route.path
})

// 页面标题
const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    '/dashboard': '工作台',
    '/projects': '项目管理',
    '/customers': '客户管理',
    '/performance': '业绩管理',
    '/performance/approval': '业绩审批',
    '/performance/analytics': '数据分析',
    '/tasks': '任务管理',
    '/purchase': '采购管理',
    '/shipping': '出货管理'
  }
  // 项目详情页
  if (route.path.match(/^\/projects\/\d+$/)) {
    return '项目详情'
  }
  return titles[route.path] || 'ERP系统'
})

// 面包屑父级
const breadcrumbParent = computed(() => {
  if (route.path.match(/^\/projects\/\d+$/)) {
    return { path: '/projects', label: '项目管理' }
  }
  return null
})

const handleCommand = (command: string) => {
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      type: 'warning'
    }).then(() => {
      userStore.logout()
      router.push('/login')
    })
  } else if (command === 'profile') {
    router.push('/profile')
  }
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

.el-aside {
  background: #001529;
  color: #fff;
}

.logo {
  height: 60px;
  line-height: 60px;
  text-align: center;
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  border-bottom: 1px solid #002140;
}

.el-header {
  background: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e6e6e6;
  padding: 0 20px;
}

.header-left {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: #f5f5f5;
}

.user-name {
  font-size: 14px;
  color: #333;
}

.el-main {
  background: #f5f5f5;
  padding: 20px;
}

:deep(.el-menu) {
  border-right: none;
}

:deep(.el-menu-item) {
  height: 50px;
  line-height: 50px;
}

:deep(.el-menu-item.is-active) {
  background-color: #000c17 !important;
}

:deep(.el-breadcrumb) {
  font-size: 14px;
}
</style>
