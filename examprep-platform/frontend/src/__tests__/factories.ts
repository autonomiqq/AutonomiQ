export const createMockUser = () => ({
    id: 'user-123',
    email: 'student@example.com',
    user_metadata: {
        full_name: 'Test Student',
        avatar_url: 'https://example.com/avatar.png'
    }
});

export const createMockQuestion = (type: 'mcq' | 'coding' = 'mcq') => ({
    id: 'q-1',
    type,
    text: type === 'mcq' ? 'What is the capital of France?' : 'Write a function to add two numbers.',
    options: type === 'mcq' ? { A: 'Paris', B: 'London', C: 'Berlin', D: 'Madrid' } : undefined,
    correct: type === 'mcq' ? 'A' : undefined,
    section: 'General Knowledge',
    difficulty: 'Easy'
});

export const createMockExam = () => ({
    session_id: 'session-456',
    questions: [
        createMockQuestion('mcq'),
        createMockQuestion('coding')
    ],
    timer_config: { duration: 3600 }
});
