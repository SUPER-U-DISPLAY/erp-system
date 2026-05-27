<template>
  <div class="project-detail-container">
    <div class="page-header">
      <el-button @click="$router.push('/projects')">
        <el-icon><ArrowLeft /></el-icon>
        返回列表
      </el-button>
      <div class="header-actions">
        <el-tag v-if="project.stage_status" :type="getStatusTagType(project.stage_status)" size="large">
          {{ getStatusName(project.stage_status) }}
        </el-tag>
      </div>
    </div>

    <div v-loading="loading">
      <!-- 项目基本信息 -->
      <el-card shadow="never" class="info-card">
        <template #header>
          <div class="card-header">
            <span>项目基本信息</span>
            <div class="action-buttons">
              <el-button type="primary" @click="handleEdit">
                <el-icon><Edit /></el-icon>
                编辑项目
              </el-button>
              <el-dropdown @command="handleWorkflow" v-if="availableActions.length > 0">
                <el-button type="success">
                  流程操作
                  <el-icon class="el-icon--right"><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item
                      v-for="action in availableActions"
                      :key="action.key"
                      :command="action.key"
                    >
                      {{ action.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </template>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="项目名称">{{ project.project_name }}</el-descriptions-item>
          <el-descriptions-item label="项目编号">{{ project.project_no }}</el-descriptions-item>
          <el-descriptions-item label="项目类型">
            <el-tag :type="getTypeTagType(project.project_type)">{{ getTypeName(project.project_type) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="当前阶段">
            <el-tag type="primary" v-if="project.current_stage">{{ getStageName(project.current_stage) }}</el-tag>
            <span v-else>-</span>
          </el-descriptions-item>
          <el-descriptions-item label="优先级">
            <el-tag v-if="project.priority" :type="getPriorityType(project.priority)">
              {{ getPriorityName(project.priority) }}
            </el-tag>
            <span v-else>-</span>
          </el-descriptions-item>
          <el-descriptions-item label="项目进度">
            <el-progress :percentage="project.progress || 0" :stroke-width="10" style="width: 200px" />
          </el-descriptions-item>
          <el-descriptions-item label="客户名称">{{ project.customer_name || '-' }}</el-descriptions-item>
          <el-descriptions-item label="PI号">{{ project.pi_no || '-' }}</el-descriptions-item>
          <el-descriptions-item label="业务员">{{ project.salesman_name || '-' }}</el-descriptions-item>
          <el-descriptions-item label="订单金额">
            {{ project.currency || 'CNY' }} {{ project.order_amount?.toLocaleString() || '0' }}
          </el-descriptions-item>
          <el-descriptions-item label="预计结束日期">
            <span :class="{ 'overdue-text': isOverdue }">{{ project.expected_end_date || '-' }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ project.created_at || '-' }}</el-descriptions-item>
          <el-descriptions-item label="项目描述" :span="3">{{ project.description || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 阶段进度 -->
      <el-card shadow="never" class="stage-card">
        <template #header>
          <span>阶段进度</span>
        </template>
        <el-steps :active="currentStageIndex" align-center finish-status="success">
          <el-step
            v-for="(stage, index) in stages"
            :key="index"
            :title="stage.name"
            :description="stage.description"
          />
        </el-steps>
      </el-card>

      <!-- 任务列表 -->
      <el-card shadow="never" class="task-card">
        <template #header>
          <div class="card-header">
            <span>
              项目任务
              <el-tag size="small" style="margin-left: 8px">{{ tasks.length }}</el-tag>
            </span>
            <el-button type="primary" size="small" @click="handleAddTask">
              <el-icon><Plus /></el-icon>
              新建任务
            </el-button>
          </div>
        </template>
        <el-table :data="tasks" stripe v-loading="tasksLoading">
          <el-table-column prop="task_name" label="任务名称" min-width="200">
            <template #default="{ row }">
              {{ row.task_name || row.title || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="task_type" label="任务类型" width="120">
            <template #default="{ row }">
              <el-tag size="small" type="info">{{ row.task_type || '普通任务' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="assignee_name" label="负责人" width="100">
            <template #default="{ row }">
              {{ row.assignee_name || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="priority" label="优先级" width="100">
            <template #default="{ row }">
              <el-tag size="small" :type="getPriorityType(row.priority)">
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
                @change="(val: string) => handleTaskStatusUpdate(row, val)"
              >
                <el-option label="待处理" value="pending" />
                <el-option label="进行中" value="processing" />
                <el-option label="已完成" value="completed" />
                <el-option label="已暂停" value="paused" />
                <el-option label="已取消" value="cancelled" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="progress" label="进度" width="180">
            <template #default="{ row }">
              <div class="progress-wrapper">
                <el-slider
                  :model-value="row.progress || 0"
                  :show-tooltip="true"
                  :format-tooltip="(val: number) => val + '%'"
                  @change="(val: number) => handleTaskProgressChange(row, val)"
                />
                <span class="progress-text">{{ row.progress || 0 }}%</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="due_date" label="截止日期" width="120">
            <template #default="{ row }">
              <span :class="{ 'overdue-text': isTaskOverdue(row) }">
                {{ row.due_date || row.expected_end_date || '-' }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="handleEditTask(row)">
                编辑
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-empty v-if="!tasksLoading && tasks.length === 0" description="暂无任务" />
      </el-card>

      <!-- 生产任务列表 -->
      <el-card shadow="never" class="production-card">
        <template #header>
          <div class="card-header">
            <span>
              生产任务
              <el-tag size="small" style="margin-left: 8px">{{ productionTasks.length }}</el-tag>
            </span>
          </div>
        </template>
        <el-table :data="productionTasks" stripe v-loading="productionLoading">
          <el-table-column prop="task_name" label="生产任务名称" min-width="200" />
          <el-table-column prop="task_type" label="类型" width="120">
            <template #default="{ row }">
              <el-tag size="small" type="info">{{ row.task_type || '-' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="assignee_name" label="负责人" width="100">
            <template #default="{ row }">
              {{ row.assignee_name || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="130">
            <template #default="{ row }">
              <el-select
                :model-value="row.status"
                size="small"
                style="width: 110px"
                @change="(val: string) => handleProductionStatusUpdate(row, val)"
              >
                <el-option label="待处理" value="pending" />
                <el-option label="进行中" value="processing" />
                <el-option label="已完成" value="completed" />
                <el-option label="已暂停" value="paused" />
                <el-option label="已取消" value="cancelled" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="progress" label="进度" width="180">
            <template #default="{ row }">
              <div class="progress-wrapper">
                <el-slider
                  :model-value="row.progress || 0"
                  :show-tooltip="true"
                  :format-tooltip="(val: number) => val + '%'"
                  @change="(val: number) => handleProductionProgressChange(row, val)"
                />
                <span class="progress-text">{{ row.progress || 0 }}%</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="数量" width="150">
            <template #default="{ row }">
              <span v-if="row.quantity">
                {{ row.completed_quantity || 0 }} / {{ row.quantity }}
              </span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column prop="planned_end_date" label="计划完成" width="120">
            <template #default="{ row }">
              {{ row.planned_end_date || '-' }}
            </template>
          </el-table-column>
        </el-table>
        <el-empty v-if="!productionLoading && productionTasks.length === 0" description="暂无生产任务" />
      </el-card>

      <!-- 项目参与人 -->
      <el-card shadow="never" class="members-card">
        <template #header>
          <span>项目参与人</span>
        </template>
        <div class="members-list">
          <div v-for="member in members" :key="member.id" class="member-item">
            <el-avatar :size="48">{{ member.name?.charAt(0) || '?' }}</el-avatar>
            <div class="member-info">
              <div class="member-name">{{ member.name }}</div>
              <div class="member-role">{{ member.role || member.position || '成员' }}</div>
            </div>
          </div>
          <el-empty v-if="members.length === 0" description="暂无参与人" />
        </div>
      </el-card>
    </div>

    <!-- 编辑项目对话框 -->
    <el-dialog v-model="editDialogVisible" title="编辑项目" width="680px" @close="editFormRef?.resetFields()">
      <el-form ref="editFormRef" :model="editForm" :rules="editFormRules" label-width="110px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="项目名称" prop="project_name">
              <el-input v-model="editForm.project_name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目类型" prop="project_type">
              <el-select v-model="editForm.project_type" style="width: 100%">
                <el-option label="设计单" value="design" />
                <el-option label="大货单" value="cargo" />
                <el-option label="设计转大货" value="design_to_cargo" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户名称" prop="customer_name">
              <el-input v-model="editForm.customer_name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="PI号" prop="pi_no">
              <el-input v-model="editForm.pi_no" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="订单金额" prop="order_amount">
              <el-input-number v-model="editForm.order_amount" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="币种" prop="currency">
              <el-select v-model="editForm.currency" style="width: 100%">
                <el-option label="人民币 (CNY)" value="CNY" />
                <el-option label="美元 (USD)" value="USD" />
                <el-option label="欧元 (EUR)" value="EUR" />
                <el-option label="港币 (HKD)" value="HKD" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="业务员" prop="salesman_name">
              <el-input v-model="editForm.salesman_name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="editForm.priority" style="width: 100%">
                <el-option label="高" value="high" />
                <el-option label="中" value="medium" />
                <el-option label="低" value="low" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="预计结束日期" prop="expected_end_date">
              <el-date-picker
                v-model="editForm.expected_end_date"
                type="date"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="项目描述" prop="description">
          <el-input v-model="editForm.description" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmitEdit">保存</el-button>
      </template>
    </el-dialog>

    <!-- 新建任务对话框 -->
    <el-dialog v-model="taskDialogVisible" title="新建任务" width="600px" @close="taskFormRef?.resetFields()">
      <el-form ref="taskFormRef" :model="taskForm" :rules="taskFormRules" label-width="100px">
        <el-form-item label="任务名称" prop="task_name">
          <el-input v-model="taskForm.task_name" placeholder="请输入任务名称" />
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
        <el-button @click="taskDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="taskSubmitLoading" @click="handleSubmitTask">确定</el-button>
      </template>
    </el-dialog>

    <!-- 编辑任务对话框 -->
    <el-dialog v-model="editTaskDialogVisible" title="编辑任务" width="600px" @close="editTaskFormRef?.resetFields()">
      <el-form ref="editTaskFormRef" :model="editTaskForm" :rules="editTaskFormRules" label-width="100px">
        <el-form-item label="任务名称" prop="task_name">
          <el-input v-model="editTaskForm.task_name" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item label="任务类型" prop="task_type">
          <el-select v-model="editTaskForm.task_type" placeholder="请选择" style="width: 100%">
            <el-option label="设计" value="design" />
            <el-option label="打样" value="sample" />
            <el-option label="生产" value="production" />
            <el-option label="质检" value="quality_check" />
            <el-option label="包装" value="packaging" />
            <el-option label="物流" value="logistics" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="负责人" prop="assignee_name">
          <el-input v-model="editTaskForm.assignee_name" placeholder="请输入负责人" />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="editTaskForm.priority" placeholder="请选择" style="width: 100%">
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="截止日期" prop="due_date">
          <el-date-picker
            v-model="editTaskForm.due_date"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="选择日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="任务描述" prop="description">
          <el-input v-model="editTaskForm.description" type="textarea" :rows="3" placeholder="请输入任务描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editTaskDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="editTaskSubmitLoading" @click="handleSubmitEditTask">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { projectApi } from '@/api/project'
import { taskApi } from '@/api/task'
import { productionTaskApi } from '@/api/productionTask'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { ArrowLeft, Edit, ArrowDown, Plus } from '@element-plus/icons-vue'
import type { Project } from '@/api/project'

const route = useRoute()
const projectId = Number(route.params.id)

const loading = ref(false)
const submitLoading = ref(false)
const tasksLoading = ref(false)
const productionLoading = ref(false)
const editDialogVisible = ref(false)
const editFormRef = ref<FormInstance>()
const taskDialogVisible = ref(false)
const taskFormRef = ref<FormInstance>()
const taskSubmitLoading = ref(false)
const editTaskDialogVisible = ref(false)
const editTaskFormRef = ref<FormInstance>()
const editTaskSubmitLoading = ref(false)

const project = ref<Partial<Project>>({})
const tasks = ref<any[]>([])
const productionTasks = ref<any[]>([])
const members = ref<{ id: number; name: string; role?: string; position?: string }[]>([])

// 阶段定义 - 根据项目类型动态展示
const stages = computed(() => {
  const type = project.value.project_type
  if (type === 'design') {
    return [
      { name: '需求确认', description: '' },
      { name: '方案设计', description: '' },
      { name: '设计评审', description: '' },
      { name: '修改确认', description: '' },
      { name: '交付完成', description: '' }
    ]
  } else if (type === 'cargo') {
    return [
      { name: '订单确认', description: '' },
      { name: '生产排期', description: '' },
      { name: '生产制造', description: '' },
      { name: '质检包装', description: '' },
      { name: '发货交付', description: '' }
    ]
  } else {
    return [
      { name: '需求确认', description: '' },
      { name: '方案设计', description: '' },
      { name: '设计评审', description: '' },
      { name: '生产制造', description: '' },
      { name: '质检包装', description: '' },
      { name: '发货交付', description: '' }
    ]
  }
})

// 可执行的流程操作
const availableActions = computed(() => {
  const actions: { key: string; label: string }[] = []
  const status = project.value.stage_status
  if (!status) return actions

  if (status === 'pending') {
    actions.push({ key: 'start', label: '开始项目' })
    actions.push({ key: 'cancel', label: '取消项目' })
  }
  if (status === 'processing') {
    actions.push({ key: 'pause', label: '暂停项目' })
    actions.push({ key: 'complete', label: '完成项目' })
  }
  if (status === 'paused') {
    actions.push({ key: 'resume', label: '恢复项目' })
    actions.push({ key: 'cancel', label: '取消项目' })
  }
  return actions
})

const currentStageIndex = computed(() => {
  const stageNames = stages.value.map((s) => s.name)
  const current = project.value.current_stage
  if (!current) return 0
  // 尝试匹配当前阶段名称
  const index = stageNames.indexOf(current)
  if (index >= 0) return index
  // 尝试模糊匹配
  for (let i = 0; i < stageNames.length; i++) {
    if (current.includes(stageNames[i]) || stageNames[i].includes(current)) {
      return i
    }
  }
  return 0
})

const isOverdue = computed(() => {
  if (project.value.stage_status === 'completed' || project.value.stage_status === 'cancelled') return false
  if (!project.value.expected_end_date) return false
  return new Date(project.value.expected_end_date) < new Date()
})

// 编辑项目表单
const editForm = reactive({
  project_name: '',
  project_type: '',
  customer_name: '',
  customer_id: undefined as number | undefined,
  pi_no: '',
  order_amount: 0,
  currency: 'CNY',
  salesman_name: '',
  priority: 'medium',
  expected_end_date: '',
  description: ''
})

const editFormRules: FormRules = {
  project_name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }]
}

// 新建任务表单
const taskForm = reactive({
  task_name: '',
  task_type: '',
  assignee_name: '',
  priority: 'medium',
  due_date: '',
  description: ''
})

const taskFormRules: FormRules = {
  task_name: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
  assignee_name: [{ required: true, message: '请输入负责人', trigger: 'blur' }]
}

// 编辑任务表单
const editingTaskId = ref<number | null>(null)
const editTaskForm = reactive({
  task_name: '',
  task_type: '',
  assignee_name: '',
  priority: 'medium',
  due_date: '',
  description: ''
})

const editTaskFormRules: FormRules = {
  task_name: [{ required: true, message: '请输入任务名称', trigger: 'blur' }]
}

// 辅助方法
const getTypeTagType = (type: string) => {
  const types: Record<string, string> = {
    design: 'success',
    cargo: 'warning',
    design_to_cargo: 'info'
  }
  return types[type] || 'info'
}

const getTypeName = (type: string) => {
  const names: Record<string, string> = {
    design: '设计单',
    cargo: '大货单',
    design_to_cargo: '设计转大货'
  }
  return names[type] || type
}

const getStatusTagType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'info',
    processing: 'primary',
    completed: 'success',
    paused: 'warning',
    cancelled: 'danger'
  }
  return types[status] || 'info'
}

const getStatusName = (status: string) => {
  const names: Record<string, string> = {
    pending: '待处理',
    processing: '进行中',
    completed: '已完成',
    paused: '已暂停',
    cancelled: '已取消'
  }
  return names[status] || status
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

const getStageName = (stage: string) => {
  const names: Record<string, string> = {
    requirement: '需求确认',
    design: '方案设计',
    design_review: '设计评审',
    revision: '修改确认',
    production: '生产制造',
    quality_check: '质检包装',
    delivery: '发货交付',
    order_confirm: '订单确认',
    scheduling: '生产排期',
    complete: '交付完成'
  }
  return names[stage] || stage
}

const isTaskOverdue = (task: any) => {
  const status = task.status
  if (status === 'completed' || status === 'cancelled') return false
  const dueDate = task.due_date || task.expected_end_date
  if (!dueDate) return false
  return new Date(dueDate) < new Date()
}

// 流程操作
const handleWorkflow = (command: string) => {
  const actionLabels: Record<string, string> = {
    start: '开始项目',
    pause: '暂停项目',
    resume: '恢复项目',
    complete: '完成项目',
    cancel: '取消项目'
  }

  ElMessageBox.confirm(`确定要${actionLabels[command]}吗？`, '流程操作确认', {
    type: 'warning',
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  }).then(async () => {
    try {
      const res = await projectApi.transition(projectId, { action: command })
      if (res.success) {
        ElMessage.success(`${actionLabels[command]}成功`)
        fetchProjectDetail()
      }
    } catch (error: any) {
      ElMessage.error(error?.response?.data?.message || '操作失败')
    }
  }).catch(() => {
    // 用户取消
  })
}

// 编辑项目
const handleEdit = () => {
  editForm.project_name = project.value.project_name || ''
  editForm.project_type = project.value.project_type || 'design'
  editForm.customer_name = project.value.customer_name || ''
  editForm.customer_id = project.value.customer_id || undefined
  editForm.pi_no = project.value.pi_no || ''
  editForm.order_amount = project.value.order_amount || 0
  editForm.currency = project.value.currency || 'CNY'
  editForm.salesman_name = project.value.salesman_name || ''
  editForm.priority = project.value.priority || 'medium'
  editForm.expected_end_date = project.value.expected_end_date || ''
  editForm.description = project.value.description || ''
  editDialogVisible.value = true
}

const handleSubmitEdit = async () => {
  if (!editFormRef.value) return

  try {
    await editFormRef.value.validate()
  } catch {
    return
  }

  submitLoading.value = true
  try {
    const res = await projectApi.update(projectId, editForm)
    if (res.success) {
      ElMessage.success('保存成功')
      editDialogVisible.value = false
      fetchProjectDetail()
    }
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '保存失败')
  } finally {
    submitLoading.value = false
  }
}

// 新建任务
const handleAddTask = () => {
  taskForm.task_name = ''
  taskForm.task_type = ''
  taskForm.assignee_name = ''
  taskForm.priority = 'medium'
  taskForm.due_date = ''
  taskForm.description = ''
  taskDialogVisible.value = true
}

const handleSubmitTask = async () => {
  if (!taskFormRef.value) return

  try {
    await taskFormRef.value.validate()
  } catch {
    return
  }

  taskSubmitLoading.value = true
  try {
    const res = await taskApi.create({
      ...taskForm,
      project_id: projectId,
      status: 'pending',
      progress: 0
    } as any)
    if (res.success) {
      ElMessage.success('任务创建成功')
      taskDialogVisible.value = false
      fetchTasks()
    }
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '创建失败')
  } finally {
    taskSubmitLoading.value = false
  }
}

// 编辑任务
const handleEditTask = (task: any) => {
  editingTaskId.value = task.id
  editTaskForm.task_name = task.task_name || task.title || ''
  editTaskForm.task_type = task.task_type || ''
  editTaskForm.assignee_name = task.assignee_name || ''
  editTaskForm.priority = task.priority || 'medium'
  editTaskForm.due_date = task.due_date || task.expected_end_date || ''
  editTaskForm.description = task.description || ''
  editTaskDialogVisible.value = true
}

const handleSubmitEditTask = async () => {
  if (!editTaskFormRef.value || !editingTaskId.value) return

  try {
    await editTaskFormRef.value.validate()
  } catch {
    return
  }

  editTaskSubmitLoading.value = true
  try {
    const res = await taskApi.update(editingTaskId.value, editTaskForm as any)
    if (res.success) {
      ElMessage.success('任务更新成功')
      editTaskDialogVisible.value = false
      fetchTasks()
    }
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '更新失败')
  } finally {
    editTaskSubmitLoading.value = false
  }
}

// 任务状态更新
const handleTaskStatusUpdate = async (task: any, status: string) => {
  try {
    const res = await taskApi.updateStatus(task.id, { status })
    if (res) {
      ElMessage.success('状态更新成功')
      fetchTasks()
    }
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '状态更新失败')
  }
}

// 任务进度更新
const handleTaskProgressChange = async (task: any, progress: number) => {
  try {
    const res = await taskApi.updateProgress(task.id, { progress })
    if (res) {
      ElMessage.success('进度更新成功')
      fetchTasks()
    }
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '进度更新失败')
  }
}

// 生产任务状态更新
const handleProductionStatusUpdate = async (task: any, status: string) => {
  try {
    const res = await productionTaskApi.updateStatus(task.id, { status })
    if (res) {
      ElMessage.success('状态更新成功')
      fetchProductionTasks()
    }
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '状态更新失败')
  }
}

// 生产任务进度更新
const handleProductionProgressChange = async (task: any, progress: number) => {
  try {
    const res = await productionTaskApi.updateProgress(task.id, { progress })
    if (res) {
      ElMessage.success('进度更新成功')
      fetchProductionTasks()
    }
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '进度更新失败')
  }
}

// 数据获取
const fetchProjectDetail = async () => {
  loading.value = true
  try {
    const res = await projectApi.detail(projectId)
    if (res.success) {
      project.value = res.data
      // 如果后端返回了任务列表和参与人，直接使用
      if (res.data.tasks && Array.isArray(res.data.tasks)) {
        tasks.value = res.data.tasks
      }
      if (res.data.members && Array.isArray(res.data.members)) {
        members.value = res.data.members
      }
      if (res.data.production_tasks && Array.isArray(res.data.production_tasks)) {
        productionTasks.value = res.data.production_tasks
      }
    }
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '获取项目详情失败')
  } finally {
    loading.value = false
  }
}

const fetchTasks = async () => {
  tasksLoading.value = true
  try {
    const res = await taskApi.list({ project_id: projectId })
    if (res.success) {
      tasks.value = res.data.list || []
    }
  } catch (error) {
    console.error('Fetch tasks failed:', error)
  } finally {
    tasksLoading.value = false
  }
}

const fetchProductionTasks = async () => {
  productionLoading.value = true
  try {
    const res = await productionTaskApi.list({ project_id: projectId })
    if (res.success) {
      productionTasks.value = res.data.list || []
    }
  } catch (error) {
    console.error('Fetch production tasks failed:', error)
  } finally {
    productionLoading.value = false
  }
}

onMounted(() => {
  fetchProjectDetail()
  // 如果项目详情接口不返回子列表，则单独获取
  fetchTasks()
  fetchProductionTasks()
})
</script>

<style scoped>
.project-detail-container {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.info-card,
.stage-card,
.task-card,
.production-card,
.members-card {
  margin-top: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.overdue-text {
  color: #f56c6c;
  font-weight: 500;
}

.members-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.member-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  transition: all 0.2s;
}

.member-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.1);
}

.member-info {
  flex: 1;
}

.member-name {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.member-role {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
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
  text-align: right;
}

:deep(.el-step__title) {
  font-size: 13px;
}

:deep(.el-step__description) {
  font-size: 12px;
}
</style>
