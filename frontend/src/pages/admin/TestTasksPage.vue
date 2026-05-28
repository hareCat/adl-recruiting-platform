<template>
  <div style="display:grid; grid-template-columns: 1fr 420px; gap: 16px;">
    <el-card>
      <template #header>Тестовые задания</template>

      <el-table :data="items" height="560" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="Название" min-width="220" />
        <el-table-column prop="complexityLevel" label="Сложность" width="140" />
      </el-table>
    </el-card>

    <el-card>
      <template #header>Создать</template>

      <el-form label-position="top">
        <el-form-item label="Название">
          <el-input v-model="form.title" />
        </el-form-item>

        <el-form-item label="Описание">
          <el-input v-model="form.description" type="textarea" :rows="5" />
        </el-form-item>

        <el-form-item label="Сложность">
          <el-input v-model="form.complexityLevel" placeholder="например: junior/middle/senior" />
        </el-form-item>

        <el-button type="primary" :loading="saving" style="width:100%" @click="save">
          Создать
        </el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { createTestTask, listTestTasks, type TestTaskResponse } from '@/api/testTasks'

const items = ref<TestTaskResponse[]>([])
const saving = ref(false)

const form = reactive({
  title: '',
  description: '',
  complexityLevel: '',
})

onMounted(async () => {
  try {
    items.value = await listTestTasks()
  } catch {
    ElMessage.error('Не удалось загрузить тестовые задания')
  }
})

async function save() {
  if (!form.title.trim()) {
    ElMessage.warning('Название обязательно')
    return
  }
  saving.value = true
  try {
    const created = await createTestTask({
      title: form.title,
      description: form.description || null,
      complexityLevel: form.complexityLevel || null,
    })
    items.value = [created, ...items.value]
    form.title = ''
    form.description = ''
    form.complexityLevel = ''
    ElMessage.success('Создано')
  } catch {
    ElMessage.error('Не удалось создать')
  } finally {
    saving.value = false
  }
}
</script>
