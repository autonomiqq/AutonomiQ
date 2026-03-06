"use client";

import React from "react";
import { motion } from "framer-motion";
import { Zap, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

// Mock data for a GH-style heatmap (12 weeks)
const generateMockHeatmap = () => {
    const data = [];
    const levels = [0, 0, 0, 1, 2, 3, 4, 1, 0, 2, 1, 3, 0];
    for (let i = 0; i < 7 * 12; i++) {
        const level = levels[Math.floor(Math.random() * levels.length)];
        data.push(level);
    }
    return data;
};

const activityData = generateMockHeatmap();

const getLevelColor = (level: number) => {
    switch (level) {
        case 1: return "bg-primary/20";
        case 2: return "bg-primary/40";
        case 3: return "bg-primary/70";
        case 4: return "bg-primary";
        default: return "bg-white/5";
    }
};

export default function StreakCalendar() {
    return (
        <div className="p-8 rounded-3xl glass border border-white/10 space-y-6">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h3 className="text-xl font-bold flex items-center">
                        <Flame className="w-5 h-5 mr-3 text-orange-500" />
                        Daily Activity Streak
                    </h3>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Assessment consistency over last 90 days</p>
                </div>
                <div className="flex items-center space-x-2 bg-orange-500/10 px-4 py-2 rounded-xl border border-orange-500/20">
                    <Zap className="w-4 h-4 text-orange-500 fill-current" />
                    <span className="text-xl font-black text-orange-500">12 Days</span>
                </div>
            </div>

            <div className="flex flex-col space-y-4">
                <div className="grid grid-flow-col grid-rows-7 gap-1.5 overflow-x-auto pb-4 custom-scrollbar">
                    {activityData.map((level, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.005 }}
                            className={cn(
                                "w-3.5 h-3.5 rounded-sm transition-colors hover:ring-2 hover:ring-primary/50 cursor-pointer",
                                getLevelColor(level)
                            )}
                            title={`${level} assessments on this day`}
                        />
                    ))}
                </div>

                <div className="flex justify-between items-center text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                    <span>Less</span>
                    <div className="flex space-x-1.5 items-center mx-3">
                        <div className="w-3 h-3 rounded-sm bg-white/5" />
                        <div className="w-3 h-3 rounded-sm bg-primary/20" />
                        <div className="w-3 h-3 rounded-sm bg-primary/40" />
                        <div className="w-3 h-3 rounded-sm bg-primary/70" />
                        <div className="w-3 h-3 rounded-sm bg-primary" />
                    </div>
                    <span>More</span>
                    <div className="flex-1" />
                    <span className="text-gray-400">Total: 142 Assessments</span>
                </div>
            </div>
        </div>
    );
}
