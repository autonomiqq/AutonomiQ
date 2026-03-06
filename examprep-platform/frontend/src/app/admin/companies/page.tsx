"use client";

import React, { useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Plus, Save } from "lucide-react";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";

const initialCompanies = [
    {
        id: "1", name: "TCS", sections: [
            { name: "Verbal", questions: 24, time: 30, negative: 0 },
            { name: "Reasoning", questions: 30, time: 50, negative: 0 },
            { name: "Numerical", questions: 26, time: 40, negative: 0 },
        ]
    },
    {
        id: "2", name: "Accenture", sections: [
            { name: "Cognitive", questions: 50, time: 75, negative: 0 },
            { name: "Technical", questions: 40, time: 60, negative: 0 },
        ]
    }
];

export default function CompanyConfig() {
    const [companies, setCompanies] = useState(initialCompanies);

    return (
        <AdminLayout>
            <div className="space-y-10">
                <header className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight">Exam Pattern Editor</h1>
                        <p className="text-gray-500 font-medium">Define company formats and grading rules.</p>
                    </div>
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Add New Company
                    </Button>
                </header>

                <div className="grid grid-cols-1 gap-8">
                    {companies.map((company) => (
                        <div key={company.id} className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 space-y-6">
                            <div className="flex justify-between items-center border-b border-white/5 pb-6">
                                <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-xl">
                                        {company.name[0]}
                                    </div>
                                    <h3 className="text-2xl font-black">{company.name} Pattern</h3>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <Button variant="outline" className="border-white/10">Duplicate</Button>
                                    <Button variant="outline" className="border-red-500/20 text-red-500 hover:bg-red-500/10">Delete</Button>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="grid grid-cols-5 gap-4 px-4 text-[10px] font-black text-gray-500 uppercase tracking-widest">
                                    <div className="col-span-2 text-left">Section Name</div>
                                    <div className="text-center">Questions</div>
                                    <div className="text-center">Time (Min)</div>
                                    <div className="text-center">Negative Mark</div>
                                </div>

                                {company.sections.map((section, idx) => (
                                    <motion.div
                                        key={idx}
                                        className="grid grid-cols-5 gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 items-center"
                                    >
                                        <div className="col-span-2 font-bold text-gray-200">{section.name}</div>
                                        <div className="flex justify-center">
                                            <div className="px-4 py-2 rounded-xl bg-black/40 border border-white/10 text-xs font-black w-20 text-center">
                                                {section.questions}
                                            </div>
                                        </div>
                                        <div className="flex justify-center">
                                            <div className="px-4 py-2 rounded-xl bg-black/40 border border-white/10 text-xs font-black w-20 text-center">
                                                {section.time}m
                                            </div>
                                        </div>
                                        <div className="flex justify-center text-red-500 font-black">
                                            -{section.negative}
                                        </div>
                                    </motion.div>
                                ))}

                                <button className="w-full p-4 rounded-2xl border-2 border-dashed border-white/5 text-gray-500 font-bold hover:border-primary/20 hover:text-primary transition-all flex items-center justify-center text-sm">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add New Section
                                </button>
                            </div>

                            <div className="flex justify-end pt-4">
                                <Button className="px-10 h-12">
                                    <Save className="w-4 h-4 mr-2" />
                                    Save Pattern Changes
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AdminLayout>
    );
}
