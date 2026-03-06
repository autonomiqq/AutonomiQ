"use client";

import React, { useRef } from "react";
import { Share2, Download, Linkedin, Twitter } from "lucide-react";
import html2canvas from "html2canvas";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";

interface ShareProps {
    score: number;
    percentile: number;
    company: string;
}

export default function ShareCard({ score, percentile, company }: ShareProps) {
    const cardRef = useRef<HTMLDivElement>(null);

    const downloadCard = async () => {
        if (!cardRef.current) return;
        const canvas = await html2canvas(cardRef.current, {
            backgroundColor: "#000000",
            scale: 2,
        });
        const link = document.createElement("a");
        link.download = `${company}-result-card.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
    };

    return (
        <div className="p-8 rounded-3xl glass border border-white/10 space-y-6">
            <h3 className="text-xl font-bold flex items-center">
                <Share2 className="w-5 h-5 mr-3 text-primary" />
                Share Your Achievement
            </h3>

            <div className="relative group">
                <div
                    ref={cardRef}
                    className="w-full aspect-video bg-gradient-to-br from-gray-900 to-black rounded-2xl border-2 border-primary/20 p-8 flex flex-col justify-between overflow-hidden relative"
                >
                    {/* Background Pattern */}
                    <div className="absolute inset-0 opacity-10 pointer-events-none">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary rounded-full blur-[100px]" />
                    </div>

                    <div className="flex justify-between items-start relative z-10">
                        <div>
                            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center font-black text-white text-xl">E</div>
                            <div className="text-[10px] font-black text-gray-500 uppercase mt-2 tracking-[0.2em]">EduTech Platform</div>
                        </div>
                        <div className="text-right">
                            <div className="text-xs font-black text-gray-400 uppercase tracking-widest">{company} Mock Exam</div>
                            <div className="text-[10px] text-gray-600 font-bold uppercase mt-1">Certified Result • 2026</div>
                        </div>
                    </div>

                    <div className="space-y-2 relative z-10">
                        <div className="text-4xl font-black text-white">Top {100 - percentile}% Aspirant</div>
                        <div className="flex items-center space-x-4">
                            <div className="px-4 py-1.5 rounded-full bg-primary/20 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/30">
                                Tier-1 Qualifier
                            </div>
                            <div className="text-2xl font-black text-gray-400 tracking-tighter">Score: {score}%</div>
                        </div>
                    </div>

                    <div className="flex justify-between items-end relative z-10">
                        <div className="text-xs text-gray-500 font-medium">Verify at exam.edutech.ai/verify/sh-2b9a</div>
                        <div className="text-xs font-black text-primary uppercase">Elite Achievement</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Button onClick={downloadCard} variant="outline" className="h-12 border-white/10 text-white rounded-2xl">
                    <Download className="w-4 h-4 mr-2" />
                    Download ID
                </Button>
                <Button className="h-12 bg-[#0077b5] hover:bg-[#0077b5]/90 text-white rounded-2xl border-none shadow-lg shadow-blue-500/20">
                    <Linkedin className="w-4 h-4 mr-2" />
                    Post to Feed
                </Button>
            </div>
        </div>
    );
}
