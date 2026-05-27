import request from '@/utils/request'
import type { Project } from './project'
import type { Task } from './task'

export interface KanbanColumn {
  stage: string
  projects: Project[]
}

export interface DashboardStats {
  projectStats: {
    total: number
    processing: number
    completed: number
    pending: number
    paused: number
    cancelled: number
  }
  taskStats: {
    total: number
    todo: number
    in_progress: number
    completed: number
    overdue: number
  }
}

export interface KanbanData {
  pending: Project[]
  processing: Project[]
  completed: Project[]
}

export const dashboardApi = {
  kanban: () => request.get<any, { success: boolean; data: KanbanData }>('/dashboard/kanban'),
  stats: () => request.get<any, { success: boolean; data: DashboardStats }>('/dashboard/stats'),
  recentProjects: () => request.get<any, { success: boolean; data: Project[] }>('/dashboard/recent-projects'),
  todoTasks: () => request.get<any, { success: boolean; data: { list: Task[]; count: number } }>('/tasks', { params: { status: 'todo', page: 1, page_size: 10 } })
}
