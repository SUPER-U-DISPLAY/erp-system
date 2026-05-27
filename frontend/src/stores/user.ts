import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import request from '@/utils/request'

interface User {
  id: number
  name: string
  email: string
  phone: string
  position: string
  department_id: number
  department_name: string
  role: string
  avatar: string
  status: number
}

export const useUserStore = defineStore('user', () => {
  // State
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref<User | null>(null)

  // Getters
  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => userInfo.value?.role === 'admin')
  const isManager = computed(() => ['admin', 'manager'].includes(userInfo.value?.role || ''))

  // Actions
  const setToken = (newToken: string) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUserInfo = (info: User) => {
    userInfo.value = info
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  const login = async (email: string, password: string) => {
    const res: any = await request.post('/auth/login', { email, password })
    if (res.success) {
      setToken(res.data.token)
      setUserInfo(res.data.user)
    }
    return res
  }

  const getUserInfo = async () => {
    const res: any = await request.get('/auth/me')
    if (res.success) {
      setUserInfo(res.data)
    }
    return res
  }

  const logout = () => {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  // 初始化时从localStorage读取用户信息
  const initUserInfo = () => {
    const storedUserInfo = localStorage.getItem('userInfo')
    if (storedUserInfo) {
      userInfo.value = JSON.parse(storedUserInfo)
    }
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    isAdmin,
    isManager,
    setToken,
    setUserInfo,
    login,
    getUserInfo,
    logout,
    initUserInfo
  }
})
