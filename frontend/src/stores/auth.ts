import { defineStore } from 'pinia'
import { http } from '@/api/http'

type LoginResponse = { token: string; fullName: string; role: string }

export const useAuthStore = defineStore('auth', {
    state: () => ({
        token: localStorage.getItem('staff_jwt') || '',
        user: (localStorage.getItem('staff_user')
            ? JSON.parse(localStorage.getItem('staff_user') as string)
            : null) as { fullName: string; role: string } | null,
    }),
    getters: {
        isAuthed: (s) => Boolean(s.token),
    },
    actions: {
        async login(login: string, password: string) {
            const { data } = await http.post<LoginResponse>('/public/auth/login', { login, password })
            this.token = data.token
            localStorage.setItem('staff_jwt', this.token)
            this.user = { fullName: data.fullName, role: data.role }
            localStorage.setItem('staff_user', JSON.stringify(this.user))
        },
        logout() {
            this.token = ''
            this.user = null
            localStorage.removeItem('staff_jwt')
            localStorage.removeItem('staff_user')
        },
    },
})
