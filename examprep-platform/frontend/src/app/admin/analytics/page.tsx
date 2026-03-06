"use client";

import React from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { BarChart3, Activity, Users, Target } from "lucide-react";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    PieChart,
    Pie,
    Cell
} from "recharts";

const dailyData = [
    { day: "Mon", attempts: 450, activeUsers: 120 },
    { day: "Tue", attempts: 520, activeUsers: 145 },
    { day: "Wed", attempts: 480, activeUsers: 130 },
    { day: "Thu", attempts: 610, activeUsers: 160 },
    { day: "Fri", attempts: 750, activeUsers: 190 },
    { day: "Sat", attempts: 890, activeUsers: 210 },
    { day: "Sun", attempts: 920, activeUsers: 230 },
];

interface CategoryData {
    name: string;
    value: number;
    color: string;
}

const categoryData: CategoryData[] = [
    { name: "Quantitative", value: 35, color: "#3b82f6" },
    { name: "Reasoning", value: 25, color: "#10b981" },
    { name: "Verbal", value: 20, color: "#f59e0b" },
    { name: "Coding", value: 20, color: "#ef4444" },
];

export default function PlatformAnalytics() {
    return (
        <AdminLayout>
            <div className="space-y-10">
                <header>
                    <h1 className="text-3xl font-black tracking-tight flex items-center">
                        <BarChart3 className="w-8 h-8 mr-3 text-primary" />
                        Advanced Platform Analytics
                    </h1>
                    <p className="text-gray-500 font-medium">Deep-dive into student behavior, accuracy trends, and demand forecasts.</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Attempt Velocity Channel */}
                    <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold flex items-center">
                                <Activity className="w-5 h-5 mr-3 text-green-500" />
                                Attempt Velocity (7D)
                            </h2>
                            <span className="text-xs font-black text-green-500 bg-green-500/10 px-3 py-1 rounded-full">+24% WoW</span>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={dailyData}>
                                    <defs>
                                        <linearGradient id="colorAttempts" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="day" stroke="#4b5563" fontSize={12} axisLine={false} tickLine={false} />
                                    <YAxis hide />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: "#111", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px" }}
                                    />
                                    <Area type="monotone" dataKey="attempts" stroke="#3b82f6" fillOpacity={1} fill="url(#colorAttempts)" strokeWidth={3} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* User Engagement Heatmap (Line Chart) */}
                    <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold flex items-center">
                                <Users className="w-5 h-5 mr-3 text-blue-500" />
                                DAU Growth Trend
                            </h2>
                            <span className="text-xs font-black text-blue-500 bg-blue-500/10 px-3 py-1 rounded-full">New Milestone: 230</span>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={dailyData}>
                                    <defs>
                                        <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="day" stroke="#4b5563" fontSize={12} axisLine={false} tickLine={false} />
                                    <YAxis hide />
                                    <Area type="monotone" dataKey="activeUsers" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorUsers)" strokeWidth={3} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 space-y-8 flex flex-col items-center">
                        <h3 className="text-lg font-bold w-full">Distribution by Category</h3>
                        <div className="h-[200px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="w-full space-y-3">
                            {categoryData.map((cat, i) => (
                                <div key={i} className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                                        <span className="text-xs font-bold text-gray-400">{cat.name}</span>
                                    </div>
                                    <span className="text-xs font-black text-white">{cat.value}%</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-2 p-8 rounded-3xl bg-white/[0.03] border border-white/5 space-y-8">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold flex items-center">
                                <Target className="w-5 h-5 mr-3 text-red-500" />
                                Question Calibration Breakdown
                            </h3>
                            <span className="text-xs font-medium text-gray-500 uppercase tracking-widest">Global Accuracy Heatmap</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                                <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none">Accuracy Trend (Quant)</div>
                                <div className="flex items-end justify-between h-20 space-x-1">
                                    {[40, 65, 30, 85, 45, 70, 55].map((h, i) => (
                                        <div key={i} className="flex-1 rounded-t-lg bg-primary hover:bg-primary/80 transition-all cursor-pointer" style={{ height: `${h}%` }} />
                                    ))}
                                </div>
                                <p className="text-[10px] text-gray-500 font-medium">Spike observed in Section 4 difficulty vs attempt rate.</p>
                            </div>
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                                <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none">Dropoff Point (Mock 12)</div>
                                <div className="flex items-end justify-between h-20 space-x-1">
                                    {[90, 85, 70, 40, 20, 15, 10].map((h, i) => (
                                        <div key={i} className="flex-1 rounded-t-lg bg-red-500/50 hover:bg-red-500/70 transition-all cursor-pointer" style={{ height: `${h}%` }} />
                                    ))}
                                </div>
                                <p className="text-[10px] text-gray-500 font-medium font-bold text-red-400 uppercase">Alert: Fatigue detected at Q45+</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
