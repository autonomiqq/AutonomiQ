-- 1. Profiles (Extends Auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  preferred_company UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Companies
CREATE TABLE IF NOT EXISTS public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  logo_url TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Exam Patterns
CREATE TABLE IF NOT EXISTS public.exam_patterns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
  total_duration_minutes INTEGER NOT NULL,
  total_marks INTEGER,
  difficulty_level TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Exam Sections (Within a Pattern)
CREATE TABLE IF NOT EXISTS public.exam_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pattern_id UUID REFERENCES public.exam_patterns(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  question_count INTEGER NOT NULL,
  duration_minutes INTEGER NOT NULL,
  marks_per_question NUMERIC DEFAULT 1,
  negative_marking NUMERIC DEFAULT 0,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Question Banks
CREATE TABLE IF NOT EXISTS public.question_banks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
  section_type TEXT NOT NULL, -- Logical grouping (e.g., 'Verbal', 'Quant')
  question_text TEXT NOT NULL,
  question_type TEXT DEFAULT 'mcq', -- 'mcq', 'coding', 'msq'
  options JSONB, -- For MCQs: { "A": "...", "B": "..." }
  correct_answer TEXT,
  explanation TEXT,
  difficulty TEXT,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Mock Tests (Templates)
CREATE TABLE IF NOT EXISTS public.mock_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
  pattern_id UUID REFERENCES public.exam_patterns(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Test Attempts
CREATE TABLE IF NOT EXISTS public.test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  mock_test_id UUID REFERENCES public.mock_tests(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'in_progress', -- 'in_progress', 'completed', 'abandoned'
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  total_score NUMERIC DEFAULT 0,
  overall_feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Student Answers
CREATE TABLE IF NOT EXISTS public.answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID REFERENCES public.test_attempts(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.question_banks(id) ON DELETE CASCADE,
  selected_option TEXT,
  coding_solution TEXT,
  is_correct BOOLEAN,
  time_spent_seconds INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Leaderboards
CREATE TABLE IF NOT EXISTS public.leaderboards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  best_score NUMERIC NOT NULL,
  accuracy_rate NUMERIC, 
  last_attempt_id UUID REFERENCES public.test_attempts(id),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(company_id, user_id)
);

-- 10. Analytics (Pre-aggregated or log-based)
CREATE TABLE IF NOT EXISTS public.analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
  metric_name TEXT NOT NULL, -- 'avg_score', 'total_attempts', 'topic_strength'
  metric_value NUMERIC,
  dimension TEXT, -- 'Quant', 'Verbal'
  calculated_at TIMESTAMPTZ DEFAULT NOW()
);
