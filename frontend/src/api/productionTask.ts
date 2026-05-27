import request from '@/utils/request'

export interface ProductionTask {
  id: number
  project_id: number
  task_name: string
  task_type: string
  status: string
  priority: string
  progress: number
  assignee_id: number
  assignee_name: string
  planned_start_date: string
  planned_end_date: string
  actual_start_date: string
  actual_end_date: string
  description: string
  quantity: number
  completed_quantity: number
  created_at: string
  updated_at: string
}

export interface ProductionTaskListParams {
  project_id?: number
  status?: string
  page?: number
  page_size?: number
}

export const productionTaskApi = {
  list: (params?: ProductionTaskListParams) =>
    request.get<any, { success: boolean; data: { list: ProductionTask[]; count: number } }>('/production-tasks/list', { params }),
  detail: (id: number) =>
    request.get<any, { success: boolean; data: ProductionTask }>(`/production-tasks/${id}`),
  updateStatus: (id: number, data: { status: string }) =>
    request.put<any, { success: boolean }>(`/production-tasks/${id}/status`, data),
  updateProgress: (id: number, data: { progress: number }) =>
    request.put<any, { success: boolean }>(`/production-tasks/${id}/progress`, data)
}
