"use client";

import React from "react";
import { useParams } from "next/navigation";
import {
    Trophy,
    CheckCircle2,
    XCircle,
    Clock,
    BarChart,
    ArrowRight,
    TrendingUp,
    Award
} from "lucide-react";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";
import Sidebar from "@/components/dashboard/Sidebar";
import { cn } from "@/lib/utils";
import ResultsSummary from "@/components/results/ResultsSummary";
import QuestionReview from "@/components/results/QuestionReview";
import ImprovementPlan from "@/components/results/ImprovementPlan";
import ShareCard from "@/components/results/ShareCard";

const mockResults = {
    score: 84,
    total: 100,
    timeSpent: 6120, // 1h 42m
    percentile: 92,
    company: "TCS",
    improvementTopics: [
        { name: "Dynamic Programming", timeToImprove: "4h", priority: "High" as const },
        { name: "Time Speed Distance", timeToImprove: "2h", priority: "Medium" as const },
        { name: "Reading Comprehension", timeToImprove: "1.5h", priority: "Medium" as const },
    ],
    nextMockDate: "March 6, 2026",
    questions: [
        {
            id: "1",
            text: "What is the time complexity of a binary search on a sorted array of size n?",
            is_correct: true,
            student_answer: "O(log n)",
            correct_answer: "O(log n)",
        },
        {
            id: "2",
            text: "Which scheduling algorithm can lead to starvation?",
            is_correct: false,
            student_answer: "Round Robin",
            correct_answer: "Priority Scheduling",
        },
        {
            id: "3",
            text: "What is the result of '2' + 2 in JavaScript?",
            is_correct: true,
            student_answer: "'22'",
            correct_answer: "'22'",
        },
    ]
};

export default function ResultsPage() {
    const { id } = useParams() as { id: string };

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            <Sidebar />

            <main className="flex-1 ml-72 p-10 space-y-12 pb-24">
                <header className="flex justify-between items-center">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black">Performance Audit</h1>
                        <p className="text-gray-400 font-medium">Session ID: <span className="text-primary">{id}</span></p>
                    </div>
                    <Button size="lg" className="rounded-2xl h-14 px-8">
                        <Award className="w-5 h-5 mr-3" />
                        Download PDF Report
                    </Button>
                </header>

                {/* Performance Summary */}
                <section className="space-y-6">
                    <h2 className="text-2xl font-black">Score Overview</h2>
                    <ResultsSummary
                        score={mockResults.score}
                        total={mockResults.total}
                        timeSpent={mockResults.timeSpent}
                        percentile={mockResults.percentile}
                        company={mockResults.company}
                    />
                </section>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                    {/* Main Content: Question Review */}
                    <div className="xl:col-span-2 space-y-12">
                        <QuestionReview questions={mockResults.questions} />
                    </div>

                    {/* Sidebar Content: Plan & Share */}
                    <div className="space-y-10">
                        <ImprovementPlan
                            topics={mockResults.improvementTopics}
                            nextMockDate={mockResults.nextMockDate}
                        />
                        <ShareCard
                            score={mockResults.score}
                            percentile={mockResults.percentile}
                            company={mockResults.company}
                        />

                        <div className="p-8 rounded-3xl border border-white/5 bg-white/5 flex flex-col items-center text-center space-y-4">
                            <Trophy className="w-12 h-12 text-yellow-500" />
                            <div className="space-y-1">
                                <div className="text-xl font-bold">Ready for the Real Deal?</div>
                                <p className="text-sm text-gray-500 font-medium">Your current growth rate suggests you can reach the 98th percentile in 2 weeks.</p>
                            </div>
                            <Button className="w-full h-12 rounded-2xl">
                                Unlock Advanced Mocks
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="flex justify-center pt-8 border-t border-white/5">
                    <Button
                        variant="outline"
                        className="px-16 h-14 rounded-2xl border-white/10 text-white hover:bg-white/5 font-black uppercase text-xs tracking-widest"
                        onClick={() => window.location.href = '/dashboard'}
                    >
                        Return to Dashboard
                    </Button>
                </div>
            </main>
        </div>
    );
}
