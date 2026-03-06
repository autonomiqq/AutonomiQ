"use client";

import React from "react";
import { Building2, TrendingUp, Users, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

import { useCompanies } from "@/hooks/useData";

export default function CompanyReadiness() {
    const { data: companies, isLoading, error } = useCompanies();

    if (isLoading) return <div className="grid grid-cols-1 md:grid-cols-3 gap-6">{[1, 2, 3].map(i => <div key={i} className="h-64 w-full bg-white/5 animate-pulse rounded-3xl" />)}</div>;
    if (error) return <div className="p-4 text-red-500 font-bold uppercase text-xs text-center border border-red-500/20 rounded-2xl bg-red-500/5">Failed to fetch placement pool data</div>;

    const readinessData = companies?.map(co => ({
        name: co.name,
        score: Math.floor(Math.random() * 40) + 50, // Mock score for calculation
        percentile: 70 + Math.floor(Math.random() * 25),
        required: 3,
        status: "Ready" // Default status
    })) || [];
    const router = useRouter();

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {readinessData.map((co, i) => (
                <motion.div
                    key={co.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-6 rounded-3xl glass border border-white/10 space-y-6 hover:border-primary/30 transition-all cursor-pointer group"
                    data-testid={`company-card-${co.name.toLowerCase()}`}
                    onClick={() => router.push(`/company/${co.name.toLowerCase()}`)}
                >
                    <div className="flex justify-between items-start">
                        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center font-black text-xl group-hover:bg-primary/20 transition-colors">
                            {co.name[0]}
                        </div>
                        <div className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                            co.status === 'Ready' ? 'bg-green-500/10 text-green-500' :
                                co.status === 'Improving' ? 'bg-blue-500/10 text-blue-500' : 'bg-red-500/10 text-red-500'
                        )}>
                            {co.status}
                        </div>
                    </div>

                    <div className="space-y-1">
                        <h4 className="text-xl font-bold">{co.name} Readiness</h4>
                        <div className="flex items-center text-gray-500 text-xs font-bold uppercase tracking-wider">
                            <TrendingUp className="w-3 h-3 mr-1 text-primary" />
                            {co.percentile}th Percentile
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-end justify-between">
                            <span className="text-4xl font-black">{co.score}%</span>
                            <span className="text-xs text-gray-500 font-bold uppercase mb-1">Target: 85%</span>
                        </div>
                        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                            <div
                                className={cn(
                                    "h-full transition-all duration-1000",
                                    co.status === 'Ready' ? 'bg-green-500' :
                                        co.status === 'Improving' ? 'bg-blue-500' : 'bg-red-500'
                                )}
                                style={{ width: `${co.score}%` }}
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-white/5 flex items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        {co.status === 'Ready' ? (
                            <div className="flex items-center text-green-500">
                                <CheckCircle className="w-3 h-3 mr-2" />
                                Optimal Score Achieved
                            </div>
                        ) : (
                            <div className="flex items-center">
                                <Users className="w-3 h-3 mr-2" />
                                {co.required} More Mocks Recommended
                            </div>
                        )}
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
