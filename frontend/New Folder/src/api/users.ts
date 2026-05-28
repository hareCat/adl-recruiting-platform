import { http } from '@/api/http'

export type UserResponse = {
    id: number
    login: string
    role: string
    fullName: string | null
}

export async function listUsers(): Promise<UserResponse[]> {
    const { data } = await http.get<UserResponse[]>('/admin/users')
    return data
}
