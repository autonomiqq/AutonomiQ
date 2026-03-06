import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';

// Import components
import LandingPage from '@/app/page';
import DashboardPage from '@/app/dashboard/page';
import ExamInterface from '@/components/exam/ExamInterface';
import QuestionRenderer from '@/components/exam/QuestionRenderer';
import ExamTimer from '@/components/exam/ExamTimer';
import QuestionNavigator from '@/components/exam/QuestionNavigator';
import ResultsSummary from '@/components/results/ResultsSummary';
import QuestionReview from '@/components/results/QuestionReview';
import CompanyReadiness from '@/components/analytics/CompanyReadiness';
import PerformanceChart from '@/components/analytics/PerformanceChart';

// Import factories
import { createMockQuestion } from '@/__tests__/factories';
import { useExamStore } from '@/store/examStore';

// Mock Zustand Store
vi.mock('@/store/examStore', () => ({
    useExamStore: vi.fn(),
    // Exporting types if needed
}));

// Mock Modals to avoid portal/motion issues
vi.mock('@/components/exam/SubmitModal', () => ({
    default: () => <div data-testid="submit-modal" />
}));
vi.mock('@/components/exam/TabWarningModal', () => ({
    default: () => <div data-testid="tab-warning-modal" />
}));

describe('Frontend Smoke Tests', () => {

    beforeEach(() => {
        vi.clearAllMocks();
        // Default mock implementation for useExamStore
        (useExamStore as any).mockReturnValue({
            questions: [createMockQuestion('mcq'), createMockQuestion('coding')],
            currentIndex: 0,
            totalTimeLeft: 3600,
            statuses: { 'q-1': 'visited', 'q-2': 'unvisited' },
            answers: {},
            isWarningModalOpen: false,
            isSubmitModalOpen: false,
            initializeExam: vi.fn(),
            setCurrentIndex: vi.fn(),
            setAnswer: vi.fn(),
            setSubmitModalOpen: vi.fn(),
        });
    });

    describe('Core Pages', () => {
        it('Landing Page renders without errors', () => {
            render(<LandingPage />);
            expect(screen.getByText(/Master Your/i)).toBeInTheDocument();
            expect(screen.getByText(/Get Started Free/i)).toBeInTheDocument();
        });

        it('Dashboard Page renders with analytics', () => {
            render(<DashboardPage />);
            expect(screen.getByText(/Student Analytics/i)).toBeInTheDocument();
            expect(screen.getByText(/TCS Readiness/i)).toBeInTheDocument();
        });
    });

    describe('Exam Components', () => {
        it('ExamInterface renders with session ID', () => {
            render(<ExamInterface sessionId="test-session" initialData={{ questions: [createMockQuestion('mcq')] }} />);
            expect(screen.getByText(/Session/i)).toBeInTheDocument();
        });

        it('QuestionRenderer renders current question', () => {
            render(<QuestionRenderer />);
            // Should show the text from createMockQuestion('mcq')
            expect(screen.getAllByText(/What is the capital of France\?/i)[0]).toBeInTheDocument();
            expect(screen.getByText('Paris')).toBeInTheDocument();
        });

        it('ExamTimer displays components', () => {
            render(<ExamTimer />);
            expect(screen.getByText(/Total Time Left/i)).toBeInTheDocument();
        });

        it('QuestionNavigator renders toggle grid', () => {
            render(<QuestionNavigator />);
            expect(screen.getByText(/Question Navigation/i)).toBeInTheDocument();
            // Check for grid items (1 and 2 from factory)
            expect(screen.getByText('1')).toBeInTheDocument();
            expect(screen.getByText('2')).toBeInTheDocument();
        });
    });

    describe('Dashboard & Analytics', () => {
        it('CompanyReadiness renders readiness cards', () => {
            render(<CompanyReadiness />);
            expect(screen.getByText(/TCS Readiness/i)).toBeInTheDocument();
        });

        it('PerformanceChart renders successfully', () => {
            render(<PerformanceChart />);
            const containers = screen.getAllByTestId('responsive-container');
            expect(containers.length).toBeGreaterThan(0);
        });
    });

    describe('Results Components', () => {
        it('ResultsSummary shows score and stats', () => {
            render(<ResultsSummary
                score={85}
                total={100}
                timeSpent={5400}
                percentile={92}
                company="TCS"
            />);
            expect(screen.getByText(/Final Score/i)).toBeInTheDocument();
            expect(screen.getByText('85')).toBeInTheDocument();
        });

        it('QuestionReview renders items', () => {
            const reviewQuestions = [{
                id: 'q-1',
                text: 'What is 2+2?',
                correct_answer: '4',
                student_answer: '4',
                is_correct: true
            }];
            render(<QuestionReview questions={reviewQuestions} />);
            expect(screen.getByText(reviewQuestions[0].text)).toBeInTheDocument();
            expect(screen.getByText(/Correct/i)).toBeInTheDocument();
        });
    });

});
