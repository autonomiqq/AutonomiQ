"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Database,
    Cpu,
    Settings,
    CheckSquare,
    BarChart3,
    LogOut,
    ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
    { label: "Overview", icon: LayoutDashboard, href: "/admin/dashboard" },
    { label: "Questions", icon: Database, href: "/admin/questions" },
    { label: "Batch AI", icon: Cpu, href: "/admin/batch" },
    { label: "Quality Queue", icon: CheckSquare, href: "/admin/queue" },
    { label: "Companies", icon: Settings, href: "/admin/companies" },
    { label: "Analytics", icon: BarChart3, href: "/admin/analytics" },
];

export default function AdminSidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-72 h-screen fixed left-0 top-0 bg-black/40 backdrop-blur-xl border-r border-white/5 flex flex-col p-6 z-50">
            <div className="flex items-center space-x-3 px-2 mb-10">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                    <ShieldCheck className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-xl font-black tracking-tight text-white">EduAdmin</h1>
                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Control Center</p>
                </div>
            </div>

            <nav className="flex-1 space-y-1">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-300 group",
                                isActive
                                    ? "bg-primary text-white shadow-lg shadow-primary/20"
                                    : "text-gray-500 hover:text-white hover:bg-white/5"
                            )}
                        >
                            <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "group-hover:text-primary")} />
                            <span className="font-bold text-sm tracking-wide">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="pt-6 border-t border-white/5">
                <button className="flex items-center space-x-3 px-4 py-3 rounded-2xl text-red-500 hover:bg-red-500/10 transition-all w-full group">
                    <LogOut className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    <span className="font-bold text-sm">Exit Admin</span>
                </button>
            </div>
        </aside>
    );
}
