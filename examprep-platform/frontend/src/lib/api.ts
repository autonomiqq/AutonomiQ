import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || '/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add interceptor to include Auth token
api.interceptors.request.use(async (config) => {
    // In a real app, we'd get the session from Supabase
    // For now, we'll placeholder this or rely on cookies/middleware
    return config;
});

export const examService = {
    startExam: (companyId: string, mode: string, section?: string) =>
        api.post('/exams/start', { company_id: companyId, mode, section }),

    getExamState: (sessionId: string) =>
        api.get(`/exams/${sessionId}`),

    submitAnswer: (sessionId: string, questionId: string, option: string, timeSpent: number) =>
        api.post(`/exams/${sessionId}/submit-answer`, {
            question_id: questionId,
            selected_option: option,
            time_spent_ms: timeSpent
        }),

    finishExam: (sessionId: string) =>
        api.post(`/exams/${sessionId}/finish`),

    getResults: (sessionId: string) =>
        api.get(`/exams/${sessionId}/results`),
};

export const questionService = {
    generateQuestion: (company: string, section: string) =>
        api.get('/questions/generate', { params: { company, section } }),

    getBank: (company: string, section: string) =>
        api.get(`/questions/bank/${company}/${section}`),
};

export default api;
