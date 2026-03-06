"use client";

import React, { useEffect, useCallback, useRef } from "react";
import { useExamStore } from "@/store/examStore";
import {
    ChevronLeft,
    ChevronRight,
    Flag,
    CheckCircle2,
    Maximize,
    AlertCircle
} from "lucide-react";
import QuestionNavigator from "./QuestionNavigator";
import QuestionRenderer from "./QuestionRenderer";
import ExamTimer from "./ExamTimer";
import SubmitModal from "./SubmitModal";
import TabWarningModal from "./TabWarningModal";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface ExamInterfaceProps {
    sessionId: string;
    initialData: any;
}

export default function ExamInterface({ sessionId, initialData }: ExamInterfaceProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    const {
        questions,
        currentIndex,
        nextQuestion,
        prevQuestion,
        markForReview,
        initializeExam,
        addTabSwitch,
        setSubmitModalOpen,
        totalTimeLeft,
        syncAnswers
    } = useExamStore();

    const currentQuestion = questions[currentIndex];

    // Initialize store
    useEffect(() => {
        if (initialData && initialData.questions) {
            initializeExam(initialData.questions, initialData.totalDurationSeconds || 3600);
        }
    }, [initialData, initializeExam]);

    // Proctoring Hooks
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === "hidden") {
                addTabSwitch();
            }
        };

        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            e.preventDefault();
            e.returnValue = "";
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("beforeunload", handleBeforeUnload);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("beforeunload", handleBeforeUnload);
        };
    }, [addTabSwitch]);

    // Batch Sync Effect (Every 10 seconds)
    useEffect(() => {
        const interval = setInterval(() => {
            syncAnswers(sessionId);
        }, 10000);
        return () => clearInterval(interval);
    }, [sessionId, syncAnswers]);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            containerRef.current?.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    };

    const handleSubmitExam = () => {
        console.log("Submitting context to backend for session:", sessionId);
        window.location.href = `/results/${sessionId}`;
    };

    if (!questions.length) return null;

    return (
        <div ref={containerRef} className="h-screen flex flex-col bg-background text-foreground overflow-hidden select-none">
            {/* Top Header */}
            <header className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-black/40 backdrop-blur-xl shrink-0">
                <div className="flex items-center space-x-6">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-bold text-white">E</div>
                    <div className="h-6 w-px bg-white/10" />
                    <h2 className="font-bold text-sm text-gray-400 uppercase tracking-widest">{initialData?.company || "Assessment"} Session</h2>
                </div>

                <div className="flex items-center space-x-4">
                    <button
                        onClick={toggleFullscreen}
                        className="p-2 rounded-lg hover:bg-white/5 text-gray-500 hover:text-white transition-colors"
                        title="Toggle Fullscreen"
                    >
                        <Maximize className="w-5 h-5" />
                    </button>
                    <Button
                        variant="outline"
                        className="border-red-500/20 text-red-500 hover:bg-red-500/10 rounded-xl px-6 h-10 text-xs font-black uppercase"
                        onClick={() => setSubmitModalOpen(true)}
                    >
                        End Test
                    </Button>
                </div>
            </header>

            {/* Main Layout Area */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Sidebar - Navigation */}
                <aside className="w-80 border-r border-white/5 bg-white/[0.02] overflow-hidden hidden md:block shrink-0">
                    <QuestionNavigator />
                </aside>

                {/* Center - Question Area */}
                <main className="flex-1 overflow-y-auto p-12 custom-scrollbar">
                    <div className="max-w-4xl mx-auto h-full">
                        <QuestionRenderer />
                    </div>
                </main>

                {/* Right Panel - Stats/Timer */}
                <aside className="w-80 border-l border-white/5 bg-white/[0.02] p-6 hidden lg:block shrink-0 space-y-6">
                    <ExamTimer />

                    <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Question Info</h4>
                        <div className="flex justify-between items-center text-sm font-medium">
                            <span className="text-gray-400">Total Progress:</span>
                            <span className="text-white font-black">{currentIndex + 1} / {questions.length}</span>
                        </div>
                        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-primary transition-all duration-500"
                                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                            />
                        </div>
                    </div>

                    <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5 flex items-start space-x-3">
                        <AlertCircle className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                        <p className="text-[10px] text-yellow-200/60 font-medium leading-relaxed uppercase">
                            Proctoring active. All actions including clicks, keypresses, and tab switches are being monitored.
                        </p>
                    </div>
                </aside>
            </div>

            {/* Bottom Navigation Bar */}
            <footer className="h-20 border-t border-white/5 bg-black/60 backdrop-blur-2xl flex items-center justify-between px-8 shrink-0">
                <div className="flex items-center space-x-4">
                    <Button
                        variant="outline"
                        className="border-white/10 text-white rounded-xl h-12 px-6"
                        onClick={prevQuestion}
                        disabled={currentIndex === 0}
                    >
                        <ChevronLeft className="w-4 h-4 mr-2" />
                        Previous
                    </Button>
                    <Button
                        variant="outline"
                        className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 rounded-xl h-12 px-6"
                        data-testid="mark-review"
                        onClick={() => markForReview(currentQuestion.id)}
                    >
                        <Flag className="w-4 h-4 mr-2" />
                        Mark for Review
                    </Button>
                </div>

                <div className="flex items-center space-x-4">
                    <Button
                        className="bg-primary hover:bg-primary/90 text-white rounded-xl h-12 px-10 shadow-lg shadow-primary/20"
                        data-testid="next-question"
                        onClick={nextQuestion}
                        disabled={currentIndex === questions.length - 1}
                    >
                        Save & Next
                        <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                    <Button
                        className="bg-green-600 hover:bg-green-700 text-white rounded-xl h-12 px-10 shadow-lg shadow-green-600/20"
                        data-testid="submit-exam"
                        onClick={() => setSubmitModalOpen(true)}
                    >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Final Submit
                    </Button>
                </div>
            </footer>

            {/* Modals */}
            <SubmitModal onSubmit={handleSubmitExam} />
            <TabWarningModal />
        </div>
    );
}
