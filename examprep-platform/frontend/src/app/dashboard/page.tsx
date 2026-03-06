"use client";

import React from "react";
import { motion } from "framer-motion";
import {
    TrendingUp,
    CheckCircle2,
    Target,
    Zap,
    Trophy,
    ArrowRight
} from "lucide-react";
import dynamic from "next/dynamic";
import Sidebar from "@/components/dashboard/Sidebar";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const PerformanceChart = dynamic(() => import("@/components/analytics/PerformanceChart"), { ssr: false, loading: () => <div className="h-[400px] w-full bg-white/5 animate-pulse rounded-3xl" /> });
const WeakAreaIdentifier = dynamic(() => import("@/components/analytics/WeakAreaIdentifier"), { ssr: false });
const CompanyReadiness = dynamic(() => import("@/components/analytics/CompanyReadiness"), { ssr: false });
const StreakCalendar = dynamic(() => import("@/components/analytics/StreakCalendar"), { ssr: false });
const LeaderBoard = dynamic(() => import("@/components/analytics/LeaderBoard"), { ssr: false });

const stats = [
    { label: "Overall Mastery", value: "72%", icon: Target, trend: "+5%", color: "text-primary" },
    { label: "Exams Taken", value: "24", icon: CheckCircle2, trend: "+2", color: "text-green-500" },
    { label: "Global Rank", value: "#142", icon: Trophy, trend: "Top 2%", color: "text-yellow-500" },
];

export default function DashboardPage() {
    return (
        <div className="flex min-h-screen bg-background text-foreground">
            <Sidebar />

            <main className="flex-1 ml-72 p-10 space-y-12 pb-24">
                {/* Header */}
                <header className="flex justify-between items-end">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black">Student Analytics</h1>
                        <p className="text-gray-400 font-medium">Deep insights into your placement readiness and performance.</p>
                    </div>
                    <div className="flex space-x-4">
                        <Button variant="outline" className="border-white/10 text-white">
                            Latest Report
                        </Button>
                        <Button>
                            <Zap className="w-4 h-4 mr-2" />
                            Start Adaptive Mock
                        </Button>
                    </div>
                </header>

                {/* Stats Grid */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {stats.map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="p-8 rounded-3xl glass border border-white/10 space-y-4 premium-shadow"
                        >
                            <div className="flex justify-between items-start">
                                <div className={stat.color}>
                                    <stat.icon className="w-10 h-10" />
                                </div>
                                <div className="flex items-center text-xs font-bold text-green-500 bg-green-500/10 px-3 py-1.5 rounded-full">
                                    <TrendingUp className="w-3 h-3 mr-1" />
                                    {stat.trend}
                                </div>
                            </div>
                            <div>
                                <div className="text-4xl font-black">{stat.value}</div>
                                <div className="text-sm text-gray-500 font-bold uppercase tracking-widest">{stat.label}</div>
                            </div>
                        </motion.div>
                    ))}
                </section>

                {/* Company Readiness Section */}
                <section className="space-y-6">
                    <h2 className="text-2xl font-black">Placement Readiness</h2>
                    <CompanyReadiness />
                </section>

                {/* Dynamic Charts & Insights */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    <div className="xl:col-span-2 space-y-8">
                        <PerformanceChart />
                        <StreakCalendar />
                    </div>
                    <div className="space-y-8">
                        <WeakAreaIdentifier />
                        <LeaderBoard />
                    </div>
                </div>

                {/* Recent Activity Footer */}
                <section className="p-8 rounded-3xl glass border border-white/10 h-32 flex items-center justify-between">
                    <div className="flex items-center space-x-8">
                        <div className="flex flex-col">
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Last Assessment</span>
                            <span className="text-lg font-bold">TCS NQT Advanced Mock</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Score</span>
                            <span className="text-lg font-black text-primary">85/100</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Time Spent</span>
                            <span className="text-lg font-bold">94 mins</span>
                        </div>
                    </div>
                    <Button variant="outline" className="border-white/10 text-white">
                        Review Results
                        <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                </section>
            </main>
        </div>
    );
}
