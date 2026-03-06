"use client";

import React, { useEffect } from "react";
import { useExamStore } from "@/store/examStore";
import { Clock, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ExamTimer() {
    const { totalTimeLeft, sectionTimeLeft, updateTimers } = useExamStore();

    useEffect(() => {
        const interval = setInterval(() => {
            updateTimers();
        }, 1000);
        return () => clearInterval(interval);
    }, [updateTimers]);

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h > 0 ? h + ":" : ""}${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    };

    const getTimeColor = (seconds: number) => {
        if (seconds === 0) return "text-red-600 animate-pulse";
        if (seconds < 300) return "text-red-500"; // 5 mins
        if (seconds < 900) return "text-yellow-500"; // 15 mins
        return "text-green-500";
    };

    return (
        <div data-testid="exam-timer" className="flex flex-col space-y-4 p-6 bg-white/5 rounded-2xl border border-white/10">
            <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-widest">
                    <span>Total Time Left</span>
                    <Clock className="w-3 h-3" />
                </div>
                <div className={cn("text-3xl font-black tabular-nums transition-colors", getTimeColor(totalTimeLeft))}>
                    {formatTime(totalTimeLeft)}
                </div>
            </div>

            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div
                    className={cn("h-full transition-all duration-1000", totalTimeLeft < 300 ? "bg-red-500" : "bg-primary")}
                    style={{ width: `${(totalTimeLeft / 3600) * 100}%` }} // Simplified, assuming 1h starting
                />
            </div>

            <div className="flex items-center space-x-2 pt-2 border-t border-white/5 text-[10px] font-bold text-gray-500 uppercase">
                <AlertTriangle className="w-3 h-3 text-yellow-500" />
                <span>Time expires accurately per section</span>
            </div>
        </div>
    );
}
