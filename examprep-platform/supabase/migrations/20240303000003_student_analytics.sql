-- 11. Student Analytics (Detailed IRT & Mastery)
CREATE TABLE IF NOT EXISTS public.student_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
  section TEXT, -- 'Quant', 'Verbal', 'Coding'
  ability_score_theta NUMERIC DEFAULT 0.0, -- The IRT theta value
  confidence_level NUMERIC DEFAULT 0.5, -- Standard error of measurement
  topic_mastery JSONB DEFAULT '{}'::jsonB, -- { "Time-Speed-Distance": 0.8, "Pointers": 0.4 }
  total_questions_answered INTEGER DEFAULT 0,
  pacing_index NUMERIC DEFAULT 1.0, -- 1.0 is average, >1 is slow, <1 is fast
  predicted_exam_score NUMERIC,
  last_updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, company_id, section)
);

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.student_analytics;

-- RLS Policies
ALTER TABLE public.student_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own analytics"
  ON public.student_analytics FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage all analytics"
  ON public.student_analytics
  USING (true)
  WITH CHECK (true);
