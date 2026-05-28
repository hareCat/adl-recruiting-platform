<template>
  <div style="max-width:520px;margin:80px auto;">
    <el-card>
      <template #header>Вход кандидата</template>
      <div>Токен сохранён, перенаправляю…</div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

onMounted(() => {
  const token = String(route.params.token || '')
  if (token) localStorage.setItem('candidate_token', token)
  router.replace('/candidate')
})
</script>
