"use client";

import React, { useState, useEffect } from "react";
import { Timer as TimerIcon, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimerProps {
    initialSeconds: number;
    onTimeUp?: () => void;
    urgentThreshold?: number; // seconds
}

const Timer: React.FC<TimerProps> = ({
    initialSeconds,
    onTimeUp,
    urgentThreshold = 300
}) => {
    const [timeLeft, setTimeLeft] = useState(initialSeconds);

    useEffect(() => {
        if (timeLeft <= 0) {
            onTimeUp?.();
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, onTimeUp]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const isUrgent = timeLeft <= urgentThreshold;

    return (
        <div className={cn(
            "flex items-center px-4 py-2 rounded-full font-mono text-xl transition-all duration-300",
            isUrgent
                ? "bg-red-500/10 text-red-500 border border-red-500/20 animate-pulse"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700"
        )}>
            {isUrgent ? (
                <AlertCircle className="w-5 h-5 mr-2" />
            ) : (
                <TimerIcon className="w-5 h-5 mr-2" />
            )}
            {formatTime(timeLeft)}
        </div>
    );
};

export default Timer;
