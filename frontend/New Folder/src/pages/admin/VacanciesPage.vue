<template>
  <el-card>
    <template #header>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>Вакансии</div>
        <el-button type="primary" @click="openCreate">Создать</el-button>
      </div>
    </template>

    <el-table :data="items" height="560" style="width:100%">
      <el-table-column prop="id" label="ID" width="90"/>
      <el-table-column prop="title" label="Название" min-width="240"/>
      <el-table-column prop="level" label="Level" width="140"/>
      <el-table-column prop="status" label="Status" width="160"/>

      <el-table-column label="Действия" width="280">
        <template #default="{ row }">
          <el-button size="small" @click="openEdit(row)">Редактировать</el-button>

          <el-dropdown trigger="click" @command="(s) => quickStatus(row, s)">
            <el-button size="small">
              Статус
              <el-icon style="margin-left:6px;">
                <arrow-down/>
              </el-icon>
            </el-button>

            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-for="s in statusOptions" :key="s" :command="s">
                  {{ s }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
      </el-table-column>
    </el-table>
  </el-card>

  <el-dialog v-model="dialogOpen" :title="dialogTitle" width="680px">
    <el-form label-position="top" @submit.prevent>
      <el-form-item label="Title">
        <el-input v-model="form.title" maxlength="255" show-word-limit/>
      </el-form-item>

      <el-form-item label="Level (опционально)">
        <el-input v-model="form.level" maxlength="100" show-word-limit/>
      </el-form-item>

      <el-form-item label="Status">
        <el-select v-model="form.status" style="width:100%">
          <el-option v-for="s in statusOptions" :key="s" :label="s" :value="s"/>
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="dialogOpen = false">Отмена</el-button>
      <el-button type="primary" :loading="saving" @click="save">Сохранить</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import {onMounted, reactive, ref} from 'vue'
import {ElMessage} from 'element-plus'
import {ArrowDown} from '@element-plus/icons-vue'
import {
  listVacancies,
  createVacancy,
  updateVacancy,
  changeVacancyStatus,
  type VacancyResponse,
} from '@/api/vacancies'

const items = ref<VacancyResponse[]>([])

const statusOptions = [
  'OPEN',
  'CLOSED',
  'DRAFT',
  'ON_HOLD',
] as const

const dialogOpen = ref(false)
const dialogTitle = ref('')
const saving = ref(false)
const editingId = ref<number | null>(null)

const form = reactive({
  title: '',
  level: '',
  status: statusOptions[0] as string,
})

onMounted(load)

async function load() {
  try {
    items.value = await listVacancies()
  } catch {
    ElMessage.error('Не удалось загрузить вакансии')
  }
}

function openCreate() {
  dialogTitle.value = 'Создать вакансию'
  editingId.value = null
  form.title = ''
  form.level = ''
  form.status = statusOptions[0]
  dialogOpen.value = true
}

function openEdit(v: VacancyResponse) {
  dialogTitle.value = `Редактирование (id=${v.id})`
  editingId.value = v.id
  form.title = v.title
  form.level = v.level || ''
  form.status = v.status
  dialogOpen.value = true
}

async function save() {
  const title = form.title.trim()
  const level = form.level.trim()

  if (!title) {
    ElMessage.warning('Title обязателен')
    return
  }

  saving.value = true
  try {
    if (editingId.value == null) {
      await createVacancy({
        title,
        level: level ? level : null,
        status: form.status,
      })
      ElMessage.success('Вакансия создана')
    } else {
      await updateVacancy(editingId.value, {
        title,
        level: level ? level : null,
        status: form.status,
      })
      ElMessage.success('Вакансия сохранена')
    }

    dialogOpen.value = false
    await load()
  } catch {
    ElMessage.error('Не удалось сохранить вакансию')
  } finally {
    saving.value = false
  }
}

async function quickStatus(v: VacancyResponse, status: string) {
  try {
    const updated = await changeVacancyStatus(v.id, status)
    const idx = items.value.findIndex(x => x.id === updated.id)
    if (idx >= 0) items.value[idx] = updated
    ElMessage.success('Статус обновлён')
  } catch {
    ElMessage.error('Не удалось обновить статус')
  }
}
</script>
