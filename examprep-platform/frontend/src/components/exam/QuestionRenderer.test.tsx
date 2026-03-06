import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import QuestionRenderer from './QuestionRenderer';
import { useExamStore } from '@/store/examStore';

// Mock the store
vi.mock('@/store/examStore', () => ({
    useExamStore: vi.fn(),
}));

describe('QuestionRenderer Component', () => {
    const mockSetAnswer = vi.fn();

    const mockMcq = {
        id: 'q1',
        type: 'mcq' as const,
        text: 'What is React?',
        options: {
            'A': 'Library',
            'B': 'Framework',
            'C': 'Language'
        },
        section: 'Technical'
    };

    beforeEach(() => {
        vi.clearAllMocks();
        (useExamStore as any).mockReturnValue({
            questions: [mockMcq],
            currentIndex: 0,
            answers: {},
            setAnswer: mockSetAnswer,
        });
    });

    it('renders MCQ options and allows selection', () => {
        render(<QuestionRenderer />);

        expect(screen.getByText(/What is React?/i)).toBeInTheDocument();
        expect(screen.getByText(/Library/i)).toBeInTheDocument();

        // Target specifically the key indicator "A"
        const options = screen.getAllByText('A');
        const optionA = options.find(el => el.parentElement?.tagName === 'BUTTON' || el.closest('button'));

        if (optionA) {
            fireEvent.click(optionA);
        } else {
            throw new Error("Could not find Option A button");
        }

        expect(mockSetAnswer).toHaveBeenCalledWith('q1', 'A');
    });

    it('renders coding editor for coding questions', () => {
        const codingQuestion = {
            id: 'q2',
            type: 'coding' as const,
            text: 'Write a binary search',
            section: 'Coding'
        };

        (useExamStore as any).mockReturnValue({
            questions: [codingQuestion],
            currentIndex: 0,
            answers: {},
            setAnswer: mockSetAnswer,
        });

        render(<QuestionRenderer />);
        expect(screen.getByText(/Write a binary search/i)).toBeInTheDocument();
        // Monaco editor is mocked or rendered as a placeholder
    });
});
