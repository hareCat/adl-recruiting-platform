import { candidateHttp } from '@/api/candidateHttp'

export type CandidateSelfResponse = {
    id: number
    fullName: string
    contacts: string | null
    experience: string | null
    status: string | null
    plannedVacancyId: number | null
}

export type UpdateCandidateSelfRequest = {
    fullName?: string | null
    contacts?: string | null
    experience?: string | null
}

export type CandidateAssignmentItemResponse = {
    assignmentId: number
    status: string
    taskId: number
    taskTitle: string
    complexityLevel: string | null
}

export type CandidateAssignmentDetailsResponse = {
    assignmentId: number
    status: string
    solutionLink: string | null
    solutionText: string | null
    taskId: number
    taskTitle: string
    taskDescription: string | null
    complexityLevel: string | null
}

export type SubmitSolutionRequest = {
    solutionText?: string | null
    solutionLink?: string | null
}

export async function getCandidate(): Promise<CandidateSelfResponse> {
    const { data } = await candidateHttp.get<CandidateSelfResponse>('/candidate')
    return data
}

export async function updateCandidate(req: UpdateCandidateSelfRequest): Promise<CandidateSelfResponse> {
    const { data } = await candidateHttp.patch<CandidateSelfResponse>('/candidate', req)
    return data
}

export async function listCandidateAssignments(): Promise<CandidateAssignmentItemResponse[]> {
    const { data } = await candidateHttp.get<CandidateAssignmentItemResponse[]>('/candidate/assignments')
    return data
}

export async function getCandidateAssignment(id: number): Promise<CandidateAssignmentDetailsResponse> {
    const { data } = await candidateHttp.get<CandidateAssignmentDetailsResponse>(`/candidate/assignments/${id}`)
    return data
}

export async function submitMCandidateAssignment(
    id: number,
    req: SubmitSolutionRequest
): Promise<CandidateAssignmentDetailsResponse> {
    const { data } = await candidateHttp.patch<CandidateAssignmentDetailsResponse>(
        `/candidate/assignments/${id}/submit`,
        req
    )
    return data
}
