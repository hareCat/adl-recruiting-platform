<template>
  <div style="max-width: 360px; margin: 80px auto;">
    <el-card>
      <template #header>Вход (сотрудник)</template>

      <el-form :model="form" @submit.prevent>
        <el-form-item label="Логин">
          <el-input v-model="form.login" />
        </el-form-item>

        <el-form-item label="Пароль">
          <el-input v-model="form.password" type="password" />
        </el-form-item>

        <el-button type="primary" style="width: 100%" :loading="loading" @click="onLogin">
          Войти
        </el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const loading = ref(false)
const form = reactive({ login: '', password: '' })

async function onLogin() {
  loading.value = true
  try {
    await auth.login(form.login, form.password)
    await router.push('/admin')
  } catch {
    ElMessage.error('Не удалось войти (проверь логин/пароль)')
  } finally {
    loading.value = false
  }
}
</script>
