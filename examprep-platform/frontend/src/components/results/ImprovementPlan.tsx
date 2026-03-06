"use client";

import React from "react";
import { Lightbulb, Calendar, ArrowRight, BookOpen, Brain } from "lucide-react";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";

interface Topic {
    name: string;
    timeToImprove: string;
    priority: "High" | "Medium" | "Low";
}

interface ImprovementProps {
    topics: Topic[];
    nextMockDate: string;
}

export default function ImprovementPlan({ topics, nextMockDate }: ImprovementProps) {
    return (
        <div className="p-8 rounded-3xl glass border border-white/10 space-y-8 bg-primary/[0.02]">
            <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                    <Brain className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                    <h3 className="text-xl font-bold">Personalized Improvement Plan</h3>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">AI-Generated based on your attempt gaps</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-tighter flex items-center">
                        <Lightbulb className="w-3 h-3 mr-2 text-yellow-500" />
                        Core Areas to Strengthen
                    </h4>
                    <div className="space-y-3">
                        {topics.map((topic, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between group hover:border-primary/20 transition-all"
                            >
                                <div className="flex items-center space-x-3">
                                    <div className={`w-1.5 h-1.5 rounded-full ${topic.priority === 'High' ? 'bg-red-500' : 'bg-orange-500'}`} />
                                    <span className="font-bold text-gray-200">{topic.name}</span>
                                </div>
                                <div className="text-xs font-black text-primary uppercase">{topic.timeToImprove} Effort</div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-tighter flex items-center">
                        <Calendar className="w-3 h-3 mr-2 text-blue-500" />
                        Next Steps
                    </h4>
                    <div className="p-6 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-400">Next Recommended Mock:</span>
                            <span className="text-sm font-black text-white">{nextMockDate}</span>
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed italic">
                            "We recommend finishing the **Data Interp** advanced module before attempting your next TCS NQT mock."
                        </p>
                        <Button className="w-full h-11 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/20 shadow-none">
                            Start Recommended Practice
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
