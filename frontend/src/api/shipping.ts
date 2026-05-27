import request from '@/utils/request'

export interface Shipping {
  id: number
  shipping_no: string
  project_id?: number
  project?: { id: number; name: string; order_no: string }
  purchase_id?: number
  purchase?: { id: number; purchase_no: string; item_name: string }
  customer_name: string
  customer_address: string
  customer_contact: string
  customer_phone: string
  shipping_method: string
  shipping_company: string
  tracking_no: string
  container_no: string
  estimated_departure?: string
  estimated_arrival?: string
  actual_departure?: string
  actual_arrival?: string
  port_of_loading: string
  port_of_discharge: string
  total_weight: number
  total_volume: number
  shipping_cost: number
  currency: string
  status: number
  remark: string
  created_by: number
  creator?: { id: number; name: string; email: string }
  created_at: string
  updated_at: string
}

export const shippingApi = {
  list: (params?: { page?: number; pageSize?: number; status?: number; shipping_no?: string; customer_name?: string }) => 
    request.get<any, { success: boolean; data: { list: Shipping[]; total: number } }>('/shippings', { params }),
  detail: (id: number) => request.get<any, { success: boolean; data: Shipping }>(`/shippings/${id}`),
  create: (data: Partial<Shipping>) => request.post<any, { success: boolean; data: Shipping }>('/shippings', data),
  update: (id: number, data: Partial<Shipping>) => request.put<any, { success: boolean; data: Shipping }>(`/shippings/${id}`, data),
  delete: (id: number) => request.delete<any, { success: boolean }>(`/shippings/${id}`),
  updateStatus: (id: number, status: number) => request.put<any, { success: boolean }>(`/shippings/${id}/status`, { status }),
}