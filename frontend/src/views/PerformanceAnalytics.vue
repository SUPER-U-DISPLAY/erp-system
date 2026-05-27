<template>
  <div class="performance-analytics">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h2>业绩数据分析大屏</h2>
        <p class="subtitle">自定义配置图表，实时洞察业务数据</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="showAddChartDialog">
          <el-icon><Plus /></el-icon>
          添加图表
        </el-button>
        <el-button @click="resetLayout">
          <el-icon><Refresh /></el-icon>
          重置布局
        </el-button>
        <el-button type="success" @click="saveLayout">
          <el-icon><Check /></el-icon>
          保存配置
        </el-button>
      </div>
    </div>

    <!-- 全局筛选 -->
    <el-card class="filter-card" shadow="never">
      <el-form :inline="true" :model="globalFilters">
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="globalFilters.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="handleGlobalFilterChange"
          />
        </el-form-item>
        <el-form-item label="订单类型">
          <el-select v-model="globalFilters.order_type" placeholder="全部" clearable @change="handleGlobalFilterChange">
            <el-option label="设计单" value="design" />
            <el-option label="大货单" value="cargo" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户等级">
          <el-select v-model="globalFilters.customer_level" placeholder="全部" clearable @change="handleGlobalFilterChange">
            <el-option label="A" value="A" />
            <el-option label="B" value="B" />
            <el-option label="C" value="C" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="refreshAllCharts">
            <el-icon><Refresh /></el-icon>
            刷新数据
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 图表网格布局 -->
    <div class="charts-container">
      <VueDraggable
        v-model="chartConfigs"
        class="charts-grid"
        :animation="200"
        handle=".chart-drag-handle"
        ghost-class="chart-ghost"
        @end="onDragEnd"
      >
        <div
          v-for="(chart, index) in chartConfigs"
          :key="chart.id"
          class="chart-item"
          :class="`size-${chart.size || 'medium'}`"
        >
          <el-card class="chart-card" shadow="hover" :body-style="{ padding: 0 }">
            <!-- 图表头部 -->
            <div class="chart-header">
              <div class="chart-title">
                <el-icon class="chart-drag-handle"><Rank /></el-icon>
                <span>{{ chart.title }}</span>
              </div>
              <div class="chart-actions">
                <el-tooltip content="编辑配置">
                  <el-button type="primary" link @click="editChart(index)">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </el-tooltip>
                <el-tooltip content="刷新数据">
                  <el-button type="primary" link @click="refreshChart(index)">
                    <el-icon><Refresh /></el-icon>
                  </el-button>
                </el-tooltip>
                <el-tooltip content="删除图表">
                  <el-button type="danger" link @click="removeChart(index)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </el-tooltip>
              </div>
            </div>
            
            <!-- 图表内容 -->
            <div class="chart-body">
              <div v-if="chart.loading" class="chart-loading">
                <el-skeleton :rows="5" animated />
              </div>
              <div v-else-if="chart.error" class="chart-error">
                <el-empty description="加载失败" :image-size="60">
                  <el-button type="primary" link @click="refreshChart(index)">重试</el-button>
                </el-empty>
              </div>
              <div v-else-if="chart.type === 'table'" class="chart-table">
                <el-table :data="chart.data" size="small" max-height="300">
                  <el-table-column
                    v-for="col in chart.tableColumns"
                    :key="col.prop"
                    :prop="col.prop"
                    :label="col.label"
                    :width="col.width"
                    show-overflow-tooltip
                  />
                </el-table>
              </div>
              <div v-else :ref="el => setChartRef(el, index)" class="chart-canvas" :style="{ height: getChartHeight(chart.size) }"></div>
            </div>
            
            <!-- 汇总数据 -->
            <div v-if="chart.summary && !chart.loading && !chart.error" class="chart-summary">
              <div v-for="(value, key) in chart.summary" :key="key" class="summary-item">
                <span class="summary-label">{{ formatSummaryLabel(key) }}:</span>
                <span class="summary-value">{{ formatSummaryValue(key, value) }}</span>
              </div>
            </div>
          </el-card>
        </div>
      </VueDraggable>

      <!-- 空状态 -->
      <el-empty v-if="chartConfigs.length === 0" description="暂无图表配置，点击右上角添加">
        <el-button type="primary" @click="showAddChartDialog">添加图表</el-button>
      </el-empty>
    </div>

    <!-- 添加/编辑图表对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑图表' : '添加图表'"
      width="700px"
      destroy-on-close
    >
      <el-form :model="chartForm" :rules="chartRules" ref="chartFormRef" label-width="100px">
        <!-- 基础配置 -->
        <el-divider content-position="left">基础配置</el-divider>
        <el-form-item label="图表标题" prop="title">
          <el-input v-model="chartForm.title" placeholder="请输入图表标题" />
        </el-form-item>
        <el-form-item label="图表类型" prop="type">
          <el-radio-group v-model="chartForm.type">
            <el-radio-button v-for="t in chartTypes" :key="t.type" :label="t.type">
              <el-icon><component :is="t.icon" /></el-icon>
              {{ t.label }}
            </el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="图表尺寸">
          <el-radio-group v-model="chartForm.size">
            <el-radio-button label="small">小</el-radio-button>
            <el-radio-button label="medium">中</el-radio-button>
            <el-radio-button label="large">大</el-radio-button>
            <el-radio-button label="full">全宽</el-radio-button>
          </el-radio-group>
        </el-form-item>

        <!-- 维度配置 -->
        <el-divider content-position="left">维度配置</el-divider>
        <el-form-item label="维度字段" prop="dimensions">
          <el-select v-model="chartForm.dimensions" multiple placeholder="选择维度" style="width: 100%">
            <el-option-group label="分类维度">
              <el-option
                v-for="dim in dimensionOptions.filter(d => d.type === 'enum')"
                :key="dim.field"
                :label="dim.label"
                :value="dim.field"
              />
            </el-option-group>
            <el-option-group label="时间维度">
              <el-option
                v-for="dim in dimensionOptions.filter(d => d.type === 'time')"
                :key="dim.field"
                :label="dim.label"
                :value="dim.field"
              />
            </el-option-group>
            <el-option-group label="人员维度">
              <el-option
                v-for="dim in dimensionOptions.filter(d => d.type === 'text')"
                :key="dim.field"
                :label="dim.label"
                :value="dim.field"
              />
            </el-option-group>
          </el-select>
        </el-form-item>
        <el-form-item v-if="chartForm.dimensions.includes('period')" label="时间粒度">
          <el-select v-model="chartForm.group_by" placeholder="选择时间粒度">
            <el-option label="按日" value="day" />
            <el-option label="按周" value="week" />
            <el-option label="按月" value="month" />
            <el-option label="按季度" value="quarter" />
            <el-option label="按年" value="year" />
          </el-select>
        </el-form-item>

        <!-- 指标配置 -->
        <el-divider content-position="left">指标配置</el-divider>
        <div v-for="(metric, index) in chartForm.metrics" :key="index" class="metric-item">
          <el-row :gutter="10">
            <el-col :span="8">
              <el-form-item :label="index === 0 ? '指标字段' : ''" :prop="`metrics.${index}.field`">
                <el-select v-model="metric.field" placeholder="选择字段">
                  <el-option
                    v-for="m in metricOptions"
                    :key="m.field"
                    :label="m.label"
                    :value="m.field"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :label="index === 0 ? '聚合方式' : ''" :prop="`metrics.${index}.agg`">
                <el-select v-model="metric.agg" placeholder="聚合">
                  <el-option label="求和" value="sum" />
                  <el-option label="计数" value="count" />
                  <el-option label="平均" value="avg" />
                  <el-option label="最大" value="max" />
                  <el-option label="最小" value="min" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="index === 0 ? '显示名称' : ''" :prop="`metrics.${index}.alias`">
                <el-input v-model="metric.alias" placeholder="如：总金额" />
              </el-form-item>
            </el-col>
            <el-col :span="2">
              <el-form-item :label="index === 0 ? '' : ''">
                <el-button type="danger" link @click="removeMetric(index)" v-if="chartForm.metrics.length > 1">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <el-button type="primary" link @click="addMetric">
          <el-icon><Plus /></el-icon>
          添加指标
        </el-button>

        <!-- 筛选配置 -->
        <el-divider content-position="left">筛选条件（可选）</el-divider>
        <el-form-item label="订单类型">
          <el-select v-model="chartForm.filters.order_type" placeholder="全部" clearable>
            <el-option label="设计单" value="design" />
            <el-option label="大货单" value="cargo" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户等级">
          <el-select v-model="chartForm.filters.customer_level" placeholder="全部" clearable>
            <el-option label="A" value="A" />
            <el-option label="B" value="B" />
            <el-option label="C" value="C" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户类型">
          <el-select v-model="chartForm.filters.customer_type" placeholder="全部" clearable>
            <el-option label="终端" value="terminal" />
            <el-option label="品牌" value="brand" />
            <el-option label="中间商" value="intermediary" />
            <el-option label="设计公司" value="design_co" />
            <el-option label="安装公司" value="install_co" />
          </el-select>
        </el-form-item>
        <el-form-item label="新老客户">
          <el-select v-model="chartForm.filters.is_new_customer" placeholder="全部" clearable>
            <el-option label="新客首单" value="new_first" />
            <el-option label="新客返单" value="new_return" />
            <el-option label="老客户" value="old" />
          </el-select>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveChart" :loading="saving">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick, onUnmounted } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import { Plus, Refresh, Check, Edit, Delete, Rank } from '@element-plus/icons-vue'
import request from '@/utils/request'

// ==================== 类型定义 ====================
interface ChartConfig {
  id: string
  title: string
  type: 'line' | 'bar' | 'pie' | 'doughnut' | 'table'
  size: 'small' | 'medium' | 'large' | 'full'
  dimensions: string[]
  metrics: Array<{ field: string; agg: string; alias: string }>
  filters: Record<string, any>
  group_by?: string
  data?: any[]
  summary?: Record<string, number>
  loading?: boolean
  error?: boolean
}

// ==================== 响应式数据 ====================
const chartConfigs = ref<ChartConfig[]>([])
const globalFilters = reactive({
  dateRange: [] as string[],
  order_type: '',
  customer_level: ''
})

const dialogVisible = ref(false)
const isEdit = ref(false)
const editIndex = ref(-1)
const saving = ref(false)
const chartFormRef = ref()

const chartForm = reactive<ChartConfig>({
  id: '',
  title: '',
  type: 'bar',
  size: 'medium',
  dimensions: [],
  metrics: [{ field: 'amount', agg: 'sum', alias: '订单金额' }],
  filters: {},
  group_by: 'month'
})

const chartRules = {
  title: [{ required: true, message: '请输入图表标题', trigger: 'blur' }],
  type: [{ required: true, message: '请选择图表类型', trigger: 'change' }],
  dimensions: [{ required: true, message: '请选择至少一个维度', trigger: 'change', type: 'array', min: 1 }]
}

