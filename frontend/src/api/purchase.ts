import request from '@/utils/request'

export interface Purchase {
  id: number
  purchase_no: string
  project_id?: number
  project?: { id: number; name: string; order_no: string }
  supplier_name: string
  supplier_contact: string
  supplier_phone: string
  item_name: string
  item_spec: string
  quantity: number
  unit: string
  unit_price: number
  total_amount: number
  currency: string
  delivery_date?: string
  delivery_address: string
  status: number
  remark: string
  created_by: number
  creator?: { id: number; name: string; email: string }
  created_at: string
  updated_at: string
}

export const purchaseApi = {
  list: (params?: { page?: number; pageSize?: number; status?: number; supplier_name?: string }) => 
    request.get<any, { success: boolean; data: { list: Purchase[]; total: number } }>('/purchases', { params }),
  detail: (id: number) => request.get<any, { success: boolean; data: Purchase }>(`/purchases/${id}`),
  create: (data: Partial<Purchase>) => request.post<any, { success: boolean; data: Purchase }>('/purchases', data),
  update: (id: number, data: Partial<Purchase>) => request.put<any, { success: boolean; data: Purchase }>(`/purchases/${id}`, data),
  delete: (id: number) => request.delete<any, { success: boolean }>(`/purchases/${id}`),
  updateStatus: (id: number, status: number) => request.put<any, { success: boolean }>(`/purchases/${id}/status`, { status }),
}