"use client";

import React from "react";
import { useExamStore } from "@/store/examStore";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";

const CodeEditor = dynamic(() => import("./CodeEditor"), {
    ssr: false,
    loading: () => <div className="h-[400px] w-full bg-[#1e1e1e] animate-pulse rounded-xl" />
});

const QuestionRenderer = React.memo(function QuestionRenderer() {
    const { questions, currentIndex, answers, setAnswer } = useExamStore();

    if (!questions || questions.length === 0) return null;

    const currentQuestion = questions[currentIndex];
    const userAnswer = answers[currentQuestion.id] || "";

    const renderOptions = () => {
        if (currentQuestion.type === 'mcq' && currentQuestion.options) {
            return (
                <div className="grid grid-cols-1 gap-4">
                    {Object.entries(currentQuestion.options).map(([key, value]) => (
                        <button
                            key={key}
                            onClick={() => setAnswer(currentQuestion.id, key)}
                            className={cn(
                                "flex items-center p-5 rounded-2xl border-2 transition-all text-left group",
                                userAnswer === key
                                    ? "bg-primary/10 border-primary text-white shadow-lg shadow-primary/20"
                                    : "bg-white/5 border-white/5 hover:border-white/10 text-gray-300"
                            )}
                            data-testid={`option-${key}`}
                        >
                            <div className={cn(
                                "w-8 h-8 rounded-lg flex items-center justify-center font-bold mr-4 transition-colors",
                                userAnswer === key ? "bg-primary text-white" : "bg-white/10 text-gray-500 group-hover:bg-white/20"
                            )}>
                                {key}
                            </div>
                            <span className="font-medium">{value}</span>
                        </button>
                    ))}
                </div>
            );
        }

        if (currentQuestion.type === 'coding') {
            return (
                <div className="h-[400px]">
                    <CodeEditor
                        value={userAnswer || "// Write your code here\n"}
                        onChange={(val) => setAnswer(currentQuestion.id, val || "")}
                    />
                </div>
            );
        }

        if (currentQuestion.type === 'fill-blank') {
            return (
                <div className="space-y-4">
                    <input
                        type="text"
                        className="w-full bg-white/5 border-2 border-white/5 rounded-2xl px-6 py-4 outline-none focus:border-primary transition-all font-medium text-lg"
                        placeholder="Type your answer here..."
                        value={userAnswer}
                        onChange={(e) => setAnswer(currentQuestion.id, e.target.value)}
                    />
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Case-sensitive answer detection enabled</p>
                </div>
            );
        }

        return null;
    };

    return (
        <div className="space-y-10">
            <div className="space-y-4">
                <div className="flex items-center space-x-3">
                    <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-[10px] font-black uppercase tracking-widest">
                        {currentQuestion.section}
                    </span>
                    <span className="text-gray-500 text-xs font-bold uppercase">Question {currentIndex + 1} of {questions.length}</span>
                </div>
                <h2 className="text-2xl font-bold leading-relaxed">{currentQuestion.text}</h2>
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={currentQuestion.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                >
                    {renderOptions()}
                </motion.div>
            </AnimatePresence>
        </div>
    );
});

export default QuestionRenderer;
