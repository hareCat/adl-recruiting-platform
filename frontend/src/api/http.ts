import axios from 'axios'

export const http = axios.create({
    baseURL: '/api/v1',
})

http.interceptors.request.use((config) => {
    const token = localStorage.getItem('staff_jwt')
    if (token) {
        config.headers = config.headers ?? {}
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})
