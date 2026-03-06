"use client";

import React from "react";
import { CheckCircle2, XCircle, Clock, Target, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SummaryProps {
    score: number;
    total: number;
    timeSpent: number;
    percentile: number;
    company: string;
}

export default function ResultsSummary({ score, total, timeSpent, percentile, company }: SummaryProps) {
    const percentage = Math.round((score / total) * 100);
    const isPassed = percentage >= 70; // Mock cutoff

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="md:col-span-2 p-8 rounded-3xl glass border border-white/10 flex items-center justify-between"
            >
                <div className="space-y-4">
                    <div className="space-y-1">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Final Score</h3>
                        <div className="flex items-baseline space-x-2">
                            <span data-testid="total-score" className="text-6xl font-black text-white">{score}</span>
                            <span className="text-2xl font-bold text-gray-500">/ {total}</span>
                        </div>
                    </div>
                    <div className={cn(
                        "inline-flex items-center px-4 py-2 rounded-xl text-sm font-black uppercase tracking-wider",
                        isPassed ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                    )}>
                        {isPassed ? <CheckCircle2 className="w-4 h-4 mr-2" /> : <XCircle className="w-4 h-4 mr-2" />}
                        {isPassed ? "Passed Cutoff" : "Below Cutoff"}
                    </div>
                </div>

                <div className="relative w-32 h-32">
                    <svg className="w-full h-full transform -rotate-90">
                        <circle
                            cx="64" cy="64" r="58"
                            stroke="currentColor" strokeWidth="12"
                            fill="transparent" className="text-white/5"
                        />
                        <circle
                            cx="64" cy="64" r="58"
                            stroke="currentColor" strokeWidth="12"
                            fill="transparent"
                            strokeDasharray={364.4}
                            strokeDashoffset={364.4 - (percentage / 100) * 364.4}
                            className={cn("transition-all duration-1000", isPassed ? "text-green-500" : "text-primary")}
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl font-black">{percentage}%</span>
                    </div>
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="p-8 rounded-3xl glass border border-white/10 space-y-4"
            >
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                    <Clock className="w-6 h-6" />
                </div>
                <div>
                    <div className="text-xl font-black">{Math.floor(timeSpent / 60)}m {timeSpent % 60}s</div>
                    <div className="text-xs text-gray-500 font-bold uppercase tracking-widest">Total Time Spent</div>
                </div>
                <div className="text-[10px] text-gray-400 font-medium">
                    Avg 1.2m / question — <span className="text-green-500 font-bold uppercase">Optimal Pacing</span>
                </div>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                data-testid="section-scores"
                className="p-8 rounded-3xl glass border border-white/10 space-y-4"
            >
                <div className="w-12 h-12 rounded-2xl bg-yellow-500/10 flex items-center justify-center text-yellow-500">
                    <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                    <div className="text-4xl font-black">{percentile}th</div>
                    <div className="text-xs text-gray-500 font-bold uppercase tracking-widest">Your Percentile</div>
                </div>
                <div className="text-[10px] text-gray-400 font-medium uppercase">
                    Top <span className="text-yellow-500 font-bold">5%</span> of {company} aspirants
                </div>
            </motion.div>
        </div>
    );
}
