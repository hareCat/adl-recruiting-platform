import { http } from '@/api/http'

export type TestTaskResponse = {
    id: number
    title: string
    description: string | null
    complexityLevel: string | null
}

export type CreateTestTaskRequest = {
    title: string
    description?: string | null
    complexityLevel?: string | null
}

export async function listTestTasks(): Promise<TestTaskResponse[]> {
    const { data } = await http.get<TestTaskResponse[]>('/admin/test-tasks')
    return data
}

export async function createTestTask(req: CreateTestTaskRequest): Promise<TestTaskResponse> {
    const { data } = await http.post<TestTaskResponse>('/admin/test-tasks', req)
    return data
}