const chartTypes = [
  { type: 'line', label: '折线图', icon: 'TrendCharts' },
  { type: 'bar', label: '柱状图', icon: 'Histogram' },
  { type: 'pie', label: '饼图', icon: 'PieChart' },
  { type: 'doughnut', label: '环形图', icon: 'PieChart' },
  { type: 'table', label: '数据表', icon: 'Grid' }
]

const dimensionOptions = ref([])
const metricOptions = ref([])

const chartRefs = ref<Record<number, HTMLElement>>({})
const chartInstances = ref<Record<number, echarts.ECharts>>({})

// ==================== 生命周期 ====================
onMounted(async () => {
  await loadAnalyticsMeta()
  await loadSavedLayout()
  await refreshAllCharts()
})

onUnmounted(() => {
  // 销毁所有图表实例
  Object.values(chartInstances.value).forEach(instance => instance.dispose())
})

// ==================== 方法 ====================
async function loadAnalyticsMeta() {
  try {
    const res = await request.get('/performances/analytics/meta')
    if (res.success) {
      dimensionOptions.value = res.data.dimensions
      metricOptions.value = res.data.metrics
    }
  } catch (e) {
    console.error('加载分析元数据失败:', e)
  }
}

async function loadSavedLayout() {
  // 从localStorage加载保存的布局
  const saved = localStorage.getItem('performance_analytics_layout')
  if (saved) {
    try {
      const parsed = JSON.parse(saved)
      chartConfigs.value = parsed.map((c: any) => ({ ...c, loading: false, error: false }))
    } catch (e) {
      // 使用默认配置
      initDefaultCharts()
    }
  } else {
    initDefaultCharts()
  }
}

function initDefaultCharts() {
  // 默认创建几个示例图表
  chartConfigs.value = [
    {
      id: generateId(),
      title: '业绩趋势分析',
      type: 'line',
      size: 'full',
      dimensions: ['period'],
      metrics: [{ field: 'amount', agg: 'sum', alias: '订单金额' }],
      filters: {},
      group_by: 'month',
      loading: false,
      error: false
    },
    {
      id: generateId(),
      title: '订单类型分布',
      type: 'pie',
      size: 'medium',
      dimensions: ['order_type'],
      metrics: [{ field: 'amount', agg: 'sum', alias: '订单金额' }],
      filters: {},
      loading: false,
      error: false
    },
    {
      id: generateId(),
      title: '客户等级统计',
      type: 'bar',
      size: 'medium',
      dimensions: ['customer_level'],
      metrics: [{ field: 'amount', agg: 'sum', alias: '订单金额' }],
      filters: {},
      loading: false,
      error: false
    }
  ]
}

function generateId() {
  return 'chart_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
}

function setChartRef(el: HTMLElement | null, index: number) {
  if (el) {
    chartRefs.value[index] = el
  }
}

function getChartHeight(size?: string) {
  switch (size) {
    case 'small': return '200px'
    case 'large': return '400px'
    case 'full': return '350px'
    default: return '300px'
  }
}

// ==================== 图表操作 ====================
function showAddChartDialog() {
  isEdit.value = false
  editIndex.value = -1
  Object.assign(chartForm, {
    id: generateId(),
    title: '',
    type: 'bar',
    size: 'medium',
    dimensions: [],
    metrics: [{ field: 'amount', agg: 'sum', alias: '订单金额' }],
    filters: {},
    group_by: 'month'
  })
  dialogVisible.value = true
}

function editChart(index: number) {
  isEdit.value = true
  editIndex.value = index
  const chart = chartConfigs.value[index]
  Object.assign(chartForm, JSON.parse(JSON.stringify(chart)))
  dialogVisible.value = true
}

function addMetric() {
  chartForm.metrics.push({ field: 'amount', agg: 'sum', alias: '' })
}

function removeMetric(index: number) {
  chartForm.metrics.splice(index, 1)
}

async function saveChart() {
  const valid = await chartFormRef.value?.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const config: ChartConfig = {
      ...JSON.parse(JSON.stringify(chartForm)),
      loading: false,
      error: false
    }

    if (isEdit.value && editIndex.value >= 0) {
      // 销毁旧图表实例
      if (chartInstances.value[editIndex.value]) {
        chartInstances.value[editIndex.value].dispose()
        delete chartInstances.value[editIndex.value]
      }
      chartConfigs.value[editIndex.value] = config
    } else {
      chartConfigs.value.push(config)
    }

    dialogVisible.value = false
    
    // 立即加载数据
    await nextTick()
    const loadIndex = isEdit.value ? editIndex.value : chartConfigs.value.length - 1
    await loadChartData(loadIndex)
    
    ElMessage.success(isEdit.value ? '图表已更新' : '图表已添加')
  } finally {
    saving.value = false
  }
}

function removeChart(index: number) {
  if (chartInstances.value[index]) {
    chartInstances.value[index].dispose()
    delete chartInstances.value[index]
  }
  chartConfigs.value.splice(index, 1)
  ElMessage.success('图表已删除')
}

async function refreshChart(index: number) {
  await loadChartData(index)
}

async function refreshAllCharts() {
  for (let i = 0; i < chartConfigs.value.length; i++) {
    await loadChartData(i)
  }
}

