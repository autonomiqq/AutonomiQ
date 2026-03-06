"use client";

import React from "react";
import Editor from "@monaco-editor/react";

interface CodeEditorProps {
    value: string;
    onChange: (value: string | undefined) => void;
    language?: string;
}

export default function CodeEditor({ value, onChange, language = "javascript" }: CodeEditorProps) {
    return (
        <div className="w-full h-full rounded-xl overflow-hidden border border-white/10 bg-[#1e1e1e] premium-shadow">
            <div className="bg-white/5 px-4 py-2 border-b border-white/5 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Editor — {language}</span>
                <div className="flex space-x-2">
                    <div className="w-2 h-2 rounded-full bg-red-500/50" />
                    <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
                    <div className="w-2 h-2 rounded-full bg-green-500/50" />
                </div>
            </div>
            <Editor
                height="100%"
                defaultLanguage={language}
                theme="vs-dark"
                value={value}
                onChange={onChange}
                options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    scrollBeyondLastLine: false,
                    fixedOverflowWidgets: true,
                    padding: { top: 10, bottom: 10 },
                    lineNumbers: "on",
                    roundedSelection: true,
                    cursorStyle: "line",
                    automaticLayout: true,
                }}
            />
        </div>
    );
}
