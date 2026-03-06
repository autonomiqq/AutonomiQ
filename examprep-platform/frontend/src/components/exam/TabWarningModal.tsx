"use client";

import React from "react";
import { useExamStore } from "@/store/examStore";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, AlertTriangle, AlertCircle } from "lucide-react";
import Button from "@/components/ui/Button";

export default function TabWarningModal() {
    const { isWarningModalOpen, closeWarningModal, tabSwitches } = useExamStore();

    if (!isWarningModalOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-red-950/40 backdrop-blur-xl"
                />

                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    data-testid="tab-warning-modal"
                    className="relative w-full max-w-md bg-[#1a0a0a] border-2 border-red-500/30 rounded-3xl p-8 shadow-[0_0_50px_rgba(239,68,68,0.2)] space-y-8"
                >
                    <div className="flex justify-center">
                        <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 animate-pulse">
                            <ShieldAlert className="w-10 h-10" />
                        </div>
                    </div>

                    <div className="text-center space-y-3">
                        <h2 className="text-3xl font-black text-red-500">Proctoring Alert!</h2>
                        <p className="text-gray-400 font-medium">
                            We detected that you switched tabs or resized the window. This event has been <span className="text-red-400 font-bold uppercase">logged</span>.
                        </p>
                    </div>

                    <div className="bg-red-500/5 border border-red-500/10 rounded-2xl p-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <AlertCircle className="text-red-500 w-5 h-5" />
                            <span className="text-sm font-bold text-gray-300">Total Infractions:</span>
                        </div>
                        <span className="text-2xl font-black text-red-500">{tabSwitches}</span>
                    </div>

                    <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 text-xs text-orange-200/80 leading-relaxed font-medium">
                        <span className="font-bold text-orange-400">Warning:</span> Repeated infractions may lead to automatic disqualification from the assessment.
                    </div>

                    <Button
                        data-testid="return-to-exam"
                        className="w-full h-14 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-lg shadow-lg shadow-red-600/20"
                        onClick={closeWarningModal}
                    >
                        I Understand, Resume Test
                    </Button>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
