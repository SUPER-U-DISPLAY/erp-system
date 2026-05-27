import request from '@/utils/request'

export interface Project {
  id: number
  project_no: string
  project_name: string
  project_type: string
  stage_status: string
  current_stage: string
  priority: string
  order_amount: number
  currency: string
  customer_id: number
  customer_name: string
  pi_no: string
  salesman_name: string
  expected_end_date: string
  description: string
  progress: number
  tasks: any[]
  production_tasks: any[]
  members: any[]
  created_at: string
  updated_at: string
}

export interface ProjectStats {
  total: number
  in_progress: number
  completed: number
  overdue: number
}

export interface ProjectListParams {
  page?: number
  page_size?: number
  project_type?: string
  stage_status?: string
  salesman_name?: string
  keyword?: string
}

export const projectApi = {
  list: (params?: ProjectListParams) => request.get<any, { success: boolean; data: { list: Project[]; count: number; total: number; page: number; page_size: number } }>('/projects', { params }),
  stats: () => request.get<any, { success: boolean; data: ProjectStats }>('/projects/stats'),
  detail: (id: number) => request.get<any, { success: boolean; data: Project }>(`/projects/${id}`),
  create: (data: Partial<Project>) => request.post<any, { success: boolean; data: Project }>('/projects', data),
  update: (id: number, data: Partial<Project>) => request.put<any, { success: boolean; data: Project }>(`/projects/${id}`, data),
  delete: (id: number) => request.delete<any, { success: boolean }>(`/projects/${id}`),
  transition: (id: number, data: { action: string }) => request.post<any, { success: boolean }>(`/projects/${id}/transition`, data)
}
