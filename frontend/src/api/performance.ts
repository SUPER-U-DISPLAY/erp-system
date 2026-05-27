import request from '@/utils/request'

export interface Performance {
  id: number
  order_type: string
  order_no: string
  order_name: string
  customer_id?: number
  customer_name: string
  customer_level: string
  is_new_customer: string
  customer_type: string
  customer_source: string
  amount: number
  currency: string
  trade_terms: string
  baojia_name: string
  sheji_name: string
  gongyi_name: string
  xiadan_name: string
  remark: string
  status: number
  approval_by?: number
  approval_at?: string
  approval_remark?: string
  approver?: { id: number; name: string; email: string }
  created_by: number
  creator?: { id: number; name: string; email: string; department?: { id: number; name: string } }
  created_at: string
  updated_at: string
}

export interface PerformanceListParams {
  page?: number
  page_size?: number
  order_name?: string
  customer_name?: string
  order_no?: string
  order_type?: string
  customer_level?: string
  is_new_customer?: string
  customer_type?: string
  customer_source?: string
  currency?: string
  start_date?: string
  end_date?: string
}

export const performanceApi = {
  list: (params?: PerformanceListParams) => request.get<any, { success: boolean; data: { list: Performance[]; total: number; page: number; pageSize: number; totalPages: number } }>('/performances', { params }),
  detail: (id: number) => request.get<any, { success: boolean; data: Performance }>(`/performances/${id}`),
  create: (data: Partial<Performance>) => request.post<any, { success: boolean; data: Performance }>('/performances', data),
  update: (id: number, data: Partial<Performance>) => request.put<any, { success: boolean; data: Performance }>(`/performances/${id}`, data),
  delete: (id: number) => request.delete<any, { success: boolean }>(`/performances/${id}`),
  export: (params?: any) => request.get<any, any>('/performances/export', { params, responseType: 'blob' }),
  // 审批相关
  pending: (params?: { page?: number; pageSize?: number }) => request.get<any, { success: boolean; data: { list: Performance[]; total: number } }>('/performances/pending', { params }),
  approve: (id: number, data: { status: number; remark?: string }) => request.put<any, { success: boolean; data: Performance }>(`/performances/${id}/approve`, data),
  myApproved: (params?: { page?: number; pageSize?: number; status?: number }) => request.get<any, { success: boolean; data: { list: Performance[]; total: number } }>('/performances/my-approved', { params }),
}
