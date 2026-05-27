import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/Login.vue'),
      meta: { requiresAuth: false }
    },
    {
      path: '/',
      component: () => import('@/layout/DefaultLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          redirect: '/dashboard'
        },
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('@/views/Dashboard.vue')
        },
        {
          path: 'projects',
          name: 'Projects',
          component: () => import('@/views/ProjectList.vue')
        },
        {
          path: 'projects/:id',
          name: 'ProjectDetail',
          component: () => import('@/views/ProjectDetail.vue')
        },
        {
          path: 'customers',
          name: 'Customers',
          component: () => import('@/views/CustomerList.vue')
        },
        {
          path: 'purchase',
          name: 'Purchase',
          component: () => import('@/views/PurchaseList.vue')
        },
        {
          path: 'shipping',
          name: 'Shipping',
          component: () => import('@/views/ShippingList.vue')
        },
        {
          path: 'performance',
          name: 'Performance',
          component: () => import('@/views/PerformanceList.vue')
        },
        {
          path: 'performance/approval',
          name: 'PerformanceApproval',
          component: () => import('@/views/PerformanceApproval.vue')
        },
        {
          path: 'performance/analytics',
          name: 'PerformanceAnalytics',
          component: () => import('@/views/PerformanceAnalytics.vue')
        },
        {
          path: 'tasks',
          name: 'Tasks',
          component: () => import('@/views/TaskList.vue')
        }
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/login'
    }
  ]
})

// 路由守卫
router.beforeEach((to) => {
  const userStore = useUserStore()

  // 如果需要登录且用户未登录，则跳转到登录页
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    return '/login'
  } else if (to.path === '/login' && userStore.isLoggedIn) {
    // 如果已登录且访问登录页，则跳转到首页
    return '/dashboard'
  }
})

export default router
