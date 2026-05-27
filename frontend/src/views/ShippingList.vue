<template>
  <div class="shipping-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>出货单管理</span>
          <el-button type="primary" @click="openDialog()">新建出货单</el-button>
        </div>
      </template>

      <!-- 搜索栏 -->
      <el-form inline style="margin-bottom: 20px">
        <el-form-item label="出货单号">
          <el-input v-model="filterForm.shipping_no" placeholder="出货单号" clearable />
        </el-form-item>
        <el-form-item label="客户">
          <el-input v-model="filterForm.customer_name" placeholder="客户名称" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable>
            <el-option label="待安排" value="0" />
            <el-option label="已订舱" value="1" />
            <el-option label="已装货" value="2" />
            <el-option label="已发出" value="3" />
            <el-option label="运输中" value="4" />
            <el-option label="已到达" value="5" />
            <el-option label="已签收" value="6" />
            <el-option label="已取消" value="7" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchList">搜索</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 表格 -->
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="shipping_no" label="出货单号" width="130" />
        <el-table-column prop="customer_name" label="客户名称" width="150" />
        <el-table-column prop="shipping_method" label="运输方式" width="80">
          <template #default="{ row }">{{ row.shipping_method || '-' }}</template>
        </el-table-column>
        <el-table-column prop="shipping_company" label="物流公司" width="120">
          <template #default="{ row }">{{ row.shipping_company || '-' }}</template>
        </el-table-column>
        <el-table-column prop="tracking_no" label="物流单号" width="130">
          <template #default="{ row }">{{ row.tracking_no || '-' }}</template>
        </el-table-column>
        <el-table-column prop="estimated_arrival" label="预计到达" width="100">
          <template #default="{ row }">{{ row.estimated_arrival ? formatDate(row.estimated_arrival) : '-' }}</template>
        </el-table-column>
        <el-table-column prop="shipping_cost" label="运费" width="100">
          <template #default="{ row }">¥{{ row.shipping_cost?.toLocaleString() || 0 }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creator" label="创建人" width="100">
          <template #default="{ row }">{{ row.creator?.name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="160">
          <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="openDialog(row)">编辑</el-button>
            <el-button size="small" type="success" @click="changeStatus(row, row.status + 1)" 
                       v-if="row.status < 6 && row.status !== 7">推进状态</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @change="fetchList"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <!-- 新建/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700">
      <el-form :model="form" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户名称" required>
              <el-input v-model="form.customer_name" placeholder="客户名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户联系人">
              <el-input v-model="form.customer_contact" placeholder="联系人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户电话">
              <el-input v-model="form.customer_phone" placeholder="电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户地址">
              <el-input v-model="form.customer_address" placeholder="地址" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-divider content-position="left">物流信息</el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="运输方式">
              <el-select v-model="form.shipping_method" placeholder="选择">
                <el-option label="海运" value="海运" />
                <el-option label="空运" value="空运" />
                <el-option label="陆运" value="陆运" />
                <el-option label="快递" value="快递" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="物流公司">
              <el-input v-model="form.shipping_company" placeholder="物流公司" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="物流单号">
              <el-input v-model="form.tracking_no" placeholder="物流单号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="集装箱号">
              <el-input v-model="form.container_no" placeholder="集装箱号" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="装货港">
              <el-input v-model="form.port_of_loading" placeholder="装货港" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="卸货港">
              <el-input v-model="form.port_of_discharge" placeholder="卸货港" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-divider content-position="left">时间与费用</el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="预计出发">
              <el-date-picker v-model="form.estimated_departure" type="date" placeholder="选择" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="预计到达">
              <el-date-picker v-model="form.estimated_arrival" type="date" placeholder="选择" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="运费">
              <el-input-number v-model="form.shipping_cost" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="总重量(kg)">
              <el-input-number v-model="form.total_weight" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="总体积(m³)">
              <el-input-number v-model="form.total_volume" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { shippingApi } from '@/api/shipping'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Shipping } from '@/api/shipping'

const loading = ref(false)
const list = ref<Shipping[]>([])
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })
const filterForm = reactive({ shipping_no: '', customer_name: '', status: '' as string | number })

