'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children?: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null
    };

    public static getDerivedStateFromError(error: Error): State {
        // Update state so the next render will show the fallback UI.
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);

        // Post the error immediately to our backend telemetry ingest point
        this.postErrorToBackend(error, errorInfo);
    }

    private postErrorToBackend(error: Error, errorInfo: ErrorInfo) {
        // Non-blocking fire and forget
        const payload = {
            error: error.message,
            componentStack: errorInfo.componentStack,
            url: typeof window !== 'undefined' ? window.location.href : 'unknown',
            userAgent: typeof window !== 'undefined' ? navigator.userAgent : 'unknown',
            additional_context: {
                timestamp: new Date().toISOString()
            }
        };

        fetch('http://localhost:8000/api/v1/logs/frontend-error', { // Proxy address generally mapped via /api
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        }).catch(e => {
            console.warn("Telemetry ingestion failed during crash reporting:", e);
        });
    }

    public render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

            return (
                <div className="flex items-center justify-center min-h-screen bg-slate-950 px-4">
                    <div className="max-w-md w-full bg-slate-900 border border-red-500/20 rounded-xl shadow-2xl p-8 text-center space-y-6">
                        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto">
                            <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>

                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold tracking-tight text-white">Something went wrong</h2>
                            <p className="text-slate-400 text-sm leading-relaxed">
                                An unexpected error occurred in this component. We've automatically reported it to our engineering team. Our systems are recovering.
                            </p>
                        </div>

                        <div className="pt-4 flex flex-col gap-3">
                            <button
                                onClick={() => window.location.reload()}
                                className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2.5 rounded-lg transition-colors focus:ring-4 focus:ring-red-500/20"
                            >
                                Reload Page
                            </button>
                            <button
                                onClick={() => window.history.back()}
                                className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-2.5 rounded-lg transition-colors border border-slate-700 hover:border-slate-600"
                            >
                                Go Back
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
