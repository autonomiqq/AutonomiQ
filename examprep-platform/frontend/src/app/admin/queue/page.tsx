"use client";

import React, { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { CheckSquare, Check, X, Edit3, MessageSquareWarning } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Button from "@/components/ui/Button";

export default function QualityQueue() {
    const [queue, setQueue] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("http://localhost:8000/api/v1/admin/review-queue")
            .then(res => res.json())
            .then(data => {
                setQueue(data);
                setLoading(false);
            });
    }, []);

    const handleAction = async (id: string, action: "approve" | "reject") => {
        try {
            await fetch(`http://localhost:8000/api/v1/admin/review/${id}/${action}`, { method: "POST" });
            setQueue(queue.filter(q => q.id !== id));
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-10">
                <header>
                    <h1 className="text-3xl font-black tracking-tight flex items-center">
                        <CheckSquare className="w-8 h-8 mr-3 text-yellow-500" />
                        Quality Review Queue
                    </h1>
                    <p className="text-gray-500 font-medium">Human-in-the-loop review for AI generated questions below threshold.</p>
                </header>

                {loading ? (
                    <div>Loading queue...</div>
                ) : queue.length === 0 ? (
                    <div className="p-20 rounded-3xl border-2 border-dashed border-white/5 flex flex-col items-center justify-center space-y-4">
                        <Check className="w-12 h-12 text-green-500/50" />
                        <div className="text-xl font-black text-gray-500 text-center uppercase tracking-widest">Queue is Clear</div>
                        <p className="text-gray-600 text-sm">All AI questions have been audited or auto-approved.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between px-4">
                            <span className="text-xs font-black text-gray-500 uppercase tracking-widest">{queue.length} Questions Pending Review</span>
                        </div>

                        <div className="space-y-4">
                            <AnimatePresence>
                                {queue.map((q) => (
                                    <motion.div
                                        key={q.id}
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 space-y-6"
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="space-y-4 flex-1">
                                                <div className="flex items-center space-x-3">
                                                    <span className="px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-500 text-[10px] font-black uppercase border border-yellow-500/20">
                                                        UNCERTAIN (SCORE: {Math.round(q.quality_meta?.confidence_score * 100 || 0)}%)
                                                    </span>
                                                    <span className="text-xs font-bold text-gray-500 tracking-tighter uppercase">{q.company} • {q.section_type}</span>
                                                </div>
                                                <h3 className="text-xl font-bold leading-relaxed">{q.question}</h3>

                                                <div className="grid grid-cols-2 gap-4">
                                                    {q.options.map((opt: string, i: number) => (
                                                        <div
                                                            key={i}
                                                            className={`p-3 rounded-xl border flex items-center justify-between ${opt === q.correct_answer ? 'bg-green-500/5 border-green-500/20 text-green-500' : 'bg-white/5 border-white/5 text-gray-400'}`}
                                                        >
                                                            <span className="text-sm font-medium">{opt}</span>
                                                            {opt === q.correct_answer && <Check className="w-4 h-4" />}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="ml-8 space-y-3 shrink-0">
                                                <div className="p-4 rounded-2xl bg-red-500/5 border border-red-500/10 space-y-2 max-w-[240px]">
                                                    <div className="flex items-center text-red-400 text-[10px] font-black uppercase uppercase tracking-widest">
                                                        <MessageSquareWarning className="w-3 h-3 mr-1" />
                                                        AI Warnings
                                                    </div>
                                                    <ul className="text-[10px] text-red-300 font-medium list-disc pl-4 space-y-1">
                                                        {q.quality_meta?.errors?.map((err: string, i: number) => <li key={i}>{err}</li>)}
                                                        {q.quality_meta?.warnings?.map((err: string, i: number) => <li key={i}>{err}</li>)}
                                                        {(!q.quality_meta?.errors && !q.quality_meta?.warnings) && <li>Logic calibration required</li>}
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-white/5 pt-6">
                                            <div className="flex items-center space-x-4">
                                                <button className="flex items-center text-xs font-black text-gray-500 hover:text-white transition-colors uppercase tracking-widest">
                                                    <Edit3 className="w-4 h-4 mr-2" />
                                                    Manual Edit
                                                </button>
                                            </div>
                                            <div className="flex items-center space-x-4">
                                                <Button
                                                    onClick={() => handleAction(q.id, "reject")}
                                                    variant="outline"
                                                    className="border-red-500/20 text-red-500 hover:bg-red-500/10 px-8 h-12"
                                                >
                                                    <X className="w-4 h-4 mr-2" />
                                                    Reject
                                                </Button>
                                                <Button
                                                    onClick={() => handleAction(q.id, "approve")}
                                                    className="px-8 h-12"
                                                >
                                                    <Check className="w-4 h-4 mr-2" />
                                                    Approve & Publish
                                                </Button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
