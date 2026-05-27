<template>
  <div class="performance-approval">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>业绩审批</span>
          <el-radio-group v-model="activeTab" @change="handleTabChange">
            <el-radio-button value="pending">待审批</el-radio-button>
            <el-radio-button value="approved">已审批</el-radio-button>
          </el-radio-group>
        </div>
      </template>

      <!-- 待审批列表 -->
      <el-table v-if="activeTab === 'pending'" :data="pendingList" v-loading="loading" stripe>
        <el-table-column prop="order_type" label="订单类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.order_type === 'cargo' ? 'success' : 'primary'">
              {{ row.order_type === 'cargo' ? '大货单' : '设计单' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="order_no" label="订单编号" width="150" />
        <el-table-column prop="order_name" label="订单名称" min-width="200" />
        <el-table-column prop="customer_name" label="客户名称" width="150">
          <template #default="{ row }">{{ row.customer_name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="amount" label="订单金额" width="120">
          <template #default="{ row }">
            {{ formatAmount(row.amount, row.currency) }}
          </template>
        </el-table-column>
        <el-table-column prop="creator" label="填报人" width="100">
          <template #default="{ row }">{{ row.creator?.name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="created_at" label="填报时间" width="160">
          <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="success" size="small" @click="handleApprove(row, 1)">通过</el-button>
            <el-button type="danger" size="small" @click="handleApprove(row, 2)">驳回</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 已审批列表 -->
      <el-table v-if="activeTab === 'approved'" :data="approvedList" v-loading="loading" stripe>
        <el-table-column prop="order_type" label="订单类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.order_type === 'cargo' ? 'success' : 'primary'">
              {{ row.order_type === 'cargo' ? '大货单' : '设计单' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="order_no" label="订单编号" width="150" />
        <el-table-column prop="order_name" label="订单名称" min-width="200" />
        <el-table-column prop="amount" label="订单金额" width="120">
          <template #default="{ row }">
            {{ formatAmount(row.amount, row.currency) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="审批结果" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '已通过' : '已驳回' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="approval_remark" label="审批备注" min-width="150">
          <template #default="{ row }">{{ row.approval_remark || '-' }}</template>
        </el-table-column>
        <el-table-column prop="approval_at" label="审批时间" width="160">
          <template #default="{ row }">{{ formatDate(row.approval_at) }}</template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @change="fetchData"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <!-- 审批备注弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="400">
      <el-form>
        <el-form-item label="审批备注">
          <el-input v-model="approvalRemark" type="textarea" :rows="3" placeholder="请输入审批备注（可选）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button :type="approveStatus === 1 ? 'success' : 'danger'" @click="submitApproval">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { performanceApi } from '@/api/performance'
import { ElMessage } from 'element-plus'
import type { Performance } from '@/api/performance'

const activeTab = ref('pending')
const loading = ref(false)
const pendingList = ref<Performance[]>([])
const approvedList = ref<Performance[]>([])
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

const dialogVisible = ref(false)
const dialogTitle = ref('')
const approvalRemark = ref('')
const approveStatus = ref(1)
const currentPerformance = ref<Performance | null>(null)

const formatAmount = (amount: number, currency: string) => {
  const symbols: Record<string, string> = { USD: '$', CNY: '¥', EUR: '€', AUD: 'A$', OTHER: '' }
  return `${symbols[currency] || ''}${(amount || 0).toLocaleString()}`
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const fetchData = async () => {
  loading.value = true
  try {
    if (activeTab.value === 'pending') {
      const res = await performanceApi.pending({ page: pagination.page, pageSize: pagination.pageSize })
      if (res.success) {
        pendingList.value = res.data.list
        pagination.total = res.data.total
      }
    } else {
      const res = await performanceApi.myApproved({ page: pagination.page, pageSize: pagination.pageSize })
      if (res.success) {
        approvedList.value = res.data.list
        pagination.total = res.data.total
      }
    }
  } catch (e) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleTabChange = () => {
  pagination.page = 1
  fetchData()
}

const handleApprove = (row: Performance, status: number) => {
  currentPerformance.value = row
  approveStatus.value = status
  dialogTitle.value = status === 1 ? '审批通过' : '审批驳回'
  approvalRemark.value = ''
  dialogVisible.value = true
}

const submitApproval = async () => {
  if (!currentPerformance.value) return
  try {
    const res = await performanceApi.approve(currentPerformance.value.id, {
      status: approveStatus.value,
      remark: approvalRemark.value
    })
    if (res.success) {
      ElMessage.success(approveStatus.value === 1 ? '审批通过成功' : '审批驳回成功')
      dialogVisible.value = false
      fetchData()
    } else {
      ElMessage.error(res.message || '审批失败')
    }
  } catch (e) {
    ElMessage.error('审批操作失败')
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.performance-approval {
  padding: 20px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>