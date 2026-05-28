<template>
  <el-card>
    <template #header>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
        <div>Статистика</div>

        <div style="display:flex;gap:8px;align-items:center;">
          <el-button :loading="loading" @click="load">Обновить</el-button>
        </div>
      </div>
    </template>

    <!-- Top cards -->
    <div style="display:grid;grid-template-columns:repeat(4, minmax(0, 1fr));gap:12px;margin-bottom:12px;">
      <el-card>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div style="opacity:.7;">Кандидаты</div>
          <el-tag type="info">По статусам</el-tag>
        </div>
        <div style="font-size:28px;font-weight:600;margin-top:6px;">{{ totalCandidateStatuses }}</div>
      </el-card>

      <el-card>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div style="opacity:.7;">Вакансии</div>
          <el-tag type="info">По статусам</el-tag>
        </div>
        <div style="font-size:28px;font-weight:600;margin-top:6px;">{{ totalVacancyStatuses }}</div>
      </el-card>

      <el-card>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div style="opacity:.7;">Токены</div>
          <el-tag type="danger">Просрочены</el-tag>
        </div>
        <div style="font-size:28px;font-weight:600;margin-top:6px;">{{ stats?.tokens.expired ?? 0 }}</div>
      </el-card>

      <el-card>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div style="opacity:.7;">Токены</div>
          <el-tag type="warning">≤ 3 дня</el-tag>
        </div>
        <div style="font-size:28px;font-weight:600;margin-top:6px;">{{ stats?.tokens.expiringSoon ?? 0 }}</div>
      </el-card>
    </div>

    <div style="display:grid;grid-template-columns: 1.2fr 1fr; gap:12px;">
      <!-- Candidate funnel -->
      <el-card>
        <template #header>
          <div>Воронка кандидатов по статусам</div>
        </template>

        <el-table :data="candidateRows" size="small" style="width:100%">
          <el-table-column prop="status" label="Статус" width="180" />
          <el-table-column prop="count" label="Кол-во" width="90" />
          <el-table-column label="Доля">
            <template #default="{ row }">
              <div style="display:flex;align-items:center;gap:10px;">
                <el-progress :percentage="row.percent" :stroke-width="10" />
                <div style="width:64px;text-align:right;opacity:.8;">{{ row.percent }}%</div>
              </div>
            </template>
          </el-table-column>
        </el-table>

        <div v-if="!stats" style="margin-top:10px;opacity:.7;">
          Нет данных (эндпоинт /admin/stats ещё не реализован).
        </div>
      </el-card>

      <!-- Vacancy statuses -->
      <el-card>
        <template #header>
          <div>Статусы вакансий</div>
        </template>

        <el-table :data="vacancyRows" size="small" style="width:100%">
          <el-table-column prop="status" label="Статус" width="160" />
          <el-table-column prop="count" label="Кол-во" width="90" />
          <el-table-column label="Доля">
            <template #default="{ row }">
              <div style="display:flex;align-items:center;gap:10px;">
                <el-progress :percentage="row.percent" :stroke-width="10" />
                <div style="width:64px;text-align:right;opacity:.8;">{{ row.percent }}%</div>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <div style="display:grid;grid-template-columns: 1fr 1fr; gap:12px; margin-top:12px;">
      <!-- Assignments statuses -->
      <el-card>
        <template #header>
          <div>Назначения тестов по статусам</div>
        </template>

        <el-table :data="assignmentRows" size="small" style="width:100%">
          <el-table-column prop="status" label="Статус" width="160" />
          <el-table-column prop="count" label="Кол-во" width="90" />
          <el-table-column label="Доля">
            <template #default="{ row }">
              <div style="display:flex;align-items:center;gap:10px;">
                <el-progress :percentage="row.percent" :stroke-width="10" />
                <div style="width:64px;text-align:right;opacity:.8;">{{ row.percent }}%</div>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- Planned vacancy distribution -->
      <el-card>
        <template #header>
          <div>Кандидаты по планируемой вакансии</div>
        </template>

        <el-table :data="plannedVacancyRows" size="small" style="width:100%">
          <el-table-column prop="vacancy" label="Вакансия" min-width="240" />
          <el-table-column prop="status" label="Статус вакансии" width="140" />
          <el-table-column prop="count" label="Кандидаты" width="100" />
        </el-table>
      </el-card>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getStats, type StatsResponse } from '@/api/stats'

const loading = ref(false)
const stats = ref<StatsResponse | null>(null)

onMounted(load)

async function load() {
  loading.value = true
  try {
    stats.value = await getStats()
  } catch {
    stats.value = null
    ElMessage.warning('Статистика недоступна (эндпоинт /admin/stats ещё не готов или нет прав)')
  } finally {
    loading.value = false
  }
}

function percent(count: number, total: number): number {
  if (!total) return 0
  return Math.round((count / total) * 100)
}

const totalCandidateStatuses = computed(() => {
  const rows = stats.value?.candidateStatus ?? []
  return rows.reduce((sum, r) => sum + r.count, 0)
})

const totalVacancyStatuses = computed(() => {
  const rows = stats.value?.vacancyStatus ?? []
  return rows.reduce((sum, r) => sum + r.count, 0)
})

const candidateRows = computed(() => {
  const rows = stats.value?.candidateStatus ?? []
  const total = rows.reduce((sum, r) => sum + r.count, 0)
  return rows.map(r => ({ ...r, percent: percent(r.count, total) }))
})

const vacancyRows = computed(() => {
  const rows = stats.value?.vacancyStatus ?? []
  const total = rows.reduce((sum, r) => sum + r.count, 0)
  return rows.map(r => ({ ...r, percent: percent(r.count, total) }))
})

const assignmentRows = computed(() => {
  const rows = stats.value?.assignmentStatus ?? []
  const total = rows.reduce((sum, r) => sum + r.count, 0)
  return rows.map(r => ({ ...r, percent: percent(r.count, total) }))
})

const plannedVacancyRows = computed(() => {
  const rows = stats.value?.plannedVacancy ?? []
  return rows.map(r => ({
    vacancy: `${r.title}${r.level ? ' (' + r.level + ')' : ''} [id=${r.vacancyId}]`,
    status: r.status,
    count: r.count,
  }))
})
</script>
