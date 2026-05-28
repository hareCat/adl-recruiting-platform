import { http } from '@/api/http'

export type ReviewResponse = {
    id: number
    candidateId: number
    reviewerId: number
    reviewerName: string
    reviewerRole: string | null
    recommendedVacancyId: number | null
    score: number | null
    decision: string
    comment: string | null
    createdAt: string
}

export type CreateReviewRequest = {
    candidateId: number
    recommendedVacancyId?: number | null
    score?: number | null
    decision: string
    comment?: string | null
}

export async function listReviews(candidateId: number): Promise<ReviewResponse[]> {
    const { data } = await http.get<ReviewResponse[]>('/admin/reviews', { params: { candidateId } })
    return data
}

export async function createReview(req: CreateReviewRequest): Promise<ReviewResponse> {
    const { data } = await http.post<ReviewResponse>('/admin/reviews', {
        candidateId: req.candidateId,
        decision: req.decision,
        recommendedVacancyId: req.recommendedVacancyId ?? null,
        score: req.score ?? null,
        comment: req.comment ?? null,
    })
    return data
}
