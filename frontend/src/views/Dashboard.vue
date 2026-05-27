<template>
  <div class="dashboard-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon project">
            <el-icon><FolderOpened /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ projectStats.total }}</div>
            <div class="stat-label">项目总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon progress">
            <el-icon><Loading /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ projectStats.active }}</div>
            <div class="stat-label">进行中</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon completed">
            <el-icon><CircleCheck /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ projectStats.completed }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon overdue">
            <el-icon><Warning /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ projectStats.overdue }}</div>
            <div class="stat-label">已逾期</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 任务统计 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon task-todo">
            <el-icon><List /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ taskStats.pending || 0 }}</div>
            <div class="stat-label">待办任务</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon task-progress">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ taskStats.processing || 0 }}</div>
            <div class="stat-label">进行中</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon task-overdue">
            <el-icon><AlarmClock /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ taskStats.overdue || 0 }}</div>
            <div class="stat-label">逾期任务</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 看板视图和待办任务 -->
    <el-row :gutter="20">
      <el-col :span="16">
        <el-card shadow="hover" class="kanban-card">
          <template #header>
            <div class="card-header">
              <span>项目看板</span>
              <el-button type="primary" link @click="$router.push('/projects')">
                查看全部
                <el-icon class="el-icon--right"><ArrowRight /></el-icon>
              </el-button>
            </div>
          </template>
          <div class="kanban-container">
            <div v-for="column in kanbanColumns" :key="column.key" class="kanban-column">
              <div class="column-header">
                <span class="column-title">{{ column.stage_name }}</span>
                <el-tag size="small">{{ column.projects.length }}</el-tag>
              </div>
              <div class="column-content">
                <div
                  v-for="project in column.projects.slice(0, 5)"
                  :key="project.id"
                  class="kanban-item"
                  @click="$router.push(`/projects/${project.id}`)"
                >
                  <div class="project-name">{{ project.project_name }}</div>
                  <div class="project-meta">
                    <span class="project-code">{{ project.project_no }}</span>
                    <el-tag size="small" :type="project.project_type === 'design' ? 'primary' : project.project_type === 'cargo' ? 'success' : 'warning'">
                      {{ getTypeName(project.project_type) }}
                    </el-tag>
                  </div>
                </div>
                <div v-if="column.projects.length === 0" class="empty-column">
                  暂无项目
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="todo-card">
          <template #header>
            <div class="card-header">
              <span>待办任务</span>
              <el-button type="primary" link @click="$router.push('/tasks')">
                查看全部
                <el-icon class="el-icon--right"><ArrowRight /></el-icon>
              </el-button>
            </div>
          </template>
          <div class="todo-list">
            <div
              v-for="task in todoTasks"
              :key="task.id"
              class="todo-item"
            >
              <div class="todo-checkbox">
                <el-checkbox @change="handleTaskCheck(task)" />
              </div>
              <div class="todo-content">
                <div class="todo-title">{{ task.task_name }}</div>
                <div class="todo-meta">
                  <el-tag size="small" type="info">
                    {{ task.task_type || '任务' }}
                  </el-tag>
                  <span v-if="task.project" class="todo-project">{{ task.project.project_name }}</span>
                </div>
              </div>
            </div>
            <el-empty v-if="todoTasks.length === 0" description="暂无待办任务" />
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { dashboardApi } from '@/api/dashboard'
import { taskApi } from '@/api/task'
import { ElMessage } from 'element-plus'
import {
  FolderOpened,
  Loading,
  CircleCheck,
  Warning,
  List,
  Clock,
  AlarmClock,
  ArrowRight
} from '@element-plus/icons-vue'

// 统计数据
const projectStats = reactive({
  total: 0,
  active: 0,
  completed: 0,
  overdue: 0
})

const taskStats = reactive({
  total: 0,
  pending: 0,
  processing: 0,
  completed: 0,
  overdue: 0
})

// 看板数据
const kanbanRaw = ref<Record<string, any>>({})
const kanbanColumns = computed(() => {
  const data = kanbanRaw.value
  if (!data || typeof data !== 'object') return []
  return Object.values(data).filter((col: any) => col && col.projects)
})

