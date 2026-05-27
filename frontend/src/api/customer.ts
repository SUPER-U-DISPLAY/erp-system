import request from '@/utils/request'

export interface Customer {
  id: number
  name: string
  code: string
  type: string
  level: string
  source: string
  country: string
  city: string
  contact_name: string
  contact_phone: string
  contact_email: string
  salesman_id: number
  status: string
  remark: string
  created_at: string
  updated_at: string
}

export interface CustomerStats {
  total: number
  new_this_month: number
  active: number
  potential: number
}

export interface CustomerListParams {
  page?: number
  page_size?: number
  level?: string
  source?: string
  keyword?: string
}

export const customerApi = {
  list: (params?: CustomerListParams) => request.get<any, { success: boolean; data: { list: Customer[]; count: number } }>('/customers', { params }),
  stats: () => request.get<any, { success: boolean; data: CustomerStats }>('/customers/stats'),
  detail: (id: number) => request.get<any, { success: boolean; data: Customer }>(`/customers/${id}`),
  create: (data: Partial<Customer>) => request.post<any, { success: boolean; data: Customer }>('/customers', data),
  update: (id: number, data: Partial<Customer>) => request.put<any, { success: boolean; data: Customer }>(`/customers/${id}`, data),
  delete: (id: number) => request.delete<any, { success: boolean }>(`/customers/${id}`)
}
