<template>
  <div class="purchase-list">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>采购单管理</span>
          <el-button type="primary" @click="openDialog()">新建采购单</el-button>
        </div>
      </template>

      <!-- 搜索栏 -->
      <el-form inline style="margin-bottom: 20px">
        <el-form-item label="供应商">
          <el-input v-model="filterForm.supplier_name" placeholder="供应商名称" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable>
            <el-option label="待确认" value="0" />
            <el-option label="已确认" value="1" />
            <el-option label="已下单" value="2" />
            <el-option label="已收货" value="3" />
            <el-option label="已入库" value="4" />
            <el-option label="已取消" value="5" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchList">搜索</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 表格 -->
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="purchase_no" label="采购单号" width="150" />
        <el-table-column prop="supplier_name" label="供应商" width="150" />
        <el-table-column prop="item_name" label="采购物品" min-width="150" />
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column prop="unit_price" label="单价" width="100">
          <template #default="{ row }">¥{{ row.unit_price }}</template>
        </el-table-column>
        <el-table-column prop="total_amount" label="总金额" width="120">
          <template #default="{ row }">¥{{ row.total_amount?.toLocaleString() }}</template>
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
                       v-if="row.status < 4 && row.status !== 5">推进状态</el-button>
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
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600">
      <el-form :model="form" label-width="100px">
        <el-form-item label="供应商名称" required>
          <el-input v-model="form.supplier_name" placeholder="请输入供应商名称" />
        </el-form-item>
        <el-form-item label="联系人">
          <el-input v-model="form.supplier_contact" placeholder="联系人姓名" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="form.supplier_phone" placeholder="联系电话" />
        </el-form-item>
        <el-form-item label="采购物品" required>
          <el-input v-model="form.item_name" placeholder="采购物品名称" />
        </el-form-item>
        <el-form-item label="物品规格">
          <el-input v-model="form.item_spec" placeholder="物品规格型号" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="数量">
              <el-input-number v-model="form.quantity" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="单位">
              <el-input v-model="form.unit" placeholder="件" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="单价">
              <el-input-number v-model="form.unit_price" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="交货日期">
          <el-date-picker v-model="form.delivery_date" type="date" placeholder="选择日期" style="width: 100%" />
        </el-form-item>
        <el-form-item label="交货地址">
          <el-input v-model="form.delivery_address" placeholder="交货地址" />
        </el-form-item>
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
import { purchaseApi } from '@/api/purchase'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Purchase } from '@/api/purchase'

const loading = ref(false)
const list = ref<Purchase[]>([])
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })
const filterForm = reactive({ supplier_name: '', status: '' as string | number })

const dialogVisible = ref(false)
const dialogTitle = ref('新建采购单')
const editingId = ref<number | null>(null)
const form = reactive({
  supplier_name: '',
  supplier_contact: '',
  supplier_phone: '',
  item_name: '',
  item_spec: '',
  quantity: 1,
  unit: '件',
  unit_price: 0,
  delivery_date: '',
  delivery_address: '',
  remark: ''
})

const statusLabel = (status: number) => {
  const labels = ['待确认', '已确认', '已下单', '已收货', '已入库', '已取消']
  return labels[status] || '未知'
}

const statusType = (status: number) => {
  const types: Record<number, string> = { 0: 'warning', 1: 'info', 2: 'primary', 3: 'success', 4: 'success', 5: 'danger' }
  return types[status] || ''
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const fetchList = async () => {
  loading.value = true
  try {
    const params: any = { page: pagination.page, pageSize: pagination.pageSize }
    if (filterForm.supplier_name) params.supplier_name = filterForm.supplier_name
    if (filterForm.status !== '') params.status = filterForm.status
    const res = await purchaseApi.list(params)
    if (res.success) {
      list.value = res.data.list
      pagination.total = res.data.total
    }
  } catch (e) {
    ElMessage.error('获取采购单列表失败')
  } finally {
    loading.value = false
  }
}

const resetFilter = () => {
  filterForm.supplier_name = ''
  filterForm.status = ''
  pagination.page = 1
  fetchList()
}

const openDialog = (row?: Purchase) => {
  if (row) {
    dialogTitle.value = '编辑采购单'
    editingId.value = row.id
    Object.assign(form, {
      supplier_name: row.supplier_name,
      supplier_contact: row.supplier_contact || '',
      supplier_phone: row.supplier_phone || '',
      item_name: row.item_name,
      item_spec: row.item_spec || '',
      quantity: row.quantity,
      unit: row.unit,
      unit_price: row.unit_price,
      delivery_date: row.delivery_date || '',
      delivery_address: row.delivery_address || '',
      remark: row.remark || ''
    })
  } else {
    dialogTitle.value = '新建采购单'
    editingId.value = null
    Object.assign(form, {
      supplier_name: '', supplier_contact: '', supplier_phone: '',
      item_name: '', item_spec: '', quantity: 1, unit: '件',
      unit_price: 0, delivery_date: '', delivery_address: '', remark: ''
    })
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!form.supplier_name || !form.item_name) {
    ElMessage.warning('请填写供应商名称和采购物品')
    return
  }
  try {
    if (editingId.value) {
      const res = await purchaseApi.update(editingId.value, form)
      if (res.success) {
        ElMessage.success('更新成功')
        dialogVisible.value = false
        fetchList()
      } else {
        ElMessage.error(res.message || '更新失败')
      }
    } else {
      const res = await purchaseApi.create(form)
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
    await ElMessageBox.confirm('确定删除该采购单？', '提示', { type: 'warning' })
    const res = await purchaseApi.delete(id)
    if (res.success) {
      ElMessage.success('删除成功')
      fetchList()
    }
  } catch {}
}

const changeStatus = async (row: Purchase, newStatus: number) => {
  try {
    const res = await purchaseApi.updateStatus(row.id, newStatus)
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
.purchase-list { padding: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
</style>