<template>
  <div class="performance-list-container">
    <!-- 筛选条件 -->
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="订单类型">
          <el-select v-model="filterForm.order_type" placeholder="全部" clearable style="width: 120px">
            <el-option label="设计单" value="design" />
            <el-option label="大货单" value="cargo" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户等级">
          <el-select v-model="filterForm.customer_level" placeholder="全部" clearable style="width: 80px">
            <el-option label="A" value="A" />
            <el-option label="B" value="B" />
            <el-option label="C" value="C" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户类型">
          <el-select v-model="filterForm.customer_type" placeholder="全部" clearable style="width: 110px">
            <el-option label="终端" value="terminal" />
            <el-option label="品牌" value="brand" />
            <el-option label="中间商" value="intermediary" />
            <el-option label="设计公司" value="design_co" />
            <el-option label="安装公司" value="install_co" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户来源">
          <el-select v-model="filterForm.customer_source" placeholder="全部" clearable style="width: 120px">
            <el-option label="官网" value="official" />
            <el-option label="阿里U1" value="aliu1" />
            <el-option label="阿里U2" value="aliu2" />
            <el-option label="阿里U3" value="aliu3" />
            <el-option label="阿里U4" value="aliu4" />
            <el-option label="客户介绍" value="referral" />
            <el-option label="开发" value="development" />
            <el-option label="展会" value="exhibition" />
            <el-option label="海外地推" value="overseas" />
          </el-select>
        </el-form-item>
        <el-form-item label="新老客户">
          <el-select v-model="filterForm.is_new_customer" placeholder="全部" clearable style="width: 120px">
            <el-option label="新客首单" value="new_first" />
            <el-option label="新客返单" value="new_return" />
            <el-option label="老客户" value="old" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="filterForm.keyword" placeholder="订单编号/名称/客户" clearable style="width: 180px" @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        报业绩
      </el-button>
    </div>

    <!-- 业绩列表 -->
    <el-card shadow="never">
      <el-table v-loading="loading" :data="performanceList" stripe style="width: 100%">
        <el-table-column prop="order_type" label="订单类型" width="90">
          <template #default="{ row }">
            <el-tag :type="row.order_type === 'design' ? 'primary' : 'success'" size="small">
              {{ row.order_type === 'design' ? '设计单' : '大货单' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="order_no" label="订单编号" width="150" show-overflow-tooltip />
        <el-table-column prop="order_name" label="订单名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="customer_name" label="客户名称" width="150" show-overflow-tooltip>
          <template #default="{ row }">{{ row.customer_name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="customer_level" label="等级" width="60" align="center">
          <template #default="{ row }">{{ row.customer_level || '-' }}</template>
        </el-table-column>
        <el-table-column prop="is_new_customer" label="新老" width="90" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.is_new_customer" :type="newCustomerTagType(row.is_new_customer)" size="small">
              {{ newCustomerLabel(row.is_new_customer) }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="customer_type" label="客户类型" width="90" align="center">
          <template #default="{ row }">
            <span>{{ customerTypeLabel(row.customer_type) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="customer_source" label="客户来源" width="90" align="center">
          <template #default="{ row }">
            <span>{{ customerSourceLabel(row.customer_source) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="订单金额" width="120" align="right">
          <template #default="{ row }">
            {{ currencySymbol(row.currency) }}{{ formatNumber(row.amount) }}
          </template>
        </el-table-column>
        <el-table-column prop="currency" label="币种" width="65" align="center">
          <template #default="{ row }">{{ currencyLabel(row.currency) }}</template>
        </el-table-column>
        <el-table-column prop="trade_terms" label="条款" width="65" align="center">
          <template #default="{ row }">{{ row.trade_terms || '-' }}</template>
        </el-table-column>
        <el-table-column prop="creator" label="填报人" width="90">
          <template #default="{ row }">{{ row.creator?.name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="created_at" label="填报时间" width="160">
          <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新建/编辑业绩对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="880px" @close="handleDialogClose">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="110px">
        <!-- 第一行：类型 + 编号 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="订单类型" prop="order_type">
              <el-select v-model="form.order_type" placeholder="请选择" style="width: 100%">
                <el-option label="设计单" value="design" />
                <el-option label="大货单" value="cargo" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="订单编号" prop="order_no">
              <el-input v-model="form.order_no" placeholder="请输入订单编号" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 订单名称 -->
        <el-form-item label="订单名称" prop="order_name">
          <el-input v-model="form.order_name" placeholder="请输入订单名称" />
        </el-form-item>

        <!-- 客户信息区块 -->
        <el-divider content-position="left">客户信息（选填，选中关联客户后自动匹配）</el-divider>

        <!-- 关联客户 -->
        <el-form-item label="关联客户">
          <el-select
            v-model="form.customer_id"
            placeholder="选择客户（可自动匹配下方字段）"
            clearable filterable remote
            :remote-method="searchCustomers"
            :loading="customerLoading"
            style="width: 100%"
            @change="handleCustomerChange"
          >
            <el-option
              v-for="c in customerOptions"
              :key="c.id"
              :label="`${c.name} (${c.code || ''})`"
              :value="c.id"
            />
          </el-select>
        </el-form-item>

        <!-- 等级 + 新老 + 类型 -->
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="客户等级">
              <el-select v-model="form.customer_level" placeholder="选填" clearable style="width: 100%">
                <el-option label="A" value="A" />
                <el-option label="B" value="B" />
                <el-option label="C" value="C" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="新老客户">
              <el-select v-model="form.is_new_customer" placeholder="选填" clearable style="width: 100%">
                <el-option label="新客首单" value="new_first" />
                <el-option label="新客返单" value="new_return" />
                <el-option label="老客户" value="old" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="客户类型">
              <el-select v-model="form.customer_type" placeholder="选填" clearable style="width: 100%">
                <el-option label="终端" value="terminal" />
                <el-option label="品牌" value="brand" />
                <el-option label="中间商" value="intermediary" />
                <el-option label="设计公司" value="design_co" />
                <el-option label="安装公司" value="install_co" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 客户来源 -->
        <el-form-item label="客户来源">
          <el-select v-model="form.customer_source" placeholder="选填" clearable style="width: 100%">
            <el-option label="官网" value="official" />
            <el-option label="阿里U1" value="aliu1" />
            <el-option label="阿里U2" value="aliu2" />
            <el-option label="阿里U3" value="aliu3" />
            <el-option label="阿里U4" value="aliu4" />
            <el-option label="客户介绍" value="referral" />
            <el-option label="开发" value="development" />
            <el-option label="展会" value="exhibition" />
            <el-option label="海外地推" value="overseas" />
          </el-select>
        </el-form-item>

        <!-- 金额信息区块 -->
        <el-divider content-position="left">金额信息</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="订单总金额" prop="amount">
              <el-input v-model.number="form.amount" type="number" :min="0" placeholder="请输入金额" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="币种" prop="currency">
              <el-select v-model="form.currency" placeholder="请选择" style="width: 100%">
                <el-option label="美金 USD" value="USD" />
                <el-option label="澳币 AUD" value="AUD" />
                <el-option label="欧元 EUR" value="EUR" />
                <el-option label="人民币 CNY" value="CNY" />
                <el-option label="其他" value="OTHER" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="贸易条款">
              <el-select v-model="form.trade_terms" placeholder="选填" clearable style="width: 100%">
                <el-option label="EXW" value="EXW" />
                <el-option label="FOB" value="FOB" />
                <el-option label="CIF" value="CIF" />
                <el-option label="DDU" value="DDU" />
                <el-option label="DDP" value="DDP" />
                <el-option label="其他" value="OTHER" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 人员信息区块 -->
        <el-divider content-position="left">人员信息</el-divider>

        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="报价员">
              <el-input v-model="form.baojia_name" placeholder="选填" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="设计师">
              <el-input v-model="form.sheji_name" placeholder="选填" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="工艺师">
              <el-input v-model="form.gongyi_name" placeholder="选填" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="项目跟单">
              <el-input v-model="form.xiadan_name" placeholder="选填" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 备注 -->
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注" />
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
import { performanceApi } from '@/api/performance'
import request from '@/utils/request'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import type { Performance } from '@/api/performance'

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('报业绩')
const submitLoading = ref(false)
const formRef = ref<FormInstance>()
const editingId = ref<number | null>(null)

const customerLoading = ref(false)
const customerOptions = ref<any[]>([])

const filterForm = reactive({
  order_type: '',
  customer_level: '',
  customer_type: '',
  customer_source: '',
  is_new_customer: '',
  keyword: ''
})

const pagination = reactive({ page: 1, pageSize: 10, total: 0 })
const performanceList = ref<Performance[]>([])

const form = reactive({
  order_type: '',
  order_no: '',
  order_name: '',
  customer_id: null as number | null,
  customer_name: '',
  customer_level: '',
  is_new_customer: '',
  customer_type: '',
  customer_source: '',
  amount: 0,
  currency: 'USD',
  trade_terms: '',
  baojia_name: '',
  sheji_name: '',
  gongyi_name: '',
  xiadan_name: '',
  remark: ''
})

const formRules: FormRules = {
  order_type: [{ required: true, message: '请选择订单类型', trigger: 'change' }],
  order_no: [{ required: true, message: '请输入订单编号', trigger: 'blur' }],
  order_name: [{ required: true, message: '请输入订单名称', trigger: 'blur' }],
  currency: [{ required: true, message: '请选择币种', trigger: 'change' }]
}

const newCustomerLabel = (val: string) => {
  const map: Record<string, string> = { new_first: '新客首单', new_return: '新客返单', old: '老客户' }
  return map[val] || val
}
const newCustomerTagType = (val: string) => {
  const map: Record<string, string> = { new_first: 'success', new_return: 'warning', old: 'info' }
  return map[val] || ''
}
const customerSourceLabel = (val: string) => {
  const map: Record<string, string> = { official: '官网', aliu1: '阿里U1', aliu2: '阿里U2', aliu3: '阿里U3', aliu4: '阿里U4', referral: '客户介绍', development: '开发', exhibition: '展会', overseas: '海外地推' }
  return map[val] || ''
}
const customerTypeLabel = (val: string) => {
  const map: Record<string, string> = { terminal: '终端', brand: '品牌', intermediary: '中间商', design_co: '设计公司', install_co: '安装公司' }
  return map[val] || val || ''
}
const currencyLabel = (val: string) => {
  const map: Record<string, string> = { USD: 'USD', AUD: 'AUD', EUR: 'EUR', CNY: 'CNY', OTHER: '其他' }
  return map[val] || val
}
const currencySymbol = (val: string) => {
  const map: Record<string, string> = { USD: '$', AUD: 'A$', EUR: '€', CNY: '¥', OTHER: '' }
  return map[val] || ''
}
const formatNumber = (num: number) => num?.toLocaleString() || '0'
const formatDate = (val: string) => val ? new Date(val).toLocaleString('zh-CN') : '-'

const searchCustomers = async (query: string) => {
  if (!query || query.length < 1) { customerOptions.value = []; return }
  customerLoading.value = true
  try {
    const res = await request.get('/customers', { params: { keyword: query, page_size: 20 } })
    if (res.success) customerOptions.value = res.data.list || []
  } catch (e) { console.error('搜索客户失败:', e) }
  finally { customerLoading.value = false }
}

const handleCustomerChange = (customerId: number | null) => {
  if (customerId) {
    const customer = customerOptions.value.find(c => c.id === customerId)
    if (customer) {
      form.customer_name = customer.name
      if (customer.level && !form.customer_level) form.customer_level = customer.level
      if (customer.type && !form.customer_type) {
        const typeMap: Record<string, string> = { '终端': 'terminal', '品牌': 'brand', '中间商': 'intermediary', '设计公司': 'design_co', '安装公司': 'install_co' }
        form.customer_type = typeMap[customer.type] || customer.type
      }
      if (customer.source && !form.customer_source) {
        const sourceMap: Record<string, string> = { '官网': 'official', '阿里U1': 'aliu1', '阿里U2': 'aliu2', '阿里U3': 'aliu3', '阿里U4': 'aliu4', '客户介绍': 'referral', '开发': 'development', '展会': 'exhibition', '海外地推': 'overseas' }
        form.customer_source = sourceMap[customer.source] || customer.source
      }
    }
  } else {
    form.customer_name = ''
  }
}

const handleSearch = () => { pagination.page = 1; fetchList() }
const handleReset = () => {
  filterForm.order_type = ''; filterForm.customer_level = ''; filterForm.customer_type = ''; filterForm.customer_source = ''; filterForm.is_new_customer = ''; filterForm.keyword = ''
  handleSearch()
}
const handleSizeChange = () => { pagination.page = 1; fetchList() }
const handleCurrentChange = () => { fetchList() }

const handleCreate = () => {
  dialogTitle.value = '报业绩'
  editingId.value = null
  Object.assign(form, {
    order_type: '', order_no: '', order_name: '',
    customer_id: null, customer_name: '', customer_level: '', is_new_customer: '', customer_type: '', customer_source: '',
    amount: 0, currency: 'USD', trade_terms: '',
    baojia_name: '', sheji_name: '', gongyi_name: '', xiadan_name: '', remark: ''
  })
  customerOptions.value = []
  dialogVisible.value = true
}

const handleEdit = (row: Performance) => {
  dialogTitle.value = '编辑业绩'
  editingId.value = row.id
  Object.assign(form, {
    order_type: row.order_type, order_no: row.order_no, order_name: row.order_name,
    customer_id: row.customer_id || null, customer_name: row.customer_name || '',
    customer_level: row.customer_level || '', is_new_customer: row.is_new_customer || '',
    customer_type: row.customer_type || '', customer_source: row.customer_source || '',
    amount: row.amount || 0, currency: row.currency || 'USD', trade_terms: row.trade_terms || '',
    baojia_name: row.baojia_name || '', sheji_name: row.sheji_name || '', gongyi_name: row.gongyi_name || '', xiadan_name: row.xiadan_name || '',
    remark: row.remark || ''
  })
  if (row.customer_id) {
    customerOptions.value = [{ id: row.customer_id, name: row.customer_name, code: '', level: row.customer_level, type: row.customer_type, source: row.customer_source }]
  } else {
    customerOptions.value = []
  }
  dialogVisible.value = true
}

const handleDelete = (row: Performance) => {
  ElMessageBox.confirm(`确定要删除业绩记录「${row.order_name}」吗？`, '提示', { type: 'warning' })
    .then(async () => {
      try {
        const res = await performanceApi.delete(row.id)
        if (res.success) { ElMessage.success('删除成功'); fetchList() }
      } catch (e) { console.error('删除失败:', e) }
    }).catch(() => {})
}

const handleDialogClose = () => { formRef.value?.resetFields() }

const handleSubmit = async () => {
  if (!formRef.value) return
  try { await formRef.value.validate() } catch { return }
  submitLoading.value = true
  try {
    const data = { ...form, amount: Number(form.amount) || 0 }
    let res: any
    if (editingId.value) { res = await performanceApi.update(editingId.value, data) }
    else { res = await performanceApi.create(data) }
    if (res.success) { ElMessage.success(editingId.value ? '更新成功' : '提交成功'); dialogVisible.value = false; fetchList() }
    else { ElMessage.error(res.message || '操作失败') }
  } catch (e: any) { ElMessage.error(e?.response?.data?.message || '操作失败') }
  finally { submitLoading.value = false }
}

const fetchList = async () => {
  loading.value = true
  try {
    const params: any = { page: pagination.page, pageSize: pagination.pageSize }
    if (filterForm.order_type) params.order_type = filterForm.order_type
    if (filterForm.customer_level) params.customer_level = filterForm.customer_level
    if (filterForm.customer_type) params.customer_type = filterForm.customer_type
    if (filterForm.customer_source) params.customer_source = filterForm.customer_source
    if (filterForm.is_new_customer) params.is_new_customer = filterForm.is_new_customer
    if (filterForm.keyword) { params.order_name = filterForm.keyword; params.customer_name = filterForm.keyword; params.order_no = filterForm.keyword }
    const res = await performanceApi.list(params)
    if (res.success) { performanceList.value = res.data.list; pagination.total = res.data.total }
  } catch (e) { console.error('获取业绩列表失败:', e) }
  finally { loading.value = false }
}

onMounted(() => { fetchList() })
</script>

<style scoped>
.performance-list-container { padding: 0; }
.filter-card { margin-bottom: 16px; }
.action-bar { margin-bottom: 16px; }
.pagination-container { display: flex; justify-content: flex-end; margin-top: 20px; }
</style>