async function loadChartData(index: number) {
  const chart = chartConfigs.value[index]
  if (!chart) return

  chart.loading = true
  chart.error = false

  try {
    const params: any = {
      dimensions: chart.dimensions,
      metrics: chart.metrics,
      filters: {
        ...chart.filters,
        start_date: globalFilters.dateRange?.[0],
        end_date: globalFilters.dateRange?.[1]
      },
      group_by: chart.group_by,
      limit: 100
    }

    // 添加全局筛选
    if (globalFilters.order_type) {
      params.filters.order_type = globalFilters.order_type
    }
    if (globalFilters.customer_level) {
      params.filters.customer_level = globalFilters.customer_level
    }

    const res = await request.post('/performances/analytics', params)
    
    if (res.success) {
      chart.data = res.data.data
      chart.summary = res.data.summary
      
      // 渲染图表
      if (chart.type !== 'table') {
        await nextTick()
        renderChart(index)
      } else {
        // 表格类型，生成列配置
        chart.tableColumns = generateTableColumns(chart)
      }
    } else {
      chart.error = true
    }
  } catch (e) {
    console.error('加载图表数据失败:', e)
    chart.error = true
  } finally {
    chart.loading = false
  }
}

function generateTableColumns(chart: ChartConfig) {
  const columns = []
  
  // 维度列
  chart.dimensions.forEach(dim => {
    const dimOption = dimensionOptions.value.find(d => d.field === dim)
    columns.push({
      prop: dim,
      label: dimOption?.label || dim,
      width: 120
    })
  })
  
  // 指标列
  chart.metrics.forEach(metric => {
    columns.push({
      prop: metric.alias || `${metric.agg}_${metric.field}`,
      label: metric.alias || `${metric.agg}_${metric.field}`,
      width: 150
    })
  })
  
  return columns
}

function renderChart(index: number) {
  const chart = chartConfigs.value[index]
  const el = chartRefs.value[index]
  
  if (!el || !chart.data) return

  // 确保容器有尺寸
  const rect = el.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) {
    // 如果容器没有尺寸，延迟重试
    setTimeout(() => renderChart(index), 100)
    return
  }

  // 销毁旧实例
  if (chartInstances.value[index]) {
    chartInstances.value[index].dispose()
  }

  // 创建新实例
  const instance = echarts.init(el)
  chartInstances.value[index] = instance

  const option = generateChartOption(chart)
  instance.setOption(option)

  // 响应式
  const resizeHandler = () => instance.resize()
  window.addEventListener('resize', resizeHandler)
}

function generateChartOption(chart: ChartConfig): echarts.EChartsOption {
  const { type, dimensions, metrics, data } = chart
  
  // 获取维度字段（非period）
  const categoryDim = dimensions.find(d => d !== 'period') || dimensions[0]
  
  // X轴数据
  const xAxisData = data?.map(item => {
    if (item.period) return item.period
    const val = item[categoryDim]
    // 转换编码为中文
    return formatDimensionValue(categoryDim, val)
  }) || []

  // 系列数据
  const series = metrics.map(metric => {
    const key = metric.alias || `${metric.agg}_${metric.field}`
    const seriesData = data?.map(item => item[key]) || []
    
    return {
      name: metric.alias || key,
      type: type === 'doughnut' ? 'pie' : type,
      data: type === 'pie' || type === 'doughnut' 
        ? xAxisData.map((name, i) => ({ name, value: seriesData[i] }))
        : seriesData,
      radius: type === 'doughnut' ? ['40%', '70%'] : undefined,
      smooth: type === 'line',
      emphasis: {
        focus: 'series'
      }
    }
  })

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: type === 'pie' || type === 'doughnut' ? 'item' : 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      bottom: 0,
      data: metrics.map(m => m.alias || `${m.agg}_${m.field}`)
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '10%',
      containLabel: true
    }
  }

  if (type === 'pie' || type === 'doughnut') {
    option.series = series
  } else {
    option.xAxis = {
      type: 'category',
      data: xAxisData,
      axisLabel: { rotate: xAxisData.length > 10 ? 45 : 0 }
    }
    option.yAxis = {
      type: 'value',
      axisLabel: {
        formatter: (value: number) => {
          if (value >= 10000) return (value / 10000).toFixed(1) + '万'
          return value.toString()
        }
      }
    }
    option.series = series
  }

  return option
}

