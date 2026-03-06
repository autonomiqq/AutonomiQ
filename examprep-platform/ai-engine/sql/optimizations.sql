-- Performance Optimizations SQL Script
-- Execute these statements in the Supabase SQL Editor

-- 1. Composite Index for fast lookup by student and company
CREATE INDEX IF NOT EXISTS idx_exam_sessions_student_company_created 
ON exam_sessions (user_id, company_id, start_time DESC);

-- 2. Index for exam attempt status filtering
CREATE INDEX IF NOT EXISTS idx_exam_sessions_status 
ON exam_sessions (status);

-- 3. Composite Index for question generation by company and section
CREATE INDEX IF NOT EXISTS idx_question_banks_company_section 
ON question_banks (company_id, section);

-- 4. Supabase RPC Function for calculating scores directly in DB
-- To be used to offload Python processing to Postgres
CREATE OR REPLACE FUNCTION calculate_exam_score_rpc(is_correct BOOLEAN, difficulty TEXT)
RETURNS FLOAT AS $$
DECLARE
    points FLOAT := 1.0;
    negative_marking FLOAT := 0.25;
BEGIN
    IF difficulty = 'Medium' THEN
        points := 2.0;
    ELSIF difficulty = 'Hard' THEN
        points := 3.0;
    END IF;

    IF is_correct THEN
        RETURN points;
    ELSE
        RETURN - (negative_marking * points);
    END IF;
END;
$$ LANGUAGE plpgsql;
