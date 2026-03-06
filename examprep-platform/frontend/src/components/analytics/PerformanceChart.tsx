"use client";

import React from "react";
import {
    ResponsiveContainer,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Radar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    BarChart,
    Bar,
    Cell
} from "recharts";
import { motion } from "framer-motion";

const radarData = [
    { subject: 'Verbal', A: 85, fullMark: 100 },
    { subject: 'Quant', A: 65, fullMark: 100 },
    { subject: 'Logic', A: 90, fullMark: 100 },
    { subject: 'Coding', A: 75, fullMark: 100 },
    { subject: 'Behavioral', A: 95, fullMark: 100 },
];

const lineData = [
    { name: 'Attempt 1', tcs: 45, accenture: 52 },
    { name: 'Attempt 2', tcs: 52, accenture: 58 },
    { name: 'Attempt 3', tcs: 48, accenture: 65 },
    { name: 'Attempt 4', tcs: 61, accenture: 72 },
    { name: 'Attempt 5', tcs: 75, accenture: 81 },
];

const barData = [
    { topic: 'Algebra', time: 45, avg: 30 },
    { topic: 'Grammar', time: 15, avg: 22 },
    { topic: 'Recursion', time: 120, avg: 85 },
    { topic: 'Speed', time: 35, avg: 40 },
    { topic: 'Data Interp', time: 65, avg: 50 },
];

export default function PerformanceChart() {
    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Radar Chart: Sectional Proficiency */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-8 rounded-3xl glass border border-white/10 space-y-6"
                >
                    <div className="flex justify-between items-center">
                        <h3 className="text-xl font-bold">Sectional Proficiency</h3>
                        <span className="text-xs text-primary font-black uppercase tracking-widest">IRT Theta Based</span>
                    </div>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                                <PolarAngleAxis dataKey="subject" stroke="#9ca3af" fontSize={12} />
                                <Radar
                                    name="Proficiency"
                                    dataKey="A"
                                    stroke="hsl(var(--primary))"
                                    fill="hsl(var(--primary))"
                                    fillOpacity={0.6}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Line Chart: Improvement Trends */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="p-8 rounded-3xl glass border border-white/10 space-y-6"
                >
                    <h3 className="text-xl font-bold">Improvement Trends</h3>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={lineData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                />
                                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                                <Line type="monotone" dataKey="tcs" stroke="hsl(var(--primary))" strokeWidth={4} dot={{ r: 6, fill: "hsl(var(--primary))" }} activeDot={{ r: 8 }} />
                                <Line type="monotone" dataKey="accenture" stroke="#a855f7" strokeWidth={4} dot={{ r: 6, fill: "#a855f7" }} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>

            {/* Bar Chart: Time Management Analysis */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="p-8 rounded-3xl glass border border-white/10 space-y-6"
            >
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold">Time Per Topic (Seconds)</h3>
                    <div className="flex items-center space-x-4 text-xs font-bold uppercase tracking-wider">
                        <div className="flex items-center"><div className="w-3 h-3 bg-primary rounded-sm mr-2" /> Your Time</div>
                        <div className="flex items-center"><div className="w-3 h-3 bg-white/10 rounded-sm mr-2" /> Global Avg</div>
                    </div>
                </div>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={barData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="topic" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                contentStyle={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                            />
                            <Bar dataKey="time" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="avg" fill="rgba(255,255,255,0.1)" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </motion.div>
        </div>
    );
}
