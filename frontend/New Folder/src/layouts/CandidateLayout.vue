<template>
  <el-container style="min-height: 100vh;">
    <el-header style="display:flex;justify-content:space-between;align-items:center;">
      <div style="font-weight:600;">Портал кандидата</div>
      <el-button @click="logout">Выйти</el-button>
    </el-header>

    <el-main>
      <router-view />
    </el-main>
  </el-container>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function logout() {
  localStorage.removeItem('candidate_token')
  router.push('/login')
}
</script>
