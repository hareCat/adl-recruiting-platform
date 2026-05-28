<template>
  <el-card>
    <template #header>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
        <div>Назначения тестов</div>

        <div style="display:flex; gap:8px; align-items:center;">
          <el-input v-model.number="candidateId" placeholder="Candidate ID" style="width: 160px;" />
          <el-button @click="load">Загрузить</el-button>
          <el-button type="primary" :disabled="!candidateId" @click="openCreate=true">Назначить</el-button>
        </div>
      </div>
    </template>

    <el-table :data="items" height="560" style="width:100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="taskId" label="Task ID" width="110" />
      <el-table-column prop="status" label="Статус" width="160" />
      <el-table-column prop="assignedByName" label="Assigned by" width="140" />
      <el-table-column label="Решение">
        <template #default="{ row }">
          <div v-if="row.solutionLink">link: {{ row.solutionLink }}</div>
          <div v-if="row.solutionText">text: {{ (row.solutionText || '').slice(0, 60) }}...</div>
          <div v-if="!row.solutionLink && !row.solutionText">---</div>
        </template>
      </el-table-column>
      <el-table-column label="Действия" width="140">
        <template #default="{ row }">
          <el-button
              size="small"
              :disabled="row.status !== 'SUBMITTED'"
              @click="reviewed(row)"
          >
            Reviewed
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>

  <el-dialog v-model="openCreate" title="Назначить тест" width="560px">
    <el-form label-position="top">
      <el-form-item label="Test task">
        <el-select v-model="createForm.taskId" filterable style="width: 100%;">
          <el-option v-for="t in tasks" :key="t.id" :label="`${t.title} (id=${t.id})`" :value="t.id" />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="openCreate=false">Отмена</el-button>
      <el-button type="primary" :loading="creating" @click="doCreate">Назначить</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { listAssignments, createAssignment, markReviewed, type AssignmentResponse } from '@/api/assignments'
import { listTestTasks, type TestTaskResponse } from '@/api/testTasks'
import { useRoute } from 'vue-router'

const route = useRoute()

const candidateId = ref<number | null>(null)
const items = ref<AssignmentResponse[]>([])

const tasks = ref<TestTaskResponse[]>([])

const openCreate = ref(false)
const creating = ref(false)

const createForm = reactive({
  taskId: null as number | null,
})

onMounted(async () => {
  const q = Number(route.query.candidateId)
  if (!Number.isNaN(q) && q > 0) candidateId.value = q

  try { tasks.value = await listTestTasks() } catch {}

  if (candidateId.value) await load()
})

async function load() {
  if (!candidateId.value) {
    ElMessage.warning('Введи candidateId')
    return
  }
  try {
    items.value = await listAssignments(candidateId.value)
  } catch {
    ElMessage.error('Не удалось загрузить назначения (проверь candidateId/права)')
  }
}

async function doCreate() {
  if (!candidateId.value || !createForm.taskId) {
    ElMessage.warning('Заполни все поля')
    return
  }
  creating.value = true
  try {
    const created = await createAssignment({
      candidateId: candidateId.value,
      taskId: createForm.taskId,
    })
    items.value = [created, ...items.value]
    openCreate.value = false
    createForm.taskId = null
    ElMessage.success('Назначено')
  } catch {
    ElMessage.error('Не удалось назначить (проверь права)')
  } finally {
    creating.value = false
  }
}

async function reviewed(row: AssignmentResponse) {
  try {
    const updated = await markReviewed(row.id)
    const idx = items.value.findIndex(x => x.id === updated.id)
    if (idx >= 0) items.value[idx] = updated
    ElMessage.success('Отмечено как reviewed')
  } catch {
    ElMessage.error('Не удалось отметить reviewed')
  }
}
</script>
