"use client";

import React from "react";
import {
    Trophy,
    Medal,
    TrendingUp,
    Search,
    Filter,
    ChevronRight
} from "lucide-react";
import { motion } from "framer-motion";
import Sidebar from "@/components/dashboard/Sidebar";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const leaderboardData = [
    { rank: 1, name: "Arjun Mehta", college: "IIT Bombay", score: 985, company: "TCS", avatar: "AM" },
    { rank: 2, name: "Sara Khan", college: "NIT Trichy", score: 962, company: "Accenture", avatar: "SK" },
    { rank: 3, name: "Rahul Verma", college: "BITS Pilani", score: 948, company: "Capgemini", avatar: "RV" },
    { rank: 4, name: "Priya Singh", college: "DTU Delhi", score: 925, company: "TCS", avatar: "PS" },
    { rank: 5, name: "Vikram Das", college: "SRM University", score: 910, company: "Infosys", avatar: "VD" },
];

export default function LeaderboardPage() {
    return (
        <div className="flex min-h-screen bg-background text-foreground">
            <Sidebar />

            <main className="flex-1 ml-72 p-10 space-y-10">
                <header className="flex justify-between items-center">
                    <div className="space-y-1">
                        <h1 className="text-3xl font-black">Global Rankings</h1>
                        <p className="text-gray-400 font-medium">Top performing students across all placement assessments.</p>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                                type="text"
                                placeholder="Search students..."
                                className="bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-primary transition-all w-64"
                            />
                        </div>
                        <Button variant="outline" className="border-white/10 text-white">
                            <Filter className="w-4 h-4 mr-2" />
                            Filter
                        </Button>
                    </div>
                </header>

                {/* Podium */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end pb-10 border-b border-white/5">
                    {/* 2nd Place */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="p-8 rounded-3xl glass border border-white/10 flex flex-col items-center text-center space-y-4 h-64 justify-center relative"
                    >
                        <div className="absolute -top-6 w-12 h-12 rounded-2xl bg-gray-400 flex items-center justify-center font-black text-white shadow-lg rotate-12">2</div>
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-400 to-gray-500 flex items-center justify-center text-2xl font-black">{leaderboardData[1].avatar}</div>
                        <div>
                            <div className="text-xl font-bold">{leaderboardData[1].name}</div>
                            <div className="text-sm text-gray-400">{leaderboardData[1].college}</div>
                        </div>
                        <div className="text-2xl font-black text-primary">{leaderboardData[1].score}</div>
                    </motion.div>

                    {/* 1st Place */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-10 rounded-3xl glass border-2 border-primary premium-shadow flex flex-col items-center text-center space-y-4 h-80 justify-center relative bg-primary/5"
                    >
                        <div className="absolute -top-8 w-16 h-16 rounded-2xl bg-yellow-500 flex items-center justify-center font-black text-white shadow-2xl scale-125">
                            <Trophy className="w-8 h-8" />
                        </div>
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-3xl font-black p-1 ring-4 ring-yellow-500/20">
                            <div className="w-full h-full rounded-full bg-black flex items-center justify-center">{leaderboardData[0].avatar}</div>
                        </div>
                        <div>
                            <div className="text-2xl font-black">{leaderboardData[0].name}</div>
                            <div className="text-gray-400 font-medium">{leaderboardData[0].college}</div>
                        </div>
                        <div className="text-4xl font-black text-primary">{leaderboardData[0].score}</div>
                    </motion.div>

                    {/* 3rd Place */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="p-8 rounded-3xl glass border border-white/10 flex flex-col items-center text-center space-y-4 h-64 justify-center relative"
                    >
                        <div className="absolute -top-6 w-12 h-12 rounded-2xl bg-orange-600 flex items-center justify-center font-black text-white shadow-lg -rotate-12">3</div>
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center text-2xl font-black">{leaderboardData[2].avatar}</div>
                        <div>
                            <div className="text-xl font-bold">{leaderboardData[2].name}</div>
                            <div className="text-sm text-gray-400">{leaderboardData[2].college}</div>
                        </div>
                        <div className="text-2xl font-black text-primary">{leaderboardData[2].score}</div>
                    </motion.div>
                </section>

                {/* List */}
                <section className="space-y-4">
                    <div className="flex items-center px-6 text-xs font-bold text-gray-500 uppercase tracking-widest pb-2">
                        <div className="w-12">Rank</div>
                        <div className="flex-1">Student</div>
                        <div className="w-48">Target Company</div>
                        <div className="w-32 text-right">Score</div>
                    </div>

                    {leaderboardData.slice(3).map((item, i) => (
                        <motion.div
                            key={item.rank}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="flex items-center px-6 py-4 rounded-2xl glass border border-white/5 hover:border-white/10 transition-all group cursor-pointer"
                        >
                            <div className="w-12 font-black text-gray-500 text-lg">#{item.rank}</div>
                            <div className="flex-1 flex items-center space-x-4">
                                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center font-bold text-gray-400 group-hover:bg-primary transition-colors group-hover:text-white">
                                    {item.avatar}
                                </div>
                                <div>
                                    <div className="font-bold">{item.name}</div>
                                    <div className="text-xs text-gray-500">{item.college}</div>
                                </div>
                            </div>
                            <div className="w-48">
                                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20">
                                    {item.company}
                                </span>
                            </div>
                            <div className="w-32 text-right font-black text-xl">{item.score}</div>
                            <ChevronRight className="w-5 h-5 ml-4 text-gray-700 group-hover:text-white transition-colors" />
                        </motion.div>
                    ))}
                </section>
            </main>
        </div>
    );
}
