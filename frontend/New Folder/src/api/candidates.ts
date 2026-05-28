import { http } from '@/api/http'

export type CandidateResponse = {
    id: number
    tokenExpiresAt: string | null
    fullName: string
    contacts: string | null
    experience: string | null
    status: string | null
    plannedVacancyId: number | null
    telegramInviteLink: string | null
}

export type CreateCandidateRequest = {
    fullName: string
    contacts?: string | null
    experience?: string | null
    plannedVacancyId?: number | null
}

export async function listCandidates(): Promise<CandidateResponse[]> {
    const { data } = await http.get<CandidateResponse[]>('/admin/candidates')
    return data
}

export async function getCandidate(id: number): Promise<CandidateResponse> {
    const { data } = await http.get<CandidateResponse>(`/admin/candidates/${id}`)
    return data
}

export async function changeCandidateStatus(id: number, status: string): Promise<CandidateResponse> {
    const { data } = await http.patch<CandidateResponse>(`/admin/candidates/${id}/status`, { status })
    return data
}

export async function createCandidate(req: CreateCandidateRequest): Promise<CandidateResponse> {
    const { data } = await http.post<CandidateResponse>('/admin/candidates', {
        fullName: req.fullName,
        contacts: req.contacts ?? null,
        experience: req.experience ?? null,
        plannedVacancyId: req.plannedVacancyId ?? null,
    })
    return data
}
