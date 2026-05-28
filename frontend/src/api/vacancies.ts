import { http } from '@/api/http'

export type VacancyResponse = {
    id: number
    title: string
    level: string | null
    status: string
}

export type CreateVacancyRequest = {
    title: string
    level?: string | null
}

export type UpdateVacancyRequest = {
    title: string
    level?: string | null
    status: string
}

export async function listVacancies(): Promise<VacancyResponse[]> {
    const { data } = await http.get<VacancyResponse[]>('/admin/vacancies')
    return data
}

export async function createVacancy(req: CreateVacancyRequest): Promise<VacancyResponse> {
    const { data } = await http.post<VacancyResponse>('/admin/vacancies', {
        title: req.title,
        level: req.level ?? null,
    })
    return data
}

export async function updateVacancy(id: number, req: UpdateVacancyRequest): Promise<VacancyResponse> {
    const { data } = await http.put<VacancyResponse>(`/admin/vacancies/${id}`, {
        title: req.title,
        level: req.level ?? null,
        status: req.status,
    })
    return data
}

export async function changeVacancyStatus(id: number, status: string): Promise<VacancyResponse> {
    const { data } = await http.patch<VacancyResponse>(`/admin/vacancies/${id}/status`, { status })
    return data
}