// 待办任务
const todoTasks = ref<any[]>([])

const typeNameMap: Record<string, string> = {
  design: '设计单',
  cargo: '大货单',
  design_to_cargo: '设计转大货'
}

const getTypeName = (type: string) => {
  return typeNameMap[type] || type
}

const handleTaskCheck = async (task: any) => {
  try {
    await taskApi.updateStatus(task.id, { status: 'completed' })
    ElMessage.success('任务已完成')
    fetchData()
  } catch (error) {
    console.error('Update task status failed:', error)
  }
}

const fetchData = async () => {
  try {
    const [statsRes, kanbanRes, tasksRes] = await Promise.all([
      dashboardApi.stats(),
      dashboardApi.kanban(),
      dashboardApi.todoTasks()
    ])

    if (statsRes.success && statsRes.data) {
      const d = statsRes.data
      // 后端返回: { projects: { total, active, completed, overdue }, tasks: { total, by_status, overdue } }
      if (d.projects) {
        projectStats.total = d.projects.total || 0
        projectStats.active = d.projects.active || 0
        projectStats.completed = d.projects.completed || 0
        projectStats.overdue = d.projects.overdue || 0
      }
      if (d.tasks) {
        taskStats.total = d.tasks.total || 0
        taskStats.overdue = d.tasks.overdue || 0
        // 从 by_status 数组解析各状态数量
        if (d.tasks.by_status && Array.isArray(d.tasks.by_status)) {
          d.tasks.by_status.forEach((item: any) => {
            if (item.status === 'pending') taskStats.pending = parseInt(item.count) || 0
            if (item.status === 'processing') taskStats.processing = parseInt(item.count) || 0
            if (item.status === 'completed') taskStats.completed = parseInt(item.count) || 0
          })
        }
      }
    }

    if (kanbanRes.success && kanbanRes.data) {
      kanbanRaw.value = kanbanRes.data
    }

    if (tasksRes.success && tasksRes.data) {
      todoTasks.value = Array.isArray(tasksRes.data) ? tasksRes.data : []
    }
  } catch (error) {
    console.error('Fetch dashboard data failed:', error)
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.dashboard-container {
  padding: 0;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  cursor: default;
}

.stat-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #fff;
  flex-shrink: 0;
}

.stat-icon.project {
  background: linear-gradient(135deg, #667eea, #764ba2);
}

.stat-icon.progress {
  background: linear-gradient(135deg, #f093fb, #f5576c);
}

.stat-icon.completed {
  background: linear-gradient(135deg, #4facfe, #00f2fe);
}

.stat-icon.overdue {
  background: linear-gradient(135deg, #f6d365, #fda085);
}

.stat-icon.task-todo {
  background: linear-gradient(135deg, #43e97b, #38f9d7);
}

.stat-icon.task-progress {
  background: linear-gradient(135deg, #fa709a, #fee140);
}

.stat-icon.task-overdue {
  background: linear-gradient(135deg, #a18cd1, #fbc2eb);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  line-height: 1.2;
}

.stat-label {
  font-size: 14px;
  color: #999;
  margin-top: 4px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.kanban-container {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding-bottom: 8px;
}

.kanban-column {
  min-width: 200px;
  flex: 1;
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 2px solid #e6e6e6;
}

.column-title {
  font-weight: bold;
  font-size: 14px;
  color: #333;
}

.column-content {
  min-height: 100px;
}

.kanban-item {
  background: #f9f9f9;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.kanban-item:hover {
  background: #e6f7ff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.project-name {
  font-size: 13px;
  font-weight: 500;
  color: #333;
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.project-code {
  font-size: 11px;
  color: #999;
}

.empty-column {
  text-align: center;
  color: #ccc;
  font-size: 13px;
  padding: 20px 0;
}

.todo-list {
  max-height: 400px;
  overflow-y: auto;
}

.todo-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.todo-item:last-child {
  border-bottom: none;
}

.todo-checkbox {
  padding-top: 2px;
}

.todo-content {
  flex: 1;
}

.todo-title {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.todo-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.todo-project {
  font-size: 12px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
