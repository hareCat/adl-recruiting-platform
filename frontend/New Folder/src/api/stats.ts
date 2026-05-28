import { http } from '@/api/http'

export type CountRow = { status: string; count: number }

export type PlannedVacancyRow = {
    vacancyId: number
    title: string
    level: string | null
    status: string
    count: number
}

export type StatsResponse = {
    candidateStatus: CountRow[]
    vacancyStatus: CountRow[]
    assignmentStatus: CountRow[]
    plannedVacancy: PlannedVacancyRow[]
    tokens: { expired: number; expiringSoon: number }
}

export async function getStats(): Promise<StatsResponse> {
    const { data } = await http.get<StatsResponse>('/admin/stats')
    return data
}
