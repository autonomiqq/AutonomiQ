"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    Building2,
    Users,
    MapPin,
    Globe,
    ChevronRight,
    Clock,
    ListTodo,
    ShieldCheck,
    Zap,
    Play
} from "lucide-react";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";
import Sidebar from "@/components/dashboard/Sidebar";
import { examService } from "@/lib/api";

const companyPatterns: Record<string, any> = {
    tcs: {
        name: "TCS",
        fullName: "Tata Consultancy Services",
        location: "Mumbai, India",
        employees: "600,000+",
        desc: "TCS iON Digital Assessment for NQT (National Qualifier Test). Focused on verbal, reasoning, numerical and coding.",
        sections: [
            { name: "Verbal Ability", q: 24, time: 30 },
            { name: "Logical Reasoning", q: 30, time: 50 },
            { name: "Numerical Ability", q: 26, time: 40 },
            { name: "Programming Logic", q: 10, time: 20 },
            { name: "Hands-on Coding", q: 2, time: 60 },
        ],
        rules: [
            "Strict section-wise timing enforced.",
            "Cannot jump between sections.",
            "No negative marking.",
            "Fullscreen mode mandatory."
        ]
    },
    accenture: {
        name: "Accenture",
        fullName: "Accenture Global",
        location: "Dublin, Ireland",
        employees: "700,000+",
        desc: "Integrated Cognitive and Technical assessment followed by a specialized coding challenge.",
        sections: [
            { name: "Cognitive Assessment", q: 50, time: 75 },
            { name: "Technical Assessment", q: 40, time: 60 },
            { name: "Coding Challenge", q: 2, time: 45 },
            { name: "Communication Assessment", q: 1, time: 20 },
        ],
        rules: [
            "No specific section timing; total time per assessment.",
            "Negative marking may apply in technical rounds.",
            "Auto-save enabled for coding."
        ]
    }
};

export default function CompanyProfile() {
    const { id } = useParams() as { id: string };
    const router = useRouter();
    const [isStarting, setIsStarting] = useState(false);

    const company = companyPatterns[id] || companyPatterns.tcs;

    const handleStartExam = async (mode: 'mock' | 'practice', sectionName?: string) => {
        setIsStarting(true);
        try {
            const res = await examService.startExam(id.toUpperCase(), mode, sectionName);
            const { session_id } = res.data;
            router.push(`/exam/${session_id}`);
        } catch (err) {
            console.error(err);
            // For demo, if API fails, just redirect to a mock sessionId
            router.push(`/exam/demo-session-tcs`);
        } finally {
            setIsStarting(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            <Sidebar />

            <main className="flex-1 ml-72 p-10 space-y-12">
                {/* Banner */}
                <div className="relative h-64 rounded-3xl overflow-hidden glass border border-white/5">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-purple-600/30 backdrop-blur-3xl" />
                    <div className="relative h-full flex items-center px-10 space-x-8">
                        <div className="w-32 h-32 rounded-3xl bg-white flex items-center justify-center p-6 shadow-2xl">
                            <span className="text-4xl font-black text-black uppercase">{company.name[0]}</span>
                        </div>
                        <div className="space-y-2">
                            <h1 className="text-5xl font-black">{company.fullName}</h1>
                            <div className="flex items-center space-x-6 text-gray-300 font-medium">
                                <div className="flex items-center"><MapPin className="w-4 h-4 mr-2" />{company.location}</div>
                                <div className="flex items-center"><Users className="w-4 h-4 mr-2" />{company.employees}</div>
                                <div className="flex items-center text-primary"><Globe className="w-4 h-4 mr-2" />Official Website</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Left Column - Details */}
                    <div className="lg:col-span-2 space-y-10">
                        <section className="space-y-4">
                            <h2 className="text-2xl font-black flex items-center">
                                <Building2 className="w-6 h-6 mr-3 text-primary" />
                                Company Overview
                            </h2>
                            <p className="text-gray-400 text-lg leading-relaxed font-medium">
                                {company.desc}
                            </p>
                        </section>

                        <section className="space-y-6">
                            <h2 className="text-2xl font-black flex items-center">
                                <ListTodo className="w-6 h-6 mr-3 text-primary" />
                                Exam Pattern (2024 Version)
                            </h2>
                            <div className="space-y-4">
                                {company.sections.map((sec: any, i: number) => (
                                    <div
                                        key={i}
                                        onClick={() => handleStartExam('practice', sec.name)}
                                        className="flex items-center justify-between p-5 rounded-2xl glass border border-white/5 hover:border-primary/40 hover:bg-primary/5 hover:-translate-y-1 cursor-pointer transition-all group shadow-sm hover:shadow-primary/20"
                                    >
                                        <div className="flex items-center space-x-4">
                                            <div className="w-10 h-10 rounded-xl bg-white/5 group-hover:bg-primary/20 flex items-center justify-center text-gray-400 group-hover:text-primary font-bold transition-colors">
                                                {i + 1}
                                            </div>
                                            <div className="font-bold text-lg group-hover:text-primary transition-colors">{sec.name}</div>
                                        </div>
                                        <div className="flex items-center space-x-8">
                                            <div className="flex items-center text-gray-400 font-medium group-hover:text-gray-300">
                                                <Zap className="w-4 h-4 mr-2 text-yellow-500" />
                                                {sec.q} Questions
                                            </div>
                                            <div className="flex items-center text-gray-400 font-medium group-hover:text-gray-300">
                                                <Clock className="w-4 h-4 mr-2 text-blue-500" />
                                                {sec.time} mins
                                            </div>
                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center text-primary font-bold text-sm">
                                                Practice <ChevronRight className="w-4 h-4 ml-1" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    {/* Right Column - Actions & Rules */}
                    <div className="space-y-10">
                        <section className="p-8 rounded-3xl glass-dark border border-primary/20 space-y-6 premium-shadow">
                            <h3 className="text-xl font-bold">Ready to Practice?</h3>
                            <p className="text-gray-400 text-sm font-medium">
                                Start a full-length mock exam simulating actual conditions, or practice individual sections.
                            </p>
                            <div className="space-y-3">
                                <Button
                                    className="w-full justify-start"
                                    data-testid="start-mock-exam"
                                    onClick={() => handleStartExam('mock')}
                                    disabled={isStarting}
                                >
                                    <Play className="w-4 h-4 mr-3 fill-current" />
                                    {isStarting ? "Initializing..." : "Start Full Mock Exam"}
                                </Button>
                                <Button
                                    variant="outline"
                                    className="w-full justify-start border-white/10 text-white"
                                    onClick={() => handleStartExam('practice')}
                                >
                                    <Zap className="w-4 h-4 mr-3" />
                                    Practice Mode (Free)
                                </Button>
                            </div>
                        </section>

                        <section className="p-8 rounded-3xl bg-white/5 border border-white/5 space-y-6">
                            <h3 className="text-xl font-bold flex items-center text-primary">
                                <ShieldCheck className="w-5 h-5 mr-3" />
                                Exam Rules
                            </h3>
                            <ul className="space-y-4">
                                {company.rules.map((rule: string, i: number) => (
                                    <li key={i} className="flex items-start text-sm text-gray-400 font-medium">
                                        <ChevronRight className="w-4 h-4 mr-2 text-primary mt-0.5 shrink-0" />
                                        {rule}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
}