const dialogVisible = ref(false)
const dialogTitle = ref('新建出货单')
const editingId = ref<number | null>(null)
const form = reactive({
  customer_name: '', customer_address: '', customer_contact: '', customer_phone: '',
  shipping_method: '陆运', shipping_company: '', tracking_no: '', container_no: '',
  estimated_departure: '', estimated_arrival: '',
  port_of_loading: '', port_of_discharge: '',
  total_weight: 0, total_volume: 0, shipping_cost: 0, remark: ''
})

const statusLabel = (status: number) => {
  const labels = ['待安排', '已订舱', '已装货', '已发出', '运输中', '已到达', '已签收', '已取消']
  return labels[status] || '未知'
}

const statusType = (status: number) => {
  const types: Record<number, string> = { 0: 'info', 1: 'warning', 2: 'primary', 3: 'success', 4: 'success', 5: 'success', 6: 'success', 7: 'danger' }
  return types[status] || ''
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const fetchList = async () => {
  loading.value = true
  try {
    const params: any = { page: pagination.page, pageSize: pagination.pageSize }
    if (filterForm.shipping_no) params.shipping_no = filterForm.shipping_no
    if (filterForm.customer_name) params.customer_name = filterForm.customer_name
    if (filterForm.status !== '') params.status = filterForm.status
    const res = await shippingApi.list(params)
    if (res.success) {
      list.value = res.data.list
      pagination.total = res.data.total
    }
  } catch (e) {
    ElMessage.error('获取出货单列表失败')
  } finally {
    loading.value = false
  }
}

const resetFilter = () => {
  filterForm.shipping_no = ''
  filterForm.customer_name = ''
  filterForm.status = ''
  pagination.page = 1
  fetchList()
}

const openDialog = (row?: Shipping) => {
  if (row) {
    dialogTitle.value = '编辑出货单'
    editingId.value = row.id
    Object.assign(form, {
      customer_name: row.customer_name,
      customer_address: row.customer_address || '',
      customer_contact: row.customer_contact || '',
      customer_phone: row.customer_phone || '',
      shipping_method: row.shipping_method || '陆运',
      shipping_company: row.shipping_company || '',
      tracking_no: row.tracking_no || '',
      container_no: row.container_no || '',
      estimated_departure: row.estimated_departure || '',
      estimated_arrival: row.estimated_arrival || '',
      port_of_loading: row.port_of_loading || '',
      port_of_discharge: row.port_of_discharge || '',
      total_weight: row.total_weight || 0,
      total_volume: row.total_volume || 0,
      shipping_cost: row.shipping_cost || 0,
      remark: row.remark || ''
    })
  } else {
    dialogTitle.value = '新建出货单'
    editingId.value = null
    Object.assign(form, {
      customer_name: '', customer_address: '', customer_contact: '', customer_phone: '',
      shipping_method: '陆运', shipping_company: '', tracking_no: '', container_no: '',
      estimated_departure: '', estimated_arrival: '',
      port_of_loading: '', port_of_discharge: '',
      total_weight: 0, total_volume: 0, shipping_cost: 0, remark: ''
    })
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!form.customer_name) {
    ElMessage.warning('请填写客户名称')
    return
  }
  try {
    if (editingId.value) {
      const res = await shippingApi.update(editingId.value, form)
      if (res.success) {
        ElMessage.success('更新成功')
        dialogVisible.value = false
        fetchList()
      } else {
        ElMessage.error(res.message || '更新失败')
      }
    } else {
      const res = await shippingApi.create(form)
      if (res.success) {
        ElMessage.success('创建成功')
        dialogVisible.value = false
        fetchList()
      } else {
        ElMessage.error(res.message || '创建失败')
      }
    }
  } catch (e) {
    ElMessage.error('操作失败')
  }
}

const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定删除该出货单？', '提示', { type: 'warning' })
    const res = await shippingApi.delete(id)
    if (res.success) {
      ElMessage.success('删除成功')
      fetchList()
    }
  } catch {}
}

const changeStatus = async (row: Shipping, newStatus: number) => {
  try {
    const res = await shippingApi.updateStatus(row.id, newStatus)
    if (res.success) {
      ElMessage.success('状态更新成功')
      fetchList()
    }
  } catch (e) {
    ElMessage.error('状态更新失败')
  }
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.shipping-list { padding: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>