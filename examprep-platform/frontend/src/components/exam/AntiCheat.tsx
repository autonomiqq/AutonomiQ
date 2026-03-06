"use client";

import React, { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface AntiCheatProps {
    onTabSwitch: () => void;
    onDevToolsOpen?: () => void;
}

const AntiCheat: React.FC<AntiCheatProps> = ({ onTabSwitch, onDevToolsOpen }) => {
    const [warningVisible, setWarningVisible] = useState(false);

    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                onTabSwitch();
                setWarningVisible(true);
                // Hide warning after 3 seconds
                setTimeout(() => setWarningVisible(false), 3000);
            }
        };

        const handleBlur = () => {
            onTabSwitch();
            setWarningVisible(true);
            setTimeout(() => setWarningVisible(false), 3000);
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("blur", handleBlur);

        const handleContextMenu = (e: MouseEvent) => {
            e.preventDefault();
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (
                (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J" || e.key === "C")) ||
                e.key === "F12"
            ) {
                onDevToolsOpen?.();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        document.addEventListener("contextmenu", handleContextMenu);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("blur", handleBlur);
            window.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("contextmenu", handleContextMenu);
        };
    }, [onTabSwitch, onDevToolsOpen]);

    return (
        <AnimatePresence>
            {warningVisible && (
                <motion.div
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 20 }}
                    exit={{ opacity: 0, y: -50 }}
                    className="fixed top-0 left-1/2 transform -translate-x-1/2 z-50"
                >
                    <div className="flex items-center bg-red-600 text-white px-6 py-3 rounded-full shadow-2xl space-x-3">
                        <ShieldAlert className="w-6 h-6 animate-pulse" />
                        <span className="font-bold">Warning: Tab switch detected! This activity is monitored.</span>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AntiCheat;
