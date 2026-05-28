<template>
  <div style="display:grid; grid-template-columns: 1fr 420px; gap: 16px;">
    <el-card>
      <template #header>
        <div style="display:flex; justify-content:space-between; align-items:center; gap: 12px;">
          <div>Кандидаты</div>

          <div style="display:flex; gap: 8px; align-items:center;">
            <el-input v-model="q" placeholder="Поиск по ФИО" clearable style="width: 260px;" />
            <el-button type="primary" @click="openCreate = true">Создать</el-button>
          </div>
        </div>
      </template>

      <el-table
          :data="filtered"
          style="width: 100%"
          height="560"
          highlight-current-row
          @current-change="onSelect"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="fullName" label="ФИО" min-width="200" />
        <el-table-column prop="status" label="Статус" width="150" />
        <el-table-column prop="plannedVacancyId" label="Вакансия ID" width="120" />
        <el-table-column label="Ссылка до" width="170">
          <template #default="{ row }">
            {{ formatDt(row.tokenExpiresAt) }}
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card>
      <template #header>Карточка кандидата</template>

      <div v-if="loadingCard">Загрузка...</div>

      <template v-else-if="selected">
        <div style="display:flex; flex-direction:column; gap: 10px;">
          <div><b>ID:</b> {{ selected.id }}</div>
          <div><b>ФИО:</b> {{ selected.fullName }}</div>
          <div><b>Статус:</b> {{ selected.status || '---' }}</div>
          <div><b>Вакансия ID:</b> {{ selected.plannedVacancyId ?? '---' }}</div>
          <div><b>Токен до:</b> {{ formatDt(selected?.tokenExpiresAt) }}</div>

          <el-divider />

          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap: 8px;">
              <b>Пригласительная ссылка (Telegram)</b>

              <!-- чтобы кнопки были одинаковые -->
              <el-button-group>
                <el-button
                    size="small"
                    :disabled="!selected.telegramInviteLink"
                    @click="copyInviteLink"
                >
                  Скопировать
                </el-button>

                <el-button
                    size="small"
                    @click="$router.push({ path: '/admin/assignments', query: { candidateId: selected.id } })"
                >
                  Назначения
                </el-button>

                <el-button size="small" @click="openReviews">Отзывы</el-button>
              </el-button-group>
            </div>

            <el-input :model-value="selected.telegramInviteLink ?? ''" readonly />
          </div>


          <div>
            <b>Контакты</b>
            <el-input :model-value="selected.contacts ?? ''" type="textarea" :rows="3" readonly />
          </div>

          <div>
            <b>Опыт</b>
            <el-input :model-value="selected.experience ?? ''" type="textarea" :rows="5" readonly />
          </div>

          <el-divider />

          <div>
            <b>Сменить статус</b>
            <div style="display:flex; gap: 8px; margin-top: 6px;">
              <el-select v-model="statusToSet" placeholder="Выбери статус" style="flex:1;">
                <el-option v-for="s in STATUSES" :key="s" :label="s" :value="s" />
              </el-select>
              <el-button :loading="savingStatus" type="primary" @click="applyStatus">Применить</el-button>
            </div>
          </div>
        </div>
      </template>

      <div v-else>Выбери кандидата в таблице</div>
    </el-card>

    <!-- Диалог создания кандидата -->
    <el-dialog v-model="openCreate" title="Создать кандидата" width="560px">
      <el-form label-position="top" :model="createForm">
        <el-form-item label="ФИО">
          <el-input v-model="createForm.fullName" />
        </el-form-item>

        <el-form-item label="Контакты (телефон/email/telegram)">
          <el-input v-model="createForm.contacts" type="textarea" :rows="3" />
        </el-form-item>

        <el-form-item label="Опыт">
          <el-input v-model="createForm.experience" type="textarea" :rows="4" />
        </el-form-item>

        <el-form-item label="Планируемая вакансия">
          <el-select v-model="createForm.plannedVacancyId" clearable placeholder="не выбрано" style="width: 100%;">
            <el-option v-for="v in vacancies" :key="v.id" :label="`${v.title} (id=${v.id})`" :value="v.id" />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="openCreate = false">Отмена</el-button>
        <el-button type="primary" :loading="creating" @click="doCreate">Создать</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { CandidateResponse } from '@/api/candidates'
import { changeCandidateStatus, createCandidate, getCandidate, listCandidates } from '@/api/candidates'
import type { VacancyResponse } from '@/api/vacancies'
import { listVacancies } from '@/api/vacancies'
import { useRouter } from 'vue-router'

const router = useRouter()

const STATUSES = [
  'new','test_sent','test_received','tech_review','pm_review','director_review','invited','rejected','paused'
] as const

const items = ref<CandidateResponse[]>([])
const q = ref('')

const selected = ref<CandidateResponse | null>(null)
const loadingCard = ref(false)

const statusToSet = ref<string>('')
const savingStatus = ref(false)

const openCreate = ref(false)
const creating = ref(false)
const vacancies = ref<VacancyResponse[]>([])

const createForm = reactive({
  fullName: '',
  contacts: '',
  experience: '',
  plannedVacancyId: null as number | null,
})

const filtered = computed(() => {
  const s = q.value.trim().toLowerCase()
  if (!s) return items.value
  return items.value.filter(x => (x.fullName || '').toLowerCase().includes(s))
})

onMounted(async () => {
  try {
    items.value = await listCandidates()
  } catch {
    ElMessage.error('Не удалось загрузить кандидатов')
  }

  try {
    vacancies.value = await listVacancies()
  } catch {}
})

async function onSelect(row: CandidateResponse | undefined) {
  if (!row) return
  loadingCard.value = true
  try {
    selected.value = await getCandidate(row.id)
    statusToSet.value = selected.value.status || ''
  } catch {
    ElMessage.error('Не удалось загрузить карточку')
  } finally {
    loadingCard.value = false
  }
}

async function applyStatus() {
  if (!selected.value) return
  if (!statusToSet.value) {
    ElMessage.warning('Выбери статус')
    return
  }
  savingStatus.value = true
  try {
    const updated = await changeCandidateStatus(selected.value.id, statusToSet.value)
    selected.value = updated
    const idx = items.value.findIndex(x => x.id === updated.id)
    if (idx >= 0) items.value[idx] = updated
    ElMessage.success('Статус обновлён')
  } catch {
    ElMessage.error('Не удалось обновить статус (проверь права/значение)')
  } finally {
    savingStatus.value = false
  }
}

async function copyInviteLink() {
  if (!selected.value) return
  const link = selected.value.telegramInviteLink
  if (!link) {
    ElMessage.warning('Ссылка не сформирована')
    return
  }
  await navigator.clipboard.writeText(link)
  ElMessage.success('Ссылка скопирована')
}


function openReviews() {
  if (!selected.value) return
  router.push(`/admin/reviews?candidateId=${selected.value.id}`)
}

async function doCreate() {
  if (!createForm.fullName.trim()) {
    ElMessage.warning('ФИО обязательно')
    return
  }
  creating.value = true
  try {
    const created = await createCandidate({
      fullName: createForm.fullName,
      contacts: createForm.contacts || null,
      experience: createForm.experience || null,
      plannedVacancyId: createForm.plannedVacancyId,
    })
    items.value = [created, ...items.value]
    openCreate.value = false
    ElMessage.success('Кандидат создан')
  } catch {
    ElMessage.error('Не удалось создать (возможно, нужна роль DIRECTOR)')
  } finally {
    creating.value = false
  }
}

function formatDt(v?: string | null) {
  if (!v) return '---'
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return v // если вдруг пришло не ISO
  return d.toLocaleString('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

</script>
