"use client";

import React, { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { SystemStatus } from "@/components/admin/SystemStatus";
import { Users, BookOpen, CheckCircle, AlertTriangle, TrendingUp, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

export default function AdminDashboard() {
    const [stats, setStats] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetch("http://localhost:8000/api/v1/admin/stats/overview")
            .then(res => {
                if (!res.ok) throw new Error("Failed to fetch statistics");
                return res.json();
            })
            .then(data => {
                setStats(data);
                setError(null);
            })
            .catch(err => {
                console.error(err);
                setError("Could not connect to the analytics service.");
            });
    }, []);

    if (error) return <AdminLayout><div className="p-10 text-red-500 bg-red-500/10 rounded-2xl border border-red-500/20">{error}</div></AdminLayout>;
    if (!stats) return <AdminLayout><div>Loading...</div></AdminLayout>;

    const cards = [
        { label: "Total Users", value: stats?.total_users ?? 0, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
        { label: "Daily Active", value: stats?.daily_active_users ?? 0, icon: TrendingUp, color: "text-green-500", bg: "bg-green-500/10" },
        { label: "Total Questions", value: stats?.total_questions ?? 0, icon: BookOpen, color: "text-primary", bg: "bg-primary/10" },
        { label: "Avg Accuracy", value: `${Math.round((stats?.avg_accuracy ?? 0) * 100)}%`, icon: CheckCircle, color: "text-yellow-500", bg: "bg-yellow-500/10" },
    ];

    const companyData = stats?.most_attempted_companies || [];

    return (
        <AdminLayout>
            <div className="space-y-10">
                <header className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight">Executive Dashboard</h1>
                        <p className="text-gray-500 font-medium">Platform-wide overview and auditing.</p>
                        <SystemStatus />
                    </div>
                    <div className="flex items-center space-x-2 text-xs font-black text-primary px-4 py-2 bg-primary/10 rounded-xl border border-primary/20">
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        LIVE FEED
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {cards.map((card, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 space-y-4 group hover:border-white/10 transition-all"
                        >
                            <div className={`w-12 h-12 rounded-2xl ${card.bg} flex items-center justify-center ${card.color}`}>
                                <card.icon className="w-6 h-6" />
                            </div>
                            <div className="space-y-1">
                                <div className="text-sm font-bold text-gray-500 uppercase tracking-widest">{card.label}</div>
                                <div className="text-4xl font-black">{card.value}</div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Chart: Company Traffic */}
                    <div className="lg:col-span-2 p-8 rounded-3xl bg-white/[0.03] border border-white/5 space-y-8">
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-bold">Company Demand Map</h3>
                            <button className="text-xs font-black text-primary flex items-center group">
                                VIEW DETAILS <ArrowUpRight className="w-3 h-3 ml-1 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                            </button>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={companyData}>
                                    <XAxis dataKey="name" stroke="#4b5563" fontSize={12} axisLine={false} tickLine={false} />
                                    <YAxis hide />
                                    <Tooltip
                                        cursor={{ fill: "rgba(255,255,255,0.05)" }}
                                        contentStyle={{ backgroundColor: "#111", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                                    />
                                    <Bar dataKey="count" radius={[8, 8, 8, 8]} barSize={40}>
                                        {companyData.map((_: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={index === 0 ? "hsl(var(--primary))" : "#374151"} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Question Health */}
                    <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 space-y-8">
                        <h3 className="text-xl font-bold">Question Health</h3>
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="w-3 h-3 rounded-full bg-green-500" />
                                    <span className="text-sm font-bold text-gray-400">Well Calibrated</span>
                                </div>
                                <span className="font-black">{stats?.question_health?.well_calibrated ?? 0}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                                    <span className="text-sm font-bold text-gray-400">Too Easy</span>
                                </div>
                                <span className="font-black">{stats?.question_health?.too_easy ?? 0}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="w-3 h-3 rounded-full bg-red-500" />
                                    <span className="text-sm font-bold text-gray-400">Too Hard</span>
                                </div>
                                <span className="font-black">{stats?.question_health?.too_hard ?? 0}</span>
                            </div>

                            <div className="p-4 rounded-2xl bg-red-400/5 border border-red-400/10 flex items-start space-x-3">
                                <AlertTriangle className="w-5 h-5 text-red-400 mt-1 shrink-0" />
                                <p className="text-xs text-red-300 leading-relaxed">
                                    <span className="font-bold">Recommendation:</span> Replace 8 "Too Hard" questions in the Accenture Quant section to maintain engagement.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
