"use client";

import React from "react";
import { useExamStore } from "@/store/examStore";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle, AlertCircle, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";

interface SubmitModalProps {
    onSubmit: () => void;
}

export default function SubmitModal({ onSubmit }: SubmitModalProps) {
    const {
        isSubmitModalOpen,
        setSubmitModalOpen,
        questions,
        statuses
    } = useExamStore();

    if (!isSubmitModalOpen) return null;

    const stats = {
        answered: Object.values(statuses).filter(s => s === 'answered').length,
        marked: Object.values(statuses).filter(s => s === 'marked').length,
        pending: questions.length - Object.values(statuses).filter(s => s === 'answered' || s === 'marked').length
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/80 backdrop-blur-md"
                    onClick={() => setSubmitModalOpen(false)}
                />

                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="relative w-full max-w-lg bg-background border border-white/10 rounded-3xl p-8 shadow-2xl space-y-8"
                >
                    <div className="text-center space-y-2">
                        <h2 className="text-3xl font-black">Final Submission</h2>
                        <p className="text-gray-400 font-medium">Are you sure you want to end your exam? You won't be able to change your answers later.</p>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <StatCard icon={<CheckCircle2 className="text-green-500 w-4 h-4" />} count={stats.answered} label="Answered" color="bg-green-500/10 border-green-500/20" />
                        <StatCard icon={<AlertCircle className="text-purple-500 w-4 h-4" />} count={stats.marked} label="Marked" color="bg-purple-500/10 border-purple-500/20" />
                        <StatCard icon={<Circle className="text-gray-500 w-4 h-4" />} count={stats.pending} label="Pending" color="bg-white/5 border-white/5" />
                    </div>

                    {stats.pending > 0 && (
                        <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-start space-x-3 text-sm text-yellow-200/80">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            <p>You have <span className="font-bold">{stats.pending}</span> unanswered questions. We recommend reviewing them before submitting.</p>
                        </div>
                    )}

                    <div className="flex space-x-4">
                        <Button
                            variant="outline"
                            className="flex-1 rounded-2xl border-white/10 text-white"
                            onClick={() => setSubmitModalOpen(false)}
                        >
                            Back to Exam
                        </Button>
                        <Button
                            data-testid="confirm-submit"
                            className="flex-1 rounded-2xl bg-primary hover:bg-primary/90 premium-shadow"
                            onClick={onSubmit}
                        >
                            Confirm Submit
                        </Button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}

function StatCard({ icon, count, label, color }: { icon: React.ReactNode, count: number, label: string, color: string }) {
    return (
        <div className={`p-4 rounded-2xl border ${color} text-center space-y-1`}>
            <div className="flex justify-center mb-1">{icon}</div>
            <div className="text-2xl font-black">{count}</div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-500">{label}</div>
        </div>
    );
}
