<template>
  <div class="task-list-container">
    <!-- 筛选条件 -->
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="任务状态">
          <el-select v-model="filterForm.status" placeholder="请选择" clearable style="width: 150px">
            <el-option label="待处理" value="pending" />
            <el-option label="进行中" value="processing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已暂停" value="paused" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="filterForm.priority" placeholder="请选择" clearable style="width: 150px">
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="filterForm.keyword" placeholder="任务标题" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
          <el-button v-if="!isMyTasks" type="primary" @click="switchToMyTasks">
            我的任务
          </el-button>
          <el-button v-else type="success" @click="switchToAllTasks">
            查看全部
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        新建任务
      </el-button>
    </div>

    <!-- 任务列表 -->
    <el-card shadow="never">
      <el-table v-loading="loading" :data="taskList" stripe style="width: 100%">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="task_name" label="任务标题" min-width="250">
          <template #default="{ row }">
            <div class="task-title">
              <el-checkbox
                :model-value="row.status === 'completed'"
                @change="handleStatusToggle(row)"
              />
              <span :class="{ 'completed-text': row.status === 'completed' }">
                {{ row.task_name || row.title || '-' }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="task_type" label="任务类型" width="100">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.task_type || '-' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="project_name" label="所属项目" width="150" show-overflow-tooltip>
          <template #default="{ row }">
            <el-link
              v-if="row.project_id"
              type="primary"
              :underline="false"
              @click="$router.push(`/projects/${row.project_id}`)"
            >
              {{ row.project?.project_name || row.project_name || '-' }}
            </el-link>
            <span v-else>{{ row.project?.project_name || row.project_name || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="assignee_name" label="负责人" width="100" />
        <el-table-column prop="priority" label="优先级" width="100">
          <template #default="{ row }">
            <el-tag :type="getPriorityType(row.priority)" size="small">
              {{ getPriorityName(row.priority) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="130">
          <template #default="{ row }">
            <el-select
              :model-value="row.status"
              size="small"
              style="width: 110px"
              @change="(val: string) => handleStatusUpdate(row, val)"
            >
              <el-option label="待处理" value="pending" />
              <el-option label="进行中" value="processing" />
              <el-option label="已完成" value="completed" />
              <el-option label="已暂停" value="paused" />
              <el-option label="已取消" value="cancelled" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="progress" label="进度" width="220">
          <template #default="{ row }">
            <div class="progress-wrapper">
              <el-slider
                :model-value="row.progress || 0"
                :show-tooltip="false"
                @change="(val: number) => handleProgressChange(row, val)"
              />
              <span class="progress-text">{{ row.progress || 0 }}%</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="due_date" label="截止日期" width="120">
          <template #default="{ row }">
            <span :class="{ 'overdue-text': isOverdue(row.due_date, row.status) }">
              {{ row.due_date || row.expected_end_date || '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.page_size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新建/编辑任务对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form ref="formRef" :model="taskForm" :rules="formRules" label-width="100px">
        <el-form-item label="任务标题" prop="task_name">
          <el-input v-model="taskForm.task_name" placeholder="请输入任务标题" />
        </el-form-item>
        <el-form-item label="任务类型" prop="task_type">
          <el-select v-model="taskForm.task_type" placeholder="请选择" style="width: 100%">
            <el-option label="设计" value="design" />
            <el-option label="打样" value="sample" />
            <el-option label="生产" value="production" />
            <el-option label="质检" value="quality_check" />
            <el-option label="包装" value="packaging" />
            <el-option label="物流" value="logistics" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属项目" prop="project_id">
          <el-select v-model="taskForm.project_id" placeholder="请选择" style="width: 100%" filterable>
            <el-option
              v-for="project in projectList"
              :key="project.id"
              :label="project.project_name"
              :value="project.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="负责人" prop="assignee_name">
          <el-input v-model="taskForm.assignee_name" placeholder="请输入负责人" />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="taskForm.priority" placeholder="请选择" style="width: 100%">
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="截止日期" prop="due_date">
          <el-date-picker
            v-model="taskForm.due_date"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="选择日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="任务描述" prop="description">
          <el-input v-model="taskForm.description" type="textarea" :rows="3" placeholder="请输入任务描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { taskApi } from '@/api/task'
import { projectApi } from '@/api/project'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { Task } from '@/api/task'
import type { Project } from '@/api/project'

const userStore = useUserStore()

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('新建任务')
const submitLoading = ref(false)
const formRef = ref<FormInstance>()
const editingId = ref<number | null>(null)

const isMyTasks = ref(false)

const filterForm = reactive({
  status: '',
  priority: '',
  keyword: ''
})

const pagination = reactive({
  page: 1,
  page_size: 10,
  total: 0
})

const taskList = ref<Task[]>([])
const projectList = ref<Project[]>([])

const taskForm = reactive({
  task_name: '',
  task_type: '',
  project_id: undefined as number | undefined,
  assignee_name: '',
  priority: 'medium',
  due_date: '',
  description: ''
})

const formRules: FormRules = {
  task_name: [{ required: true, message: '请输入任务标题', trigger: 'blur' }],
  assignee_name: [{ required: true, message: '请输入负责人', trigger: 'blur' }]
}

const getPriorityType = (priority: string) => {
  const types: Record<string, string> = {
    high: 'danger',
    medium: 'warning',
    low: 'info'
  }
  return types[priority] || 'info'
}

const getPriorityName = (priority: string) => {
  const names: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低'
  }
  return names[priority] || priority
}

const isOverdue = (dueDate: string, status: string) => {
  if (status === 'completed' || status === 'cancelled') return false
  if (!dueDate) return false
  return new Date(dueDate) < new Date()
}

const switchToMyTasks = () => {
  isMyTasks.value = true
  pagination.page = 1
  fetchTaskList()
}

const switchToAllTasks = () => {
  isMyTasks.value = false
  pagination.page = 1
  fetchTaskList()
}

const handleSearch = () => {
  pagination.page = 1
  fetchTaskList()
}

const handleReset = () => {
  Object.keys(filterForm).forEach((key) => {
    ;(filterForm as any)[key] = ''
  })
  handleSearch()
}

const handleSizeChange = () => {
  pagination.page = 1
  fetchTaskList()
}

const handleCurrentChange = () => {
  fetchTaskList()
}

// 快速切换任务完成状态
const handleStatusToggle = async (task: Task) => {
  try {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed'
    await taskApi.updateStatus(task.id, { status: newStatus })
    ElMessage.success(newStatus === 'completed' ? '任务已完成' : '任务已恢复')
    fetchTaskList()
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '状态更新失败')
  }
}

// 下拉选择更新状态
const handleStatusUpdate = async (task: Task, status: string) => {
  try {
    await taskApi.updateStatus(task.id, { status })
    ElMessage.success('状态更新成功')
    fetchTaskList()
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '状态更新失败')
  }
}

// 更新进度
const handleProgressChange = async (task: Task, progress: number) => {
  try {
    await taskApi.updateProgress(task.id, { progress })
    ElMessage.success('进度更新成功')
    fetchTaskList()
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '进度更新失败')
  }
}

const handleCreate = () => {
  dialogTitle.value = '新建任务'
  editingId.value = null
  taskForm.task_name = ''
  taskForm.task_type = ''
  taskForm.project_id = undefined
  taskForm.assignee_name = ''
  taskForm.priority = 'medium'
  taskForm.due_date = ''
  taskForm.description = ''
  dialogVisible.value = true
}

const handleEdit = (row: Task) => {
  dialogTitle.value = '编辑任务'
  editingId.value = row.id
  taskForm.task_name = row.task_name || (row as any).title || ''
  taskForm.task_type = row.task_type || ''
  taskForm.project_id = row.project_id
  taskForm.assignee_name = row.assignee_name || ''
  taskForm.priority = row.priority || 'medium'
  taskForm.due_date = row.due_date || ''
  taskForm.description = row.description || ''
  dialogVisible.value = true
}

const handleDelete = (row: Task) => {
  ElMessageBox.confirm(`确定要删除任务"${row.task_name || (row as any).title}"吗？`, '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await taskApi.update(row.id, { status: 'cancelled' } as any)
      ElMessage.success('删除成功')
      fetchTaskList()
    } catch (error: any) {
      ElMessage.error(error?.response?.data?.message || '删除失败')
    }
  }).catch(() => {
    // 用户取消
  })
}

const handleDialogClose = () => {
  formRef.value?.resetFields()
}

const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch {
    return
  }

  submitLoading.value = true
  try {
    let res: any
    if (editingId.value) {
      res = await taskApi.update(editingId.value, taskForm as any)
    } else {
      res = await taskApi.create({
        ...taskForm,
        status: 'pending',
        progress: 0,
        reporter_name: userStore.userInfo?.name
      } as any)
    }
    if (res.success) {
      ElMessage.success(editingId.value ? '编辑成功' : '创建成功')
      dialogVisible.value = false
      fetchTaskList()
    }
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '操作失败，请重试')
  } finally {
    submitLoading.value = false
  }
}

