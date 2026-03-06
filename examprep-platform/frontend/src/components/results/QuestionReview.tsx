"use client";

import React, { useState } from "react";
import { CheckCircle2, XCircle, ChevronDown, ChevronUp, Sparkles, Wand2, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface QuestionReview {
    id: string;
    text: string;
    correct_answer: string;
    student_answer: string;
    is_correct: boolean;
    explanation?: string;
}

interface ReviewProps {
    questions: QuestionReview[];
}

export default function QuestionReview({ questions }: ReviewProps) {
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [explanations, setExplanations] = useState<Record<string, string>>({});
    const [isStreaming, setIsStreaming] = useState<Record<string, boolean>>({});

    const handleFetchAIExplanation = async (q: QuestionReview) => {
        if (explanations[q.id] || isStreaming[q.id]) return;

        setIsStreaming(prev => ({ ...prev, [q.id]: true }));
        setExplanations(prev => ({ ...prev, [q.id]: "" }));

        try {
            const response = await fetch("http://localhost:8000/api/v1/questions/explain", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    question: q.text,
                    correct_answer: q.correct_answer,
                    student_answer: q.student_answer
                })
            });

            if (!response.body) return;
            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split("\n\n");

                for (const line of lines) {
                    if (line.startsWith("data: ")) {
                        const dataStr = line.replace("data: ", "");
                        if (dataStr === "[DONE]") {
                            setIsStreaming(prev => ({ ...prev, [q.id]: false }));
                            break;
                        }
                        try {
                            const data = JSON.parse(dataStr);
                            setExplanations(prev => ({ ...prev, [q.id]: (prev[q.id] || "") + data.text }));
                        } catch (e) { }
                    }
                }
            }
        } catch (error) {
            console.error("Explanation failed:", error);
        } finally {
            setIsStreaming(prev => ({ ...prev, [q.id]: false }));
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-black">Detailed Answer Review</h2>

            <div className="space-y-4">
                {questions.map((q, i) => (
                    <div
                        key={q.id}
                        className={cn(
                            "rounded-3xl glass border overflow-hidden transition-all",
                            expandedId === q.id ? "border-primary/40 bg-white/5" : "border-white/5 hover:border-white/20"
                        )}
                    >
                        <button
                            onClick={() => {
                                setExpandedId(expandedId === q.id ? null : q.id);
                                if (expandedId !== q.id) handleFetchAIExplanation(q);
                            }}
                            className="w-full p-6 flex items-center justify-between text-left"
                        >
                            <div className="flex items-center space-x-6">
                                <div className={cn(
                                    "w-12 h-12 rounded-2xl flex items-center justify-center font-black",
                                    q.is_correct ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                                )}>
                                    {i + 1}
                                </div>
                                <div className="space-y-1">
                                    <div className="font-bold text-gray-200 line-clamp-1 max-w-xl">{q.text}</div>
                                    <div className="flex items-center space-x-3 text-[10px] uppercase font-bold tracking-widest">
                                        <span className={q.is_correct ? "text-green-500" : "text-red-500"}>
                                            {q.is_correct ? "Correct" : "Incorrect"}
                                        </span>
                                        <span className="text-gray-500">•</span>
                                        <span className="text-gray-400">Time: 45s</span>
                                    </div>
                                </div>
                            </div>
                            {expandedId === q.id ? <ChevronUp className="text-gray-500" /> : <ChevronDown className="text-gray-500" />}
                        </button>

                        <AnimatePresence>
                            {expandedId === q.id && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="px-6 pb-8 space-y-6"
                                >
                                    <div className="h-px bg-white/5 mx-auto" />

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2">
                                            <div className="text-[10px] font-black uppercase text-gray-500">Your Answer</div>
                                            <div className={cn("text-lg font-bold", q.is_correct ? "text-green-500" : "text-red-500")}>{q.student_answer}</div>
                                        </div>
                                        <div className="p-4 rounded-2xl bg-green-500/5 border border-green-500/10 space-y-2">
                                            <div className="text-[10px] font-black uppercase text-green-500/50">Correct Answer</div>
                                            <div className="text-lg font-bold text-green-500">{q.correct_answer}</div>
                                        </div>
                                    </div>

                                    <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center text-primary font-black text-xs uppercase tracking-widest">
                                                <Sparkles className="w-4 h-4 mr-2" />
                                                AI Step-by-Step Logic
                                            </div>
                                            {isStreaming[q.id] && <RefreshCw className="w-3 h-3 text-primary animate-spin" />}
                                        </div>
                                        <div className="text-sm font-medium text-gray-400 leading-relaxed whitespace-pre-wrap">
                                            {explanations[q.id] || "Generating intelligent explanation..."}
                                        </div>
                                        {!isStreaming[q.id] && (
                                            <Button variant="outline" className="h-10 text-[10px] font-black uppercase px-6 border-white/5">
                                                Practice Similar Qs
                                            </Button>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}
            </div>
        </div>
    );
}
