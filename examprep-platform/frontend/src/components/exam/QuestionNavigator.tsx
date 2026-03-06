"use client";

import React from "react";
import { useExamStore, QuestionStatus } from "@/store/examStore";
import { cn } from "@/lib/utils";

const statusStyles: Record<QuestionStatus, string> = {
    unvisited: "bg-white/5 border-white/10 text-gray-500",
    visited: "bg-red-500/20 border-red-500/50 text-red-500",
    answered: "bg-green-500 border-green-600 text-white shadow-lg shadow-green-500/20",
    marked: "bg-purple-600 border-purple-700 text-white shadow-lg shadow-purple-500/20",
};

// Memoized Question Button for performance
const QuestionButton = React.memo(({
    index,
    status,
    isActive,
    onClick
}: {
    index: number;
    status: QuestionStatus;
    isActive: boolean;
    onClick: () => void;
}) => (
    <button
        data-testid={`question-num-${index + 1}`}
        onClick={onClick}
        className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold transition-all border-2",
            statusStyles[status],
            isActive && "ring-2 ring-primary ring-offset-2 ring-offset-background scale-110 z-10 border-primary"
        )}
    >
        {index + 1}
    </button>
));

QuestionButton.displayName = "QuestionButton";

export default function QuestionNavigator() {
    const { questions, currentIndex, statuses, setCurrentIndex } = useExamStore();

    return (
        <div className="flex flex-col h-full bg-white/[0.02]">
            <div className="p-6 border-b border-white/5">
                <h3 className="font-bold text-xs uppercase tracking-widest text-gray-500">Navigation</h3>
            </div>

            <div data-testid="question-navigator" className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                <div className="grid grid-cols-4 gap-4">
                    {questions.map((q, i) => (
                        <QuestionButton
                            key={q.id}
                            index={i}
                            status={statuses[q.id]}
                            isActive={currentIndex === i}
                            onClick={() => setCurrentIndex(i)}
                        />
                    ))}
                </div>
            </div>

            <div className="p-6 border-t border-white/5 space-y-4 bg-black/20">
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Legend</div>
                <div className="grid grid-cols-2 gap-3">
                    <LegendItem color="bg-green-500" label="Answered" />
                    <LegendItem color="bg-white/5 border-white/10" label="Unvisited" />
                    <LegendItem color="bg-red-500/20 border-red-500/50" label="Visited" />
                    <LegendItem color="bg-purple-600" label="Marked" />
                </div>
            </div>
        </div>
    );
}

function LegendItem({ color, label }: { color: string; label: string }) {
    return (
        <div className="flex items-center space-x-2">
            <div className={cn("w-3 h-3 rounded-full", color)} />
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">{label}</span>
        </div>
    );
}
