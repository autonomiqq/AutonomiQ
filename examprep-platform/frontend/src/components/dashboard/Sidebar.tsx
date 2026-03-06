"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    BarChart3,
    BookOpen,
    Trophy,
    Settings,
    LogOut,
    LayoutDashboard,
    Target
} from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
    { icon: LayoutDashboard, label: "Overview", href: "/dashboard" },
    { icon: Target, label: "Exam Patterns", href: "/" },
    { icon: Trophy, label: "Leaderboard", href: "/leaderboard" },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-72 border-r border-white/5 bg-black/40 backdrop-blur-xl h-screen flex flex-col p-6 fixed left-0 top-0">
            <div className="flex items-center space-x-3 mb-10 px-2">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center font-black text-white text-xl">
                    E
                </div>
                <span className="text-xl font-bold tracking-tight">EduTech</span>
            </div>

            <nav className="flex-1 space-y-2">
                {menuItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        data-testid={`sidebar-${item.label.toLowerCase()}`}
                        className={cn(
                            "flex items-center px-4 py-3 rounded-xl transition-all duration-200 font-medium group",
                            pathname === item.href
                                ? "bg-primary text-white premium-shadow"
                                : "text-gray-400 hover:bg-white/5 hover:text-white"
                        )}
                    >
                        <item.icon className={cn(
                            "w-5 h-5 mr-3 transition-transform group-hover:scale-110",
                            pathname === item.href ? "text-white" : "text-gray-500"
                        )} />
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className="pt-6 border-t border-white/5 space-y-2">
                <button className="flex items-center w-full px-4 py-3 rounded-xl text-gray-400 hover:bg-white/5 transition-all">
                    <Settings className="w-5 h-5 mr-3" />
                    Settings
                </button>
                <button className="flex items-center w-full px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all">
                    <LogOut className="w-5 h-5 mr-3" />
                    Logout
                </button>
            </div>
        </aside>
    );
}
