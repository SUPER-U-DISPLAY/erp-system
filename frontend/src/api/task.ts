import request from '@/utils/request'

export interface Task {
  id: number
  title: string
  description: string
  project_id: number
  project_name: string
  assignee_id: number
  assignee_name: string
  reporter_id: number
  reporter_name: string
  status: string
  priority: string
  due_date: string
  progress: number
  tags: string[]
  subtasks: SubTask[]
  attachments: Attachment[]
  comments: Comment[]
  created_at: string
  updated_at: string
}

export interface SubTask {
  id: number
  title: string
  completed: boolean
}

export interface Attachment {
  id: number
  name: string
  url: string
  size: number
  created_at: string
}

export interface Comment {
  id: number
  user_id: number
  user_name: string
  content: string
  created_at: string
}

export interface TaskListParams {
  page?: number
  page_size?: number
  project_id?: number
  assignee_id?: number
  status?: string
  priority?: string
  keyword?: string
}

export const taskApi = {
  list: (params?: TaskListParams) => request.get<any, { success: boolean; data: { list: Task[]; count: number } }>('/tasks', { params }),
  myTasks: () => request.get<any, { success: boolean; data: { list: Task[]; count: number } }>('/tasks/my'),
  detail: (id: number) => request.get<any, { success: boolean; data: Task }>(`/tasks/${id}`),
  create: (data: Partial<Task>) => request.post<any, { success: boolean; data: Task }>('/tasks', data),
  update: (id: number, data: Partial<Task>) => request.put<any, { success: boolean; data: Task }>(`/tasks/${id}`, data),
  updateStatus: (id: number, data: { status: string }) => request.put<any, { success: boolean }>(`/tasks/${id}/status`, data),
  updateProgress: (id: number, data: { progress: number }) => request.put<any, { success: boolean }>(`/tasks/${id}/progress`, data)
}
