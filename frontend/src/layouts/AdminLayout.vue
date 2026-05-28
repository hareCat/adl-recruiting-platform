<template>
  <el-container style="min-height: 100vh;">
    <el-aside width="220px" style="border-right: 1px solid #eee;">
      <div style="padding: 16px; font-weight: 600;">Recruiting</div>

      <el-menu :default-active="active" router>
        <el-menu-item index="/admin">Главная</el-menu-item>
        <el-menu-item index="/admin/candidates">Кандидаты</el-menu-item>
        <el-menu-item index="/admin/test-tasks">Тестовые задания</el-menu-item>
        <el-menu-item index="/admin/assignments">Назначения</el-menu-item>
        <el-menu-item index="/admin/reviews">Отзывы</el-menu-item>
        <el-menu-item index="/admin/vacancies">Вакансии</el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header style="display:flex;justify-content:flex-end;align-items:center;gap:12px;">
        <div style="display:flex; align-items:center; gap: 10px;">
          <span v-if="auth.user" style="opacity:.8;">
            {{ auth.user.fullName }} ({{ auth.user.role }})
          </span>
          <el-button size="small" @click="logout">Выход</el-button>

        </div>
      </el-header>

      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const active = computed(() => route.path)

function logout() {
  auth.logout()
  router.push('/login')
}
</script>
