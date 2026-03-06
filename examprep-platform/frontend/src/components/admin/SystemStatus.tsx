'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Loader2, Database, Zap, Cpu } from 'lucide-react';

interface HealthStatus {
    status: string;
    dependencies: {
        supabase: string;
        redis: string;
        ollama: {
            status: string;
            models_count: number;
        } | string;
    }
}

export const SystemStatus = () => {
    const [status, setStatus] = useState<HealthStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const fetchStatus = async () => {
        try {
            // Using the proxy or direct URL depending on env
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const response = await fetch(`${baseUrl}/health`);
            const data = await response.json();
            setStatus(data);
            setError(false);
        } catch (err) {
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, []);

    const StatusBadge = ({ name, state, icon: Icon }: { name: string, state: string | any, icon: any }) => {
        const isConnected = typeof state === 'string' ? state === 'connected' : state?.status === 'connected';

        return (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                <Icon className={`w-4 h-4 ${isConnected ? 'text-green-400' : 'text-red-400'}`} />
                <span className="text-sm font-medium text-gray-300">{name}:</span>
                <span className={`text-sm ${isConnected ? 'text-green-400' : 'text-red-400'}`}>
                    {isConnected ? 'LIVE' : 'DOWN'}
                </span>
            </div>
        );
    };

    if (loading && !status) return <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />;

    return (
        <div className="flex flex-wrap gap-4 mt-4">
            <StatusBadge
                name="Supabase"
                state={status?.dependencies?.supabase}
                icon={Database}
            />
            <StatusBadge
                name="Redis"
                state={status?.dependencies?.redis}
                icon={Zap}
            />
            <StatusBadge
                name="Ollama"
                state={status?.dependencies?.ollama}
                icon={Cpu}
            />
            {error && <span className="text-xs text-red-500 flex items-center gap-1"><XCircle className="w-3 h-3" /> API Offline</span>}
        </div>
    );
};
