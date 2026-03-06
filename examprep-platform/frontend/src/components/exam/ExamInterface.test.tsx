import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ExamInterface from './ExamInterface';
import { useExamStore } from '@/store/examStore';

// Mocking the zustand store
vi.mock('@/store/examStore', () => ({
    useExamStore: vi.fn(),
}));

describe('ExamInterface Component', () => {
    const mockNextQuestion = vi.fn();
    const mockInitializeExam = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders the timer and navigation grid', () => {
        (useExamStore as any).mockReturnValue({
            currentIndex: 0,
            questions: [{ id: '1', text: 'Test Q', options: {} }],
            statuses: { '1': 'unvisited' },
            answers: {},
            totalTimeLeft: 3600,
            initializeExam: mockInitializeExam,
            setSubmitModalOpen: vi.fn(),
            isSubmitModalOpen: false,
            isWarningModalOpen: false,
        });

        render(<ExamInterface sessionId="test-session" initialData={{ questions: [] }} />);

        // ExamTimer renders time, just check for existence of some UI markers
        expect(screen.getByText(/Assessment Session/i)).toBeInTheDocument();
        expect(screen.getByText(/Question 1/i)).toBeInTheDocument();
    });

    it('triggers "Save & Next" when button is clicked', () => {
        (useExamStore as any).mockReturnValue({
            currentIndex: 0,
            questions: [
                { id: '1', text: 'Q1', options: {} },
                { id: '2', text: 'Q2', options: {} }
            ],
            statuses: { '1': 'visited', '2': 'unvisited' },
            answers: {},
            totalTimeLeft: 3600,
            nextQuestion: mockNextQuestion,
            initializeExam: mockInitializeExam,
            setSubmitModalOpen: vi.fn(),
            isSubmitModalOpen: false,
            isWarningModalOpen: false,
        });

        render(<ExamInterface sessionId="test-session" initialData={{ questions: [] }} />);

        const nextBtn = screen.getByText(/Save & Next/i);
        fireEvent.click(nextBtn);

        expect(mockNextQuestion).toHaveBeenCalled();
    });
});
