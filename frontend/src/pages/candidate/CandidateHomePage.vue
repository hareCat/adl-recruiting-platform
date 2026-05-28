<template>
  <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px;">
    <el-card>
      <template #header>Профиль кандидата</template>

      <div v-if="!hasToken" style="display:flex; flex-direction:column; gap:10px;">
        <div>Токен не найден. Открой ссылку вида:</div>
        <el-tag>/candidate?token=...</el-tag>
        <div style="opacity:0.75;">Или вставь токен вручную:</div>
        <el-input v-model="manualToken" placeholder="candidate access token" />
        <el-button type="primary" @click="saveManualToken">Сохранить токен</el-button>
      </div>

      <div v-else>
        <div v-if="loadingMe">Загрузка...</div>

        <el-form v-else label-position="top">
          <el-form-item label="ФИО">
            <el-input v-model="edit.fullName" />
          </el-form-item>

          <el-form-item label="Контакты">
            <el-input v-model="edit.contacts" type="textarea" :rows="3" />
          </el-form-item>

          <el-form-item label="Опыт">
            <el-input v-model="edit.experience" type="textarea" :rows="5" />
          </el-form-item>

          <el-button type="primary" :loading="savingMe" @click="saveMe">Сохранить</el-button>
        </el-form>
      </div>
    </el-card>

    <el-card>
      <template #header>Мои задания</template>

      <div v-if="!hasToken">Сначала нужен токен.</div>

      <div v-else>
        <div v-if="loadingA">Загрузка...</div>

        <el-table v-else :data="assignments" height="420" style="width:100%">
          <el-table-column prop="assignmentId" label="ID" width="90" />
          <el-table-column prop="taskTitle" label="Задание" min-width="180" />
          <el-table-column prop="status" label="Статус" width="140" />
          <el-table-column label="Открыть" width="110">
            <template #default="{ row }">
              <el-button size="small" @click="open(row.assignmentId)">Открыть</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'
import { getCandidate, updateCandidate, listCandidateAssignments, type CandidateAssignmentItemResponse } from '@/api/candidatePortal'

const route = useRoute()
const router = useRouter()

const manualToken = ref('')
const hasToken = computed(() => Boolean(localStorage.getItem('candidate_token')))

const loadingMe = ref(false)
const savingMe = ref(false)
const loadingA = ref(false)

const edit = reactive({ fullName: '', contacts: '', experience: '' })
const assignments = ref<CandidateAssignmentItemResponse[]>([])

onMounted(async () => {
  const qToken = typeof route.query.token === 'string' ? route.query.token : ''
  if (qToken) {
    localStorage.setItem('candidate_token', qToken)
    await router.replace({ path: '/candidate' })
  }

  if (!hasToken.value) return

  await loadMe()
  await loadAssignments()
})

async function loadMe() {
  loadingMe.value = true
  try {
    const me = await getCandidate()
    edit.fullName = me.fullName || ''
    edit.contacts = me.contacts || ''
    edit.experience = me.experience || ''
  } catch {
    ElMessage.error('Не удалось загрузить профиль (токен неверный/истёк?)')
  } finally {
    loadingMe.value = false
  }
}

async function loadAssignments() {
  loadingA.value = true
  try {
    assignments.value = await listCandidateAssignments()
  } catch {
    ElMessage.error('Не удалось загрузить задания')
  } finally {
    loadingA.value = false
  }
}

async function saveMe() {
  savingMe.value = true
  try {
    await updateCandidate({
      fullName: edit.fullName || null,
      contacts: edit.contacts || null,
      experience: edit.experience || null,
    })
    ElMessage.success('Сохранено')
  } catch {
    ElMessage.error('Не удалось сохранить')
  } finally {
    savingMe.value = false
  }
}

function open(id: number) {
  router.push(`/candidate/assignments/${id}`)
}

function saveManualToken() {
  if (!manualToken.value.trim()) {
    ElMessage.warning('Вставь токен')
    return
  }
  localStorage.setItem('candidate_token', manualToken.value.trim())
  manualToken.value = ''
  router.go(0)
}
</script>