const fetchTaskList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      page_size: pagination.page_size,
      ...filterForm
    }

    let res: any
    if (isMyTasks.value) {
      res = await taskApi.myTasks()
      if (res.success) {
        taskList.value = res.data.list
        pagination.total = res.data.count
      }
    } else {
      res = await taskApi.list(params)
      if (res.success) {
        taskList.value = res.data.list
        pagination.total = res.data.count
      }
    }
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '获取任务列表失败')
  } finally {
    loading.value = false
  }
}

const fetchProjectList = async () => {
  try {
    const res = await projectApi.list({ page: 1, page_size: 100 })
    if (res.success) {
      projectList.value = res.data.list
    }
  } catch (error) {
    console.error('Fetch project list failed:', error)
  }
}

onMounted(() => {
  fetchTaskList()
  fetchProjectList()
})
</script>

<style scoped>
.task-list-container {
  padding: 0;
}

.filter-card {
  margin-bottom: 16px;
}

.action-bar {
  margin-bottom: 16px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.task-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.completed-text {
  text-decoration: line-through;
  color: #999;
}

.overdue-text {
  color: #f56c6c;
}

.progress-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-wrapper :deep(.el-slider) {
  flex: 1;
}

.progress-text {
  font-size: 12px;
  color: #999;
  min-width: 35px;
}
</style>
