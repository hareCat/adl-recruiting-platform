<template>
  <el-card>
    <template #header>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
        <div>Отзывы по кандидату</div>

        <div style="display:flex;gap:8px;align-items:center;">
          <el-input v-model.number="candidateId" placeholder="Candidate ID" style="width:160px;" />
          <el-button @click="load">Загрузить</el-button>
          <el-button type="primary" :disabled="!candidateId" @click="openCreateDialog">
            Добавить отзыв
          </el-button>
        </div>
      </div>
    </template>

    <el-table :data="items" height="560" style="width:100%">
      <el-table-column prop="id" label="ID" width="80" />

      <el-table-column label="Reviewer" width="260">
        <template #default="{ row }">
          {{ row.reviewerName }}
          <span v-if="row.reviewerRole"> ({{ row.reviewerRole }})</span>
          <span style="opacity:.7;"> (id={{ row.reviewerId }})</span>
        </template>
      </el-table-column>

      <el-table-column prop="decision" label="Decision" width="160" />
      <el-table-column prop="score" label="Score" width="90" />
      <el-table-column prop="recommendedVacancyId" label="Vacancy" width="110" />

      <el-table-column label="Created" width="190">
        <template #default="{ row }">
          {{ row.createdAt ? new Date(row.createdAt).toLocaleString() : '---' }}
        </template>
      </el-table-column>

      <el-table-column label="Комментарий">
        <template #default="{ row }">
          <div style="white-space:pre-wrap;">{{ row.comment || '---' }}</div>
        </template>
      </el-table-column>
    </el-table>
  </el-card>

  <el-dialog v-model="openCreate" title="Добавить отзыв" width="620px">
    <el-form label-position="top" @submit.prevent>
      <el-form-item label="Decision">
        <el-select v-model="form.decision" style="width:100%">
          <el-option label="RECOMMEND" value="RECOMMEND" />
          <el-option label="NOT_RECOMMEND" value="NOT_RECOMMEND" />
          <el-option label="INVITE" value="INVITE" />
          <el-option label="REJECT" value="REJECT" />
          <el-option label="PAUSE" value="PAUSE" />
        </el-select>
      </el-form-item>

      <el-form-item label="Score (0-100, опционально)">
        <el-input v-model="form.scoreRaw" placeholder="Напр. 80" />
      </el-form-item>

      <el-form-item label="Рекомендуемая вакансия (опционально)">
        <el-select
            v-model="form.recommendedVacancyId"
            clearable
            filterable
            placeholder="Выбрать вакансию"
            style="width:100%"
        >
          <el-option
              v-for="v in activeVacancies"
              :key="v.id"
              :label="vacancyLabel(v)"
              :value="v.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="Comment">
        <el-input v-model="form.comment" type="textarea" :rows="6" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="openCreate = false">Отмена</el-button>
      <el-button type="primary" :loading="creating" @click="create">Сохранить</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRoute } from 'vue-router'
import { createReview, listReviews, type ReviewResponseDto } from '@/api/reviews'
import { listVacancies, type VacancyResponse } from '@/api/vacancies'

const route = useRoute()

const candidateId = ref<number | null>(null)
const items = ref<ReviewResponseDto[]>([])

const vacancies = ref<VacancyResponse[]>([])
const activeVacancies = ref<VacancyResponse[]>([])

const openCreate = ref(false)
const creating = ref(false)

const form = reactive({
  decision: 'PAUSE',
  comment: '',
  scoreRaw: '',
  recommendedVacancyId: null as number | null,
})

function vacancyLabel(v: VacancyResponse) {
  return v.level ? `${v.title} (${v.level})` : v.title
}

async function loadVacancies() {
  try {
    const all = await listVacancies()
    vacancies.value = all
    activeVacancies.value = all.filter(v => v.status === 'OPEN')
  } catch {
    ElMessage.error('Не удалось загрузить вакансии')
    vacancies.value = []
    activeVacancies.value = []
  }
}

async function openCreateDialog() {
  if (!candidateId.value) return
  await loadVacancies()
  openCreate.value = true
}

onMounted(async () => {
  const q = Number(route.query.candidateId)
  if (!Number.isNaN(q) && q > 0) candidateId.value = q

  if (candidateId.value) await load()
})

async function load() {
  if (!candidateId.value) {
    ElMessage.warning('Введи candidateId')
    return
  }
  try {
    items.value = await listReviews(candidateId.value)
  } catch {
    ElMessage.error('Не удалось загрузить отзывы (проверь права/ID)')
  }
}

async function create() {
  if (!candidateId.value) return
  if (!form.decision) {
    ElMessage.warning('Выбери decision')
    return
  }

  const scoreRaw = form.scoreRaw.trim()
  const score = scoreRaw ? Number(scoreRaw) : null
  if (score !== null && Number.isNaN(score)) {
    ElMessage.warning('score должен быть числом')
    return
  }

  creating.value = true
  try {
    await createReview({
      candidateId: candidateId.value,
      decision: form.decision,
      comment: form.comment || null,
      recommendedVacancyId: form.recommendedVacancyId,
      score: score,
    })

    openCreate.value = false
    form.comment = ''
    form.recommendedVacancyId = null
    form.scoreRaw = ''
    ElMessage.success('Отзыв добавлен')

    await load()
  } catch {
    ElMessage.error('Не удалось добавить отзыв')
  } finally {
    creating.value = false
  }
}
</script>
