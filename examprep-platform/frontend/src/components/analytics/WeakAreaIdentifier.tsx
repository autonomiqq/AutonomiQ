"use client";

import React from "react";
import { AlertCircle, Target, ArrowRight, BookOpen, Zap } from "lucide-react";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";

const weakTopics = [
    { topic: "Dynamic Programming", mastery: 35, questions: 12, impact: "High" },
    { topic: "Probability", mastery: 42, questions: 8, impact: "Medium" },
    { topic: "RC Passages", mastery: 48, questions: 15, impact: "Medium" },
    { topic: "Object Oriented Design", mastery: 52, questions: 10, impact: "Low" },
];

export default function WeakAreaIdentifier() {
    return (
        <div className="p-8 rounded-3xl glass border border-white/10 space-y-8 h-full">
            <div className="space-y-2">
                <h3 className="text-xl font-bold flex items-center">
                    <AlertCircle className="w-5 h-5 mr-3 text-red-500" />
                    Weak Area Identification
                </h3>
                <p className="text-gray-500 text-sm font-medium">Based on your last 5 mock tests and practice sessions.</p>
            </div>

            <div className="space-y-4">
                {weakTopics.map((item, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="group flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all"
                    >
                        <div className="space-y-1">
                            <div className="font-bold text-gray-200">{item.topic}</div>
                            <div className="flex items-center space-x-3">
                                <span className={`text-[10px] font-black uppercase tracking-widest ${item.impact === 'High' ? 'text-red-500' : 'text-orange-500'}`}>
                                    {item.impact} Impact
                                </span>
                                <span className="text-[10px] text-gray-500 font-bold uppercase">{item.questions} Pending Qs</span>
                            </div>
                        </div>
                        <div className="text-right space-y-2">
                            <div className="text-sm font-black text-white">{item.mastery}% Mastery</div>
                            <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-red-500"
                                    style={{ width: `${item.mastery}%` }}
                                />
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="pt-4 space-y-4">
                <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 space-y-3">
                    <h4 className="text-sm font-bold text-primary flex items-center">
                        <Target className="w-4 h-4 mr-2" />
                        Recommended Focus
                    </h4>
                    <p className="text-xs text-gray-400 leading-relaxed font-medium">
                        You spend 120s on average on **Dynamic Programming**. Practicing 15 more medium-level DP questions could boost your TCS NQT score by ~8 points.
                    </p>
                    <Button size="sm" className="w-full h-10 group">
                        <Zap className="w-3 h-3 mr-2 fill-current" />
                        Enter Focus Mode
                        <ArrowRight className="w-3 h-3 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
