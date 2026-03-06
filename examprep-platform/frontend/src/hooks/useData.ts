import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { examService, questionService } from "@/lib/api";
import { supabase } from "@/lib/supabase";

// 1. Hook for Companies (Stale content - 10m cache)
export function useCompanies() {
    return useQuery({
        queryKey: ["companies"],
        queryFn: async () => {
            // Optimizing with specific selectors
            const { data, error } = await supabase
                .from("companies")
                .select("id, name, logo_url, description, exam_pattern")
                .order("name");
            if (error) throw error;
            return data;
        },
        staleTime: 10 * 60 * 1000, // 10 minutes
    });
}

// 2. Hook for Leaderboard (Frequent updates - 30s refetch)
export function useLeaderboard() {
    return useQuery({
        queryKey: ["leaderboard"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("leaderboard")
                .select("user_id, rank, score, user_name, company_name")
                .order("rank", { ascending: true })
                .limit(100);
            if (error) throw error;
            return data;
        },
        refetchInterval: 30 * 1000,
    });
}

// 3. Hook for Exam Session
export function useExamSession(sessionId: string) {
    return useQuery({
        queryKey: ["exam-session", sessionId],
        queryFn: () => examService.getExamState(sessionId).then((res) => res.data),
        enabled: !!sessionId,
        staleTime: 0, // Exam state should be fresh
    });
}

// 4. Mutation for Finishing Exam
export function useFinishExam() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (sessionId: string) => examService.finishExam(sessionId),
        onSuccess: (_, sessionId) => {
            queryClient.invalidateQueries({ queryKey: ["exam-session", sessionId] });
        },
    });
}
