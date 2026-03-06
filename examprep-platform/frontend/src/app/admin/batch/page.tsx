"use client";

import Link from "next/link";
import React, { useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Cpu, Play, Loader2, CheckCircle, AlertCircle, Wand2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Button from "@/components/ui/Button";

export default function BatchGenerator() {
    const [isGenerating, setIsGenerating] = useState(false);
    const [params, setParams] = useState({ company: "TCS", section: "Quant", count: 5 });
    const [results, setResults] = useState<any[]>([]); // Keeping any[] for results as they vary, but fixing usage

    const handleGenerate = async () => {
        setIsGenerating(true);
        setResults([]);
        try {
            const res = await fetch("http://localhost:8000/api/v1/admin/batch-generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(params)
            });
            const data = await res.json();
            setResults(data.data);
        } catch (e) {
            console.error(e);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-10">
                <header>
                    <h1 className="text-3xl font-black tracking-tight flex items-center">
                        <Cpu className="w-8 h-8 mr-3 text-primary" />
                        Batch AI Question Generator
                    </h1>
                    <p className="text-gray-500 font-medium">Mass-generate high-quality questions using Ollama & LangChain.</p>
                </header>

                <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Company</label>
                        <select
                            value={params.company}
                            onChange={(e) => setParams({ ...params, company: e.target.value })}
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold"
                        >
                            <option>TCS</option>
                            <option>Accenture</option>
                            <option>Capgemini</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Section</label>
                        <select
                            value={params.section}
                            onChange={(e) => setParams({ ...params, section: e.target.value })}
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold"
                        >
                            <option>Quant</option>
                            <option>Reasoning</option>
                            <option>Verbal</option>
                            <option>Technical</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Quantity</label>
                        <input
                            type="number"
                            value={params.count}
                            onChange={(e) => setParams({ ...params, count: parseInt(e.target.value) })}
                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold"
                        />
                    </div>
                    <Button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className="h-12 w-full"
                    >
                        {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
                        Start Batch Job
                    </Button>
                </div>

                <div className="space-y-6">
                    <AnimatePresence>
                        {isGenerating && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0 }}
                                className="p-20 rounded-3xl border-2 border-dashed border-primary/20 bg-primary/5 flex flex-col items-center justify-center space-y-4"
                            >
                                <Wand2 className="w-12 h-12 text-primary animate-pulse" />
                                <div className="text-xl font-black text-white">AI is Crafting Questions...</div>
                                <p className="text-gray-500 text-sm max-w-sm text-center">
                                    Our Llama models are generating, validating, and scoring questions based on {params.company} history.
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="space-y-4">
                        {results.map((q, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="p-6 rounded-2xl bg-white/[0.03] border border-white/5 flex items-start justify-between group"
                            >
                                <div className="space-y-2 max-w-3xl">
                                    <div className="flex items-center space-x-3">
                                        <span className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-black uppercase text-gray-500">#{i + 1}</span>
                                        <span className="text-sm font-bold text-gray-200">{q.question}</span>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <div className="flex items-center text-[10px] font-black uppercase text-green-500">
                                            <CheckCircle className="w-3 h-3 mr-1" />
                                            Correct: {q.correct_answer}
                                        </div>
                                        <div className="text-[10px] font-black uppercase text-gray-500">Score: {Math.round(q.quality_meta.confidence_score * 100)}%</div>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end space-y-2">
                                    {q.quality_meta.auto_approve ? (
                                        <div className="px-3 py-1 rounded-full bg-green-500/10 text-green-500 text-[10px] font-black uppercase border border-green-500/20">
                                            Auto-Approved
                                        </div>
                                    ) : (
                                        <div className="px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-500 text-[10px] font-black uppercase border border-yellow-500/20 flex items-center">
                                            <AlertCircle className="w-3 h-3 mr-1" />
                                            Review Needed
                                        </div>
                                    )}
                                    <Link href="/admin/queue" className="text-[10px] font-black text-primary hover:underline uppercase">View in Queue</Link>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
