"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ExamInterface from "@/components/exam/ExamInterface";
import { examService } from "@/lib/api";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

export default function ExamPage() {
    const { sessionId } = useParams() as { sessionId: string };
    const [examData, setExamData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchExam = async () => {
            try {
                const res = await examService.getExamState(sessionId);
                setExamData(res.data);
            } catch (err) {
                console.error("Failed to load exam", err);
                // Fallback for demo
                setExamData({
                    company: "TCS",
                    questions: [
                        { id: "q1", type: "mcq", text: "What is the time complexity of Quick Sort in average case?", options: { A: "O(n)", B: "O(n log n)", C: "O(n^2)", D: "O(log n)" } },
                        { id: "q2", type: "coding", text: "Write a function to return the nth Fibonacci number." },
                        { id: "q3", type: "mcq", text: "Which of these is not a characteristic of OOP?", options: { A: "Polymorphism", B: "Inheritance", C: "Sequential Execution", D: "Encapsulation" } },
                        { id: "q4", type: "coding", text: "Implement a basic binary search algorithm." },
                    ],
                    totalDurationSeconds: 1800,
                    sectionIndices: { "Core": { start: 0, end: 3 } }
                });
            } finally {
                setLoading(false);
            }
        };

        fetchExam();
    }, [sessionId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center space-y-4">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                >
                    <Loader2 className="w-12 h-12 text-primary" />
                </motion.div>
                <p className="text-gray-400 font-bold animate-pulse">Initializing Secure Exam Session...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center p-8 text-center space-y-4">
                <div className="p-6 rounded-full bg-red-500/10 text-red-500">
                    <Loader2 className="w-12 h-12" />
                </div>
                <h1 className="text-2xl font-black">Session Error</h1>
                <p className="text-gray-400 max-w-md">We couldn't load your exam session. Please check your connection or return to dashboard.</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            <ExamInterface
                sessionId={sessionId}
                initialData={examData}
            />
        </div>
    );
}
