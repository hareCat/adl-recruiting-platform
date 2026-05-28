<template>
  <el-card>
    <template #header>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>Задание</div>
        <el-button @click="$router.push('/candidate')">Назад</el-button>
      </div>
    </template>

    <div v-if="loading">Загрузка...</div>

    <template v-else-if="a">
      <h2 style="margin:0 0 8px 0;">{{ a.taskTitle }}</h2>
      <div style="margin-bottom:10px;"><b>Статус:</b> {{ a.status }}</div>

      <el-card style="margin-bottom:16px;">
        <template #header>Описание</template>
        <div style="white-space:pre-wrap;">{{ a.taskDescription || '---' }}</div>
      </el-card>

      <el-form label-position="top">
        <el-form-item label="Solution link (если есть)">
          <el-input v-model="form.solutionLink" />
        </el-form-item>

        <el-form-item label="Solution text (если без ссылки)">
          <el-input v-model="form.solutionText" type="textarea" :rows="8" />
        </el-form-item>

        <el-button type="primary" :loading="submitting" @click="submit">
          Отправить решение
        </el-button>
      </el-form>
    </template>

    <div v-else>Не найдено</div>
  </el-card>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRoute } from 'vue-router'
import { getCandidateAssignment, submitMCandidateAssignment, type CandidateAssignmentDetailsResponse } from '@/api/candidatePortal'

const route = useRoute()
const id = Number(route.params.id)

const loading = ref(false)
const submitting = ref(false)
const a = ref<CandidateAssignmentDetailsResponse | null>(null)

const form = reactive({ solutionLink: '', solutionText: '' })

onMounted(async () => {
  loading.value = true
  try {
    a.value = await getCandidateAssignment(id)
    form.solutionLink = a.value.solutionLink || ''
    form.solutionText = a.value.solutionText || ''
  } catch {
    ElMessage.error('Не удалось загрузить задание')
  } finally {
    loading.value = false
  }
})

async function submit() {
  if (!form.solutionLink.trim() && !form.solutionText.trim()) {
    ElMessage.warning('Заполни ссылку или текст решения')
    return
  }

  submitting.value = true
  try {
    a.value = await submitMCandidateAssignment(id, {
      solutionLink: form.solutionLink || null,
      solutionText: form.solutionText || null,
    })
    ElMessage.success('Решение отправлено')
  } catch {
    ElMessage.error('Не удалось отправить решение')
  } finally {
    submitting.value = false
  }
}
</script>
