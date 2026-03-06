-- 1. Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_patterns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;

-- 2. Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE WITH CHECK (auth.uid() = id);

-- 3. Companies & Patterns (Publicly Readable)
CREATE POLICY "Companies are viewable by everyone" ON public.companies FOR SELECT USING (true);
CREATE POLICY "Exam patterns are viewable by everyone" ON public.exam_patterns FOR SELECT USING (true);
CREATE POLICY "Exam sections are viewable by everyone" ON public.exam_sections FOR SELECT USING (true);

-- 4. Question Banks (Authenticated Only)
CREATE POLICY "Questions are viewable by authenticated users" ON public.question_banks FOR SELECT TO authenticated USING (true);

-- 5. Mock Tests (Publicly Readable if Published)
CREATE POLICY "Mock tests are viewable by everyone if published" ON public.mock_tests FOR SELECT USING (is_published = true);

-- 6. Test Attempts (Private to User)
CREATE POLICY "Users can view own attempts" ON public.test_attempts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can start own attempts" ON public.test_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own in-progress attempts" ON public.test_attempts FOR UPDATE WITH CHECK (auth.uid() = user_id AND status = 'in_progress');

-- 7. Answers (Private to User via Attempt)
CREATE POLICY "Users can view own answers" ON public.answers FOR SELECT USING (EXISTS (
  SELECT 1 FROM public.test_attempts WHERE id = attempt_id AND user_id = auth.uid()
));
CREATE POLICY "Users can insert own answers" ON public.answers FOR INSERT WITH CHECK (EXISTS (
  SELECT 1 FROM public.test_attempts WHERE id = attempt_id AND user_id = auth.uid()
));

-- 8. Leaderboards (Publicly Readable)
CREATE POLICY "Leaderboards are viewable by everyone" ON public.leaderboards FOR SELECT USING (true);

-- 9. Analytics (Private to User)
CREATE POLICY "Users can view own analytics" ON public.analytics FOR SELECT USING (auth.uid() = user_id);


-- 10. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_question_banks_company_section ON public.question_banks(company_id, section_type);
CREATE INDEX IF NOT EXISTS idx_test_attempts_user_status ON public.test_attempts(user_id, status);
CREATE INDEX IF NOT EXISTS idx_answers_attempt ON public.answers(attempt_id);
CREATE INDEX IF NOT EXISTS idx_leaderboards_company_score ON public.leaderboards(company_id, best_score DESC);
CREATE INDEX IF NOT EXISTS idx_exam_patterns_company ON public.exam_patterns(company_id);
CREATE INDEX IF NOT EXISTS idx_exam_sections_pattern ON public.exam_sections(pattern_id);
