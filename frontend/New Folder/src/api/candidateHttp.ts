import axios from 'axios'

export const candidateHttp = axios.create({
    baseURL: '/api/v1',
})

candidateHttp.interceptors.request.use((config) => {
    const token = localStorage.getItem('candidate_token')
    if (token) {
        config.headers = config.headers ?? {}
        config.headers['X-Candidate-Token'] = token
    }
    return config
})
