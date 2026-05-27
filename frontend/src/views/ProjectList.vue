<template>
  <div class="project-list-container">
    <!-- 筛选条件 -->
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="项目类型">
          <el-select v-model="filterForm.project_type" placeholder="请选择" clearable style="width: 150px">
            <el-option label="设计单" value="design" />
            <el-option label="大货单" value="cargo" />
            <el-option label="设计转大货" value="design_to_cargo" />
          </el-select>
        </el-form-item>
        <el-form-item label="项目状态">
          <el-select v-model="filterForm.stage_status" placeholder="请选择" clearable style="width: 150px">
            <el-option label="待处理" value="pending" />
            <el-option label="进行中" value="processing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已暂停" value="paused" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="业务员">
          <el-input v-model="filterForm.salesman_name" placeholder="请输入" clearable style="width: 150px" />
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="filterForm.keyword" placeholder="项目名称/编号" clearable style="width: 200px" />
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
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        新建项目
      </el-button>
    </div>

    <!-- 项目列表 -->
    <el-card shadow="never">
      <el-table
        v-loading="loading"
        :data="projectList"
        stripe
        style="width: 100%"
        @row-click="handleRowClick"
      >
        <el-table-column prop="project_no" label="项目编号" width="120" />
        <el-table-column prop="project_name" label="项目名称" min-width="200">
          <template #default="{ row }">
            <el-link type="primary" :underline="false">{{ row.project_name }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="project_type" label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.project_type)">{{ getTypeName(row.project_type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="stage_status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.stage_status)">{{ getStatusName(row.stage_status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="current_stage" label="当前阶段" width="120" />
        <el-table-column prop="salesman_name" label="业务员" width="100" />
        <el-table-column prop="expected_end_date" label="预计结束日期" width="130">
          <template #default="{ row }">
            <span :class="{ 'overdue-text': isOverdue(row.expected_end_date, row.stage_status) }">
              {{ row.expected_end_date }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="order_amount" label="订单金额" width="120">
          <template #default="{ row }">
            {{ row.currency || 'CNY' }} {{ row.order_amount?.toLocaleString() || '0' }}
          </template>
        </el-table-column>
        <el-table-column prop="customer_name" label="客户名称" width="150" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click.stop="handleView(row)">
              查看
            </el-button>
            <el-button type="primary" link size="small" @click.stop="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="danger" link size="small" @click.stop="handleDelete(row)">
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

    <!-- 新建/编辑项目对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="680px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="projectForm"
        :rules="formRules"
        label-width="110px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="项目名称" prop="project_name">
              <el-input v-model="projectForm.project_name" placeholder="请输入项目名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目类型" prop="project_type">
              <el-select v-model="projectForm.project_type" placeholder="请选择" style="width: 100%">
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
              <el-select
                v-model="projectForm.customer_id"
                filterable
                remote
                reserve-keyword
                placeholder="请搜索客户"
                :remote-method="searchCustomers"
                :loading="customerSearchLoading"
                style="width: 100%"
                @change="handleCustomerChange"
              >
                <el-option
                  v-for="item in customerOptions"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="PI号" prop="pi_no">
              <el-input v-model="projectForm.pi_no" placeholder="请输入PI号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="订单金额" prop="order_amount">
              <el-input-number v-model="projectForm.order_amount" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="币种" prop="currency">
              <el-select v-model="projectForm.currency" placeholder="请选择" style="width: 100%">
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
              <el-input v-model="projectForm.salesman_name" placeholder="请输入业务员" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="projectForm.priority" placeholder="请选择" style="width: 100%">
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
                v-model="projectForm.expected_end_date"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="项目描述" prop="description">
          <el-input v-model="projectForm.description" type="textarea" :rows="3" placeholder="请输入项目描述" />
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
import { useRouter } from 'vue-router'
import { projectApi } from '@/api/project'
import { customerApi } from '@/api/customer'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { Project } from '@/api/project'

const router = useRouter()

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('新建项目')
const submitLoading = ref(false)
const formRef = ref<FormInstance>()
const editingId = ref<number | null>(null)

// 客户搜索相关
const customerSearchLoading = ref(false)
const customerOptions = ref<{ id: number; name: string }[]>([])

const filterForm = reactive({
  project_type: '',
  stage_status: '',
  salesman_name: '',
  keyword: ''
})

const pagination = reactive({
  page: 1,
  page_size: 10,
  total: 0
})

const projectList = ref<Project[]>([])

const projectForm = reactive({
  project_name: '',
  project_type: 'design',
  customer_name: '',
  customer_id: undefined as number | undefined,
  pi_no: '',
  order_amount: 0,
  currency: 'CNY',
  salesman_name: '',
  expected_end_date: '',
  priority: 'medium',
  description: ''
})

const formRules: FormRules = {
  project_name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  project_type: [{ required: true, message: '请选择项目类型', trigger: 'change' }],
  expected_end_date: [{ required: true, message: '请选择预计结束日期', trigger: 'change' }]
}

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

const isOverdue = (endDate: string, status: string) => {
  if (status === 'completed' || status === 'cancelled') return false
  if (!endDate) return false
  return new Date(endDate) < new Date()
}

// 客户搜索
const searchCustomers = async (query: string) => {
  if (!query) {
    customerOptions.value = []
    return
  }
  customerSearchLoading.value = true
  try {
    const res = await customerApi.list({ keyword: query, page: 1, page_size: 20 })
    if (res.success) {
      customerOptions.value = res.data.list.map((c: any) => ({ id: c.id, name: c.name }))
    }
  } catch (error) {
    console.error('Search customers failed:', error)
  } finally {
    customerSearchLoading.value = false
  }
}

const handleCustomerChange = (customerId: number) => {
  const selected = customerOptions.value.find(c => c.id === customerId)
  projectForm.customer_name = selected ? selected.name : ''
}

const handleSearch = () => {
  pagination.page = 1
  fetchProjectList()
}

const handleReset = () => {
  Object.keys(filterForm).forEach((key) => {
    ;(filterForm as any)[key] = ''
  })
  handleSearch()
}

const handleSizeChange = () => {
  pagination.page = 1
  fetchProjectList()
}

const handleCurrentChange = () => {
  fetchProjectList()
}

const handleRowClick = (row: Project) => {
  router.push(`/projects/${row.id}`)
}

const handleView = (row: Project) => {
  router.push(`/projects/${row.id}`)
}

const resetForm = () => {
  projectForm.project_name = ''
  projectForm.project_type = 'design'
  projectForm.customer_name = ''
  projectForm.customer_id = undefined
  projectForm.pi_no = ''
  projectForm.order_amount = 0
  projectForm.currency = 'CNY'
  projectForm.salesman_name = ''
  projectForm.expected_end_date = ''
  projectForm.priority = 'medium'
  projectForm.description = ''
}

const handleCreate = () => {
  dialogTitle.value = '新建项目'
  editingId.value = null
  resetForm()
  customerOptions.value = []
  dialogVisible.value = true
}

const handleEdit = async (row: Project) => {
  dialogTitle.value = '编辑项目'
  editingId.value = row.id
  try {
    const res = await projectApi.detail(row.id)
    if (res.success) {
      const data = res.data
      projectForm.project_name = data.project_name || ''
      projectForm.project_type = data.project_type || 'design'
      projectForm.customer_name = data.customer_name || ''
      projectForm.customer_id = data.customer_id || undefined
      projectForm.pi_no = data.pi_no || ''
      projectForm.order_amount = data.order_amount || 0
      projectForm.currency = data.currency || 'CNY'
      projectForm.salesman_name = data.salesman_name || ''
      projectForm.expected_end_date = data.expected_end_date || ''
      projectForm.priority = data.priority || 'medium'
      projectForm.description = data.description || ''
      // 如果有客户信息，设置客户选项
      if (data.customer_id && data.customer_name) {
        customerOptions.value = [{ id: data.customer_id, name: data.customer_name }]
      }
      dialogVisible.value = true
    }
  } catch (error) {
    console.error('Fetch project detail failed:', error)
  }
}

const handleDelete = (row: Project) => {
  ElMessageBox.confirm(`确定要删除项目"${row.project_name}"吗？`, '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      const res = await projectApi.delete(row.id)
      if (res.success) {
        ElMessage.success('删除成功')
        fetchProjectList()
      }
    } catch (error) {
      console.error('Delete project failed:', error)
    }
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
    const data = { ...projectForm }
    let res: any
    if (editingId.value) {
      res = await projectApi.update(editingId.value, data)
    } else {
      res = await projectApi.create(data)
    }
    if (res.success) {
      ElMessage.success(editingId.value ? '编辑成功' : '创建成功')
      dialogVisible.value = false
      fetchProjectList()
    }
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '操作失败，请重试')
  } finally {
    submitLoading.value = false
  }
}

const fetchProjectList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      page_size: pagination.page_size,
      ...filterForm
    }
    const res = await projectApi.list(params)
    if (res.success) {
      projectList.value = res.data.list
      pagination.total = res.data.total
    }
  } catch (error) {
    console.error('Fetch project list failed:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchProjectList()
})
</script>

<style scoped>
.project-list-container {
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

.overdue-text {
  color: #f56c6c;
}

:deep(.el-table__row) {
  cursor: pointer;
}
</style>
