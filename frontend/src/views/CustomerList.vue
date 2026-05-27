<template>
  <div class="customer-list-container">
    <!-- 搜索筛选 -->
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="客户级别">
          <el-select v-model="filterForm.level" placeholder="请选择" clearable style="width: 150px">
            <el-option label="重点客户" value="important" />
            <el-option label="普通客户" value="normal" />
            <el-option label="潜在客户" value="potential" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户来源">
          <el-select v-model="filterForm.source" placeholder="请选择" clearable style="width: 150px">
            <el-option label="线上推广" value="online" />
            <el-option label="线下活动" value="offline" />
            <el-option label="客户推荐" value="referral" />
            <el-option label="自主开发" value="self" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="filterForm.keyword"
            placeholder="姓名/公司/邮箱"
            clearable
            style="width: 200px"
          />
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
        新建客户
      </el-button>
    </div>

    <!-- 客户列表 -->
    <el-card shadow="never">
      <el-table v-loading="loading" :data="customerList" stripe style="width: 100%">
        <el-table-column prop="name" label="客户名称" width="150" />
        <el-table-column prop="code" label="客户编号" width="120" />
        <el-table-column prop="type" label="客户类型" width="100">
          <template #default="{ row }">
            {{ getTypeName(row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="level" label="级别" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelTagType(row.level)" size="small">
              {{ getLevelName(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="source" label="来源" width="100">
          <template #default="{ row }">
            {{ getSourceName(row.source) }}
          </template>
        </el-table-column>
        <el-table-column prop="country" label="国家" width="100" />
        <el-table-column prop="city" label="城市" width="100" />
        <el-table-column prop="contact_name" label="联系人" width="120" />
        <el-table-column prop="contact_phone" label="联系电话" width="140" />
        <el-table-column prop="contact_email" label="联系邮箱" min-width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusName(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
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

    <!-- 新建/编辑客户对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form ref="formRef" :model="customerForm" :rules="formRules" label-width="100px">
        <el-form-item label="客户名称" prop="name">
          <el-input v-model="customerForm.name" placeholder="请输入客户名称" />
        </el-form-item>
        <el-form-item label="客户编号" prop="code">
          <el-input v-model="customerForm.code" placeholder="请输入客户编号" />
        </el-form-item>
        <el-form-item label="客户类型" prop="type">
          <el-select v-model="customerForm.type" placeholder="请选择" style="width: 100%">
            <el-option label="企业客户" value="enterprise" />
            <el-option label="个人客户" value="individual" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户级别" prop="level">
          <el-select v-model="customerForm.level" placeholder="请选择" style="width: 100%">
            <el-option label="重点客户" value="important" />
            <el-option label="普通客户" value="normal" />
            <el-option label="潜在客户" value="potential" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户来源" prop="source">
          <el-select v-model="customerForm.source" placeholder="请选择" style="width: 100%">
            <el-option label="线上推广" value="online" />
            <el-option label="线下活动" value="offline" />
            <el-option label="客户推荐" value="referral" />
            <el-option label="自主开发" value="self" />
          </el-select>
        </el-form-item>
        <el-form-item label="国家" prop="country">
          <el-input v-model="customerForm.country" placeholder="请输入国家" />
        </el-form-item>
        <el-form-item label="城市" prop="city">
          <el-input v-model="customerForm.city" placeholder="请输入城市" />
        </el-form-item>
        <el-form-item label="联系人" prop="contact_name">
          <el-input v-model="customerForm.contact_name" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item label="联系电话" prop="contact_phone">
          <el-input v-model="customerForm.contact_phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="联系邮箱" prop="contact_email">
          <el-input v-model="customerForm.contact_email" placeholder="请输入联系邮箱" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="customerForm.remark" type="textarea" :rows="3" placeholder="请输入备注" />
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
import { customerApi } from '@/api/customer'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import type { Customer } from '@/api/customer'

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('新建客户')
const submitLoading = ref(false)
const formRef = ref<FormInstance>()
const editingId = ref<number | null>(null)

const filterForm = reactive({
  level: '',
  source: '',
  keyword: ''
})

const pagination = reactive({
  page: 1,
  page_size: 10,
  total: 0
})

const customerList = ref<Customer[]>([])

const customerForm = reactive({
  name: '',
  code: '',
  type: '',
  level: 'normal',
  source: '',
  country: '',
  city: '',
  contact_name: '',
  contact_phone: '',
  contact_email: '',
  remark: ''
})

const formRules: FormRules = {
  name: [{ required: true, message: '请输入客户名称', trigger: 'blur' }],
  contact_phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }],
  contact_email: [
    { required: true, message: '请输入联系邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ]
}

const getTypeName = (type: string) => {
  const names: Record<string, string> = {
    enterprise: '企业客户',
    individual: '个人客户'
  }
  return names[type] || type
}

const getLevelTagType = (level: string) => {
  const types: Record<string, string> = {
    important: 'danger',
    normal: 'primary',
    potential: 'info'
  }
  return types[level] || 'info'
}

const getLevelName = (level: string) => {
  const names: Record<string, string> = {
    important: '重点客户',
    normal: '普通客户',
    potential: '潜在客户'
  }
  return names[level] || level
}

const getSourceName = (source: string) => {
  const names: Record<string, string> = {
    online: '线上推广',
    offline: '线下活动',
    referral: '客户推荐',
    self: '自主开发'
  }
  return names[source] || source
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    active: 'success',
    inactive: 'info',
    potential: 'warning'
  }
  return types[status] || 'info'
}

const getStatusName = (status: string) => {
  const names: Record<string, string> = {
    active: '活跃',
    inactive: '非活跃',
    potential: '潜在'
  }
  return names[status] || status
}

const handleSearch = () => {
  pagination.page = 1
  fetchCustomerList()
}

const handleReset = () => {
  Object.keys(filterForm).forEach((key) => {
    ;(filterForm as any)[key] = ''
  })
  handleSearch()
}

const handleSizeChange = () => {
  pagination.page = 1
  fetchCustomerList()
}

const handleCurrentChange = () => {
  fetchCustomerList()
}

const handleCreate = () => {
  dialogTitle.value = '新建客户'
  editingId.value = null
  Object.keys(customerForm).forEach((key) => {
    ;(customerForm as any)[key] = key === 'level' ? 'normal' : ''
  })
  dialogVisible.value = true
}

const handleEdit = async (row: Customer) => {
  dialogTitle.value = '编辑客户'
  editingId.value = row.id
  try {
    const res = await customerApi.detail(row.id)
    if (res.success) {
      Object.assign(customerForm, res.data)
      dialogVisible.value = true
    }
  } catch (error) {
    console.error('Fetch customer detail failed:', error)
  }
}

const handleDelete = (row: Customer) => {
  ElMessageBox.confirm(`确定要删除客户"${row.name}"吗？`, '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      const res = await customerApi.delete(row.id)
      if (res.success) {
        ElMessage.success('删除成功')
        fetchCustomerList()
      }
    } catch (error) {
      console.error('Delete customer failed:', error)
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
    let res: any
    if (editingId.value) {
      res = await customerApi.update(editingId.value, customerForm)
    } else {
      res = await customerApi.create(customerForm)
    }
    if (res.success) {
      ElMessage.success(editingId.value ? '编辑成功' : '创建成功')
      dialogVisible.value = false
      fetchCustomerList()
    }
  } catch (error) {
    console.error('Submit customer failed:', error)
  } finally {
    submitLoading.value = false
  }
}

const fetchCustomerList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      page_size: pagination.page_size,
      ...filterForm
    }
    const res = await customerApi.list(params)
    if (res.success) {
      customerList.value = res.data.list
      pagination.total = res.data.count
    }
  } catch (error) {
    console.error('Fetch customer list failed:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCustomerList()
})
</script>

<style scoped>
.customer-list-container {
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
</style>
