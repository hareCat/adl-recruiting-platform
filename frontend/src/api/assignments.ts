import { http } from '@/api/http'

export type AssignmentResponse = {
    id: number
    candidateId: number
    taskId: number
    assignedByName: string
    status: string
    solutionLink: string | null
    solutionText: string | null
}

export type CreateAssignmentRequest = {
    candidateId: number
    taskId: number
}

export async function listAssignments(candidateId: number): Promise<AssignmentResponse[]> {
    const { data } = await http.get<AssignmentResponse[]>('/admin/assignments', { params: { candidateId } })
    return data
}

export async function createAssignment(req: CreateAssignmentRequest): Promise<AssignmentResponse> {
    const { data } = await http.post<AssignmentResponse>('/admin/assignments', req)
    return data
}

export async function markReviewed(id: number): Promise<AssignmentResponse> {
    const { data } = await http.patch<AssignmentResponse>(`/admin/assignments/${id}/reviewed`)
    return data
}
