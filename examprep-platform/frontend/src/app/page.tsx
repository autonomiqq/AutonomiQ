"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Trophy, Zap, Shield, BookOpen } from "lucide-react";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const companies = [
  { id: "tcs", name: "TCS", color: "from-blue-500 to-indigo-600", desc: "Digital & NQT Preparation" },
  { id: "accenture", name: "Accenture", color: "from-purple-500 to-pink-600", desc: "Cognitive & Technical Prep" },
  { id: "capgemini", name: "Capgemini", color: "from-cyan-500 to-blue-600", desc: "Pseudocode & Game-based" },
  { id: "infosys", name: "Infosys", color: "from-orange-500 to-red-600", desc: "System Engineer Prep" },
  { id: "wipro", name: "Wipro", color: "from-green-500 to-teal-600", desc: "Elite & Turbo NLTH" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/20 blur-[120px] rounded-full -z-10 opacity-50" />

        <div className="max-w-7xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center px-4 py-2 rounded-full glass border border-white/10 text-primary-foreground/80 text-sm font-medium"
          >
            <Zap className="w-4 h-4 mr-2 text-yellow-400" />
            AI-Powered Exam Preparation Platform
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-8xl font-black tracking-tight"
          >
            Master Your <span className="text-primary italic">Placements.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto text-xl text-gray-400 font-medium"
          >
            Experience realistic mock exams for top IT companies.
            Adaptive learning, real-time proctoring, and deep analytics.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center space-x-4 pt-4"
          >
            <Link href="/dashboard" data-testid="get-started-button">
              <Button size="lg" className="rounded-full">
                Get Started Free
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="rounded-full">
              Explore Patterns
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Stats/Features Section */}
      <section className="py-20 px-6 glass-dark border-y border-white/5">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            { icon: Trophy, title: "7 Target Companies", desc: "Specific patterns for TCS, Accenture, Capgemini and more." },
            { icon: Shield, title: "Proctoring Simulation", desc: "Experience real-world exam constraints and tracking." },
            { icon: BookOpen, title: "AI-Powered Analysis", desc: "Detailed weak-area detection and score predictions." },
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center text-center space-y-4"
            >
              <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 text-primary">
                <feature.icon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold">{feature.title}</h3>
              <p className="text-gray-400">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Company Selection */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl font-bold">Choose Your Target</h2>
          <p className="text-gray-400">Select a company to explore patterns and start practicing.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {companies.map((co, i) => (
            <motion.div
              key={co.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -10 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="group relative h-64 rounded-3xl overflow-hidden glass border border-white/10 p-8 flex flex-col justify-end"
            >
              <div className={cn("absolute inset-0 bg-gradient-to-br opacity-10 group-hover:opacity-20 transition-opacity", co.color)} />
              <div className="relative z-10 space-y-2">
                <h3 className="text-3xl font-black">{co.name}</h3>
                <p className="text-gray-400 font-medium">{co.desc}</p>
                <Link
                  href={`/company/${co.id}`}
                  data-testid={`explore-${co.id}`}
                  className="inline-flex items-center text-primary font-bold pt-4 group-hover:translate-x-2 transition-transform"
                >
                  Explore Now
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 text-center text-gray-500 text-sm">
        <p>© 2026 EduTech Placement Platform. Powered by AI Engine v2.0</p>
      </footer>
    </div>
  );
}
