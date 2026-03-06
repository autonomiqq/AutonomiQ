"use client";

import React, { useEffect, useState } from "react";
import { Trophy, Medal, Crown, TrendingUp, Search, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

const mockLeaderboard = [
    { rank: 1, name: "Arjun Mehta", college: "IIT Bombay", score: 985, avatar: "AM", trend: "up" },
    { rank: 2, name: "Sara Khan", college: "NIT Trichy", score: 962, avatar: "SK", trend: "down" },
    { rank: 3, name: "Rahul Verma", college: "BITS Pilani", score: 948, avatar: "RV", trend: "same" },
    { rank: 4, name: "Priya Singh", college: "DTU Delhi", score: 925, avatar: "PS", trend: "up" },
    { rank: 5, name: "Vikram Das", college: "SRM University", score: 910, avatar: "VD", trend: "down" },
];

import { useLeaderboard } from "@/hooks/useData";

export default function LeaderBoard() {
    const { data: leaderboardData, isLoading, error } = useLeaderboard();

    if (isLoading) return <div className="h-[400px] w-full bg-white/5 animate-pulse rounded-3xl" />;
    if (error) return <div className="p-4 text-red-500 font-bold uppercase text-xs">Failed to load rankings</div>;

    const data = leaderboardData || [];

    return (
        <div className="p-8 rounded-3xl glass border border-white/10 space-y-8">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h3 className="text-xl font-bold flex items-center">
                        <Trophy className="w-5 h-5 mr-3 text-yellow-500" />
                        Global Rankings
                    </h3>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Real-time placement pool rankings</p>
                </div>
                <div className="flex space-x-2">
                    <button className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase text-gray-400 hover:text-white transition-colors">This Week</button>
                    <button className="px-4 py-2 rounded-xl bg-primary text-[10px] font-black uppercase text-white premium-shadow">All Time</button>
                </div>
            </div>

            <div className="space-y-4">
                <AnimatePresence>
                    {data.map((item, i) => (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className={cn(
                                "flex items-center px-6 py-4 rounded-2xl border transition-all group cursor-pointer",
                                i === 0 ? "bg-primary/10 border-primary/30 premium-shadow" : "bg-white/5 border-white/5 hover:border-white/10"
                            )}
                        >
                            <div className="w-12 flex items-center justify-center">
                                {i === 0 ? <Crown className="w-6 h-6 text-yellow-500" /> :
                                    i === 1 ? <Medal className="w-6 h-6 text-gray-400" /> :
                                        i === 2 ? <Medal className="w-6 h-6 text-orange-600" /> :
                                            <span className="text-lg font-black text-gray-500">#{item.rank}</span>}
                            </div>

                            <div className="flex-1 flex items-center space-x-4">
                                <div className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm",
                                    i === 0 ? "bg-primary text-white" : "bg-white/10 text-gray-400 group-hover:bg-white/20"
                                )}>
                                    {item.user_name?.substring(0, 2).toUpperCase() || "??"}
                                </div>
                                <div>
                                    <div className="font-bold text-gray-200">{item.user_name}</div>
                                    <div className="text-[10px] text-gray-500 font-bold uppercase">{item.company_name}</div>
                                </div>
                            </div>

                            <div className="text-right space-y-1">
                                <div className="text-2xl font-black text-white">{item.score}</div>
                                <div className="flex items-center justify-end text-[10px] font-bold uppercase">
                                    <span className="text-gray-500">● Stable</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            <button className="w-full py-4 text-xs font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-colors border-t border-white/5">
                View Full Leaderboard
            </button>
        </div>
    );
}
