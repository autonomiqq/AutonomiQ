import '@testing-library/jest-dom';
import { vi } from 'vitest';
import React from 'react';

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
    observe: vi.fn(),
    unobserve: vi.fn(),
    disconnect: vi.fn(),
}));

// Mock Next.js Navigation
vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: vi.fn(),
        replace: vi.fn(),
        prefetch: vi.fn(),
        back: vi.fn(),
    }),
    usePathname: () => '/',
    useSearchParams: () => new URLSearchParams(),
}));

// Mock @/lib/supabase
vi.mock('@/lib/supabase', () => ({
    supabase: {
        auth: {
            onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
            getSession: vi.fn(async () => ({ data: { session: null }, error: null })),
            getUser: vi.fn(async () => ({ data: { user: null }, error: null })),
        },
        from: vi.fn(() => ({
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            single: vi.fn().mockReturnThis(),
            execute: vi.fn(async () => ({ data: [], error: null })),
        })),
        channel: vi.fn(() => ({
            on: vi.fn().mockReturnThis(),
            subscribe: vi.fn().mockReturnThis(),
            unsubscribe: vi.fn().mockReturnThis(),
        })),
        removeChannel: vi.fn(),
        removeAllChannels: vi.fn(),
    }
}));

// Mock Monaco Editor
vi.mock('@monaco-editor/react', () => ({
    default: () => <div data-testid="monaco-editor">Mock Monaco Editor</div>,
}));

// Mock Recharts
vi.mock('recharts', () => ({
    ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>,
    BarChart: ({ children }: any) => <div>{children}</div>,
    Bar: () => null,
    XAxis: () => null,
    YAxis: () => null,
    CartesianGrid: () => null,
    Tooltip: () => null,
    Legend: () => null,
    Radar: () => null,
    RadarChart: ({ children }: any) => <div>{children}</div>,
    PolarGrid: () => null,
    PolarAngleAxis: () => null,
    PolarRadiusAxis: () => null,
    LineChart: ({ children }: any) => <div>{children}</div>,
    Line: () => null,
    AreaChart: ({ children }: any) => <div>{children}</div>,
    Area: () => null,
    PieChart: ({ children }: any) => <div>{children}</div>,
    Pie: () => null,
    Cell: () => null,
}));

// Mock Framer Motion
vi.mock('framer-motion', () => ({
    motion: {
        div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
        h1: ({ children, ...props }: any) => <h1 {...props}>{children}</h1>,
        p: ({ children, ...props }: any) => <p {...props}>{children}</p>,
        section: ({ children, ...props }: any) => <section {...props}>{children}</section>,
        svg: ({ children, ...props }: any) => <svg {...props}>{children}</svg>,
    },
    AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Global fetch mock
global.fetch = vi.fn(() =>
    Promise.resolve({
        json: () => Promise.resolve({}),
        ok: true,
    })
) as any;
