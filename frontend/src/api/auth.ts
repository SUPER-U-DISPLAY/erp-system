import request from '@/utils/request'

export interface LoginForm {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: UserInfo
}

export interface UserInfo {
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

export const authApi = {
  login: (data: LoginForm) => request.post<any, { success: boolean; data: LoginResponse }>('/auth/login', data),
  logout: () => request.post('/auth/logout'),
  profile: () => request.get<any, { success: boolean; data: UserInfo }>('/auth/me')
}
