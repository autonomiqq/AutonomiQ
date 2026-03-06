"use client";

import React, { useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Database, Plus, Search, Filter, FileUp, Edit2, Trash } from "lucide-react";
import Button from "@/components/ui/Button";

export default function QuestionManager() {
    return (
        <AdminLayout>
            <div className="space-y-10">
                <header className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight flex items-center">
                            <Database className="w-8 h-8 mr-3 text-primary" />
                            Question Repository
                        </h1>
                        <p className="text-gray-500 font-medium">Manage, edit, and audit the entire platform question bank.</p>
                    </div>
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" className="border-white/10">
                            <FileUp className="w-4 h-4 mr-2" />
                            Import CSV
                        </Button>
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Question
                        </Button>
                    </div>
                </header>

                <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 space-y-6">
                    <div className="flex items-center space-x-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                                placeholder="Search by text, ID or topic..."
                                className="w-full bg-black/40 border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-sm"
                            />
                        </div>
                        <Button variant="outline" className="border-white/10 px-6">
                            <Filter className="w-4 h-4 mr-2" />
                            Filters
                        </Button>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-white/5 bg-black/20">
                        <table className="w-full text-left">
                            <thead className="bg-white/5 border-b border-white/5">
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest">Question Details</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest">Tags</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest text-center">Difficulty</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <tr key={i} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-6 py-6 max-w-lg">
                                            <div className="space-y-1">
                                                <p className="text-sm font-bold text-gray-200 line-clamp-2">
                                                    {i % 2 === 0 ? "Identify the synonym for 'Ephemeral' from the given options..." : "If a train traveling at 60km/h crosses a pole in 9 seconds, what is its length?"}
                                                </p>
                                                <span className="text-[10px] font-mono text-gray-600">ID: Q-9BA24-{i}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="flex flex-wrap gap-2">
                                                <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-black uppercase">TCS</span>
                                                <span className="px-2 py-0.5 rounded-md bg-white/5 text-gray-400 text-[10px] font-black uppercase">Quant</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 text-center">
                                            <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-[10px] font-black uppercase border border-blue-500/20">
                                                Medium
                                            </span>
                                        </td>
                                        <td className="px-6 py-6 text-right">
                                            <div className="flex items-center justify-end space-x-2">
                                                <button className="p-2 rounded-lg hover:bg-white/5 text-gray-500 hover:text-white transition-colors">
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button className="p-2 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-500 transition-colors">
                                                    <Trash className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex justify-between items-center px-4">
                        <span className="text-xs text-gray-500 font-medium tracking-tight">Showing 5 of 5,400 questions</span>
                        <div className="flex items-center space-x-2">
                            <Button variant="outline" className="h-8 text-[10px] px-3 border-white/5">Prev</Button>
                            <Button variant="outline" className="h-8 text-[10px] px-3 border-white/5">Next</Button>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