function formatDimensionValue(field: string, value: string): string {
  const dimOption = dimensionOptions.value.find(d => d.field === field)
  if (dimOption?.options) {
    const opt = dimOption.options.find(o => o.value === value)
    return opt?.label || value
  }
  return value
}

function formatSummaryLabel(key: string): string {
  const labels: Record<string, string> = {
    total_amount: '总金额',
    total_orders: '总订单数',
    sum_amount: '总金额',
    count_id: '总订单数',
    avg_amount: '平均金额'
  }
  return labels[key] || key
}

function formatSummaryValue(key: string, value: number): string {
  if (key.includes('amount')) {
    return '¥' + value.toLocaleString()
  }
  return value.toLocaleString()
}

// ==================== 布局操作 ====================
function onDragEnd() {
  // 拖拽结束后重新渲染所有图表
  nextTick(() => {
    chartConfigs.value.forEach((_, index) => {
      if (chartConfigs.value[index].type !== 'table') {
        renderChart(index)
      }
    })
  })
}

function saveLayout() {
  const layout = chartConfigs.value.map(c => ({
    id: c.id,
    title: c.title,
    type: c.type,
    size: c.size,
    dimensions: c.dimensions,
    metrics: c.metrics,
    filters: c.filters,
    group_by: c.group_by
  }))
  localStorage.setItem('performance_analytics_layout', JSON.stringify(layout))
  ElMessage.success('布局已保存')
}

function resetLayout() {
  initDefaultCharts()
  refreshAllCharts()
  ElMessage.success('布局已重置')
}

function handleGlobalFilterChange() {
  refreshAllCharts()
}
</script>

<style scoped>
.performance-analytics {
  padding: 20px;
  min-height: 100vh;
  background: #f5f7fa;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.header-left h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.subtitle {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.header-right {
  display: flex;
  gap: 10px;
}

.filter-card {
  margin-bottom: 20px;
}

.charts-container {
  min-height: 400px;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 20px;
}

.chart-item {
  grid-column: span 6;
}

.chart-item.size-small {
  grid-column: span 3;
}

.chart-item.size-medium {
  grid-column: span 6;
}

.chart-item.size-large {
  grid-column: span 9;
}

.chart-item.size-full {
  grid-column: span 12;
}

.chart-card {
  height: 100%;
  transition: all 0.3s;
}

.chart-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #ebeef5;
}

.chart-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 16px;
  color: #303133;
}

.chart-drag-handle {
  cursor: move;
  color: #909399;
}

.chart-drag-handle:hover {
  color: #409eff;
}

.chart-actions {
  display: flex;
  gap: 5px;
}

.chart-body {
  padding: 20px;
  min-height: 200px;
}

.chart-loading {
  padding: 20px;
}

.chart-error {
  padding: 40px 20px;
}

.chart-canvas {
  width: 100%;
  min-height: 300px;
}

.chart-table {
  overflow: auto;
}

.chart-summary {
  display: flex;
  gap: 20px;
  padding: 15px 20px;
  background: #f5f7fa;
  border-top: 1px solid #ebeef5;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.summary-label {
  color: #606266;
  font-size: 13px;
}

.summary-value {
  color: #303133;
  font-weight: 600;
  font-size: 16px;
}

.metric-item {
  margin-bottom: 10px;
  padding: 15px;
  background: #f5f7fa;
  border-radius: 4px;
}

.chart-ghost {
  opacity: 0.5;
  background: #e6f7ff;
  border: 2px dashed #1890ff;
}

@media (max-width: 1200px) {
  .chart-item.size-small,
  .chart-item.size-medium,
  .chart-item.size-large {
    grid-column: span 6;
  }
}

@media (max-width: 768px) {
  .chart-item,
  .chart-item.size-small,
  .chart-item.size-medium,
  .chart-item.size-large,
  .chart-item.size-full {
    grid-column: span 12;
  }
  
  .page-header {
    flex-direction: column;
    gap: 15px;
  }
  
  .header-right {
    flex-wrap: wrap;
  }
}
</style>
