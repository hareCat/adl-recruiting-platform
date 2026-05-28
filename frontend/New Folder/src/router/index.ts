import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', redirect: '/login' },
        { path: '/login', component: () => import('@/pages/LoginPage.vue') },

        { path: '/candidate', component: () => import('@/pages/candidate/CandidateHomePage.vue') },
        { path: '/candidate/assignments/:id', component: () => import('@/pages/candidate/AssignmentPage.vue') },

        { path: '/c/:token', component: () => import('@/pages/candidate/TokenEntryPage.vue') },

        {
            path: '/admin',
            component: () => import('@/layouts/AdminLayout.vue'),
            children: [
                { path: '', component: () => import('@/pages/admin/DashboardPage.vue') },
                { path: 'candidates', component: () => import('@/pages/admin/CandidatesPage.vue') },
                { path: 'test-tasks', component: () => import('@/pages/admin/TestTasksPage.vue') },
                { path: 'assignments', component: () => import('@/pages/admin/AssignmentsPage.vue') },
                { path: 'reviews', component: () => import('@/pages/admin/ReviewsPage.vue') },
                { path: 'vacancies', component: () => import('@/pages/admin/VacanciesPage.vue') },
            ],
        },

        { path: '/:pathMatch(.*)*', redirect: '/login' },
    ],
})

router.beforeEach((to) => {
    // staff
    if (to.path.startsWith('/admin')) {
        const token = localStorage.getItem('staff_jwt')
        if (!token) return '/login'
    }

    if (to.path.startsWith('/candidate/assignments')) {
        const token = localStorage.getItem('candidate_token')
        const tokenFromQuery = typeof to.query.token === 'string' ? to.query.token : ''
        if (!token && !tokenFromQuery) return '/candidate'
    }
})

export default router
