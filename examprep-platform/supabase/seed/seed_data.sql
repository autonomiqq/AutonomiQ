-- 1. Insert Companies
INSERT INTO public.companies (name, slug, description)
VALUES 
('TCS', 'tcs', 'Tata Consultancy Services - Placement Preparation'),
('Capgemini', 'capgemini', 'Capgemini - Placement Preparation'),
('Accenture', 'accenture', 'Accenture - Placement Preparation'),
('Infosys', 'infosys', 'Infosys - Placement Preparation'),
('Wipro', 'wipro', 'Wipro - Placement Preparation'),
('Cognizant', 'cognizant', 'Cognizant - Placement Preparation'),
('HCL', 'hcl', 'HCL Technologies - Placement Preparation')
ON CONFLICT (name) DO NOTHING;

-- 2. Insert TCS Pattern (90 mins)
DO $$
DECLARE 
    tcs_id UUID;
    tcs_pattern_id UUID;
BEGIN
    SELECT id INTO tcs_id FROM public.companies WHERE name = 'TCS';
    
    INSERT INTO public.exam_patterns (company_id, total_duration_minutes, difficulty_level)
    VALUES (tcs_id, 90, 'Medium')
    RETURNING id INTO tcs_pattern_id;

    INSERT INTO public.exam_sections (pattern_id, name, question_count, duration_minutes, order_index)
    VALUES 
    (tcs_pattern_id, 'Verbal Ability', 20, 20, 1),
    (tcs_pattern_id, 'Quantitative Aptitude', 20, 30, 2),
    (tcs_pattern_id, 'Logical Reasoning', 20, 20, 3),
    (tcs_pattern_id, 'Coding', 2, 20, 4);
END $$;

-- 3. Insert Capgemini Pattern (60 mins)
DO $$
DECLARE 
    cap_id UUID;
    cap_pattern_id UUID;
BEGIN
    SELECT id INTO cap_id FROM public.companies WHERE name = 'Capgemini';
    
    INSERT INTO public.exam_patterns (company_id, total_duration_minutes, difficulty_level)
    VALUES (cap_id, 60, 'Easy-Medium')
    RETURNING id INTO cap_pattern_id;

    INSERT INTO public.exam_sections (pattern_id, name, question_count, duration_minutes, order_index)
    VALUES 
    (cap_pattern_id, 'Pseudocode', 16, 20, 1),
    (cap_pattern_id, 'Quantitative Aptitude', 16, 20, 2),
    (cap_pattern_id, 'Verbal Ability', 16, 20, 3);
END $$;

-- 4. Insert Accenture Pattern (120 mins)
DO $$
DECLARE 
    acc_id UUID;
    acc_pattern_id UUID;
BEGIN
    SELECT id INTO acc_id FROM public.companies WHERE name = 'Accenture';
    
    INSERT INTO public.exam_patterns (company_id, total_duration_minutes, difficulty_level)
    VALUES (acc_id, 120, 'Medium-Hard')
    RETURNING id INTO acc_pattern_id;

    INSERT INTO public.exam_sections (pattern_id, name, question_count, duration_minutes, order_index)
    VALUES 
    (acc_pattern_id, 'Cognitive Assessment', 50, 50, 1),
    (acc_pattern_id, 'Technical Assessment', 40, 40, 2),
    (acc_pattern_id, 'Coding', 3, 30, 3);
END $$;

-- 5. Insert Infosys Pattern (100 mins)
DO $$
DECLARE 
    infy_id UUID;
    infy_pattern_id UUID;
BEGIN
    SELECT id INTO infy_id FROM public.companies WHERE name = 'Infosys';
    
    INSERT INTO public.exam_patterns (company_id, total_duration_minutes, difficulty_level)
    VALUES (infy_id, 100, 'Hard')
    RETURNING id INTO infy_pattern_id;

    INSERT INTO public.exam_sections (pattern_id, name, question_count, duration_minutes, order_index)
    VALUES 
    (infy_pattern_id, 'Logical Reasoning', 15, 25, 1),
    (infy_pattern_id, 'Technical Knowledge', 10, 20, 2),
    (infy_pattern_id, 'Verbal Ability', 20, 20, 3),
    (infy_pattern_id, 'Quantitative Aptitude', 10, 25, 4),
    (infy_pattern_id, 'Puzzle Solving', 5, 10, 5);
END $$;

-- 6. Insert Wipro Pattern (128 mins)
DO $$
DECLARE 
    wipro_id UUID;
    wipro_pattern_id UUID;
BEGIN
    SELECT id INTO wipro_id FROM public.companies WHERE name = 'Wipro';
    
    INSERT INTO public.exam_patterns (company_id, total_duration_minutes, difficulty_level)
    VALUES (wipro_id, 128, 'Medium')
    RETURNING id INTO wipro_pattern_id;

    INSERT INTO public.exam_sections (pattern_id, name, question_count, duration_minutes, order_index)
    VALUES 
    (wipro_pattern_id, 'Quantitative Aptitude', 16, 16, 1),
    (wipro_pattern_id, 'Logical Ability', 14, 14, 2),
    (wipro_pattern_id, 'Verbal Ability', 22, 18, 3),
    (wipro_pattern_id, 'Coding', 2, 80, 4);
END $$;

-- 7. Insert Cognizant Pattern (120 mins)
DO $$
DECLARE 
    cts_id UUID;
    cts_pattern_id UUID;
BEGIN
    SELECT id INTO cts_id FROM public.companies WHERE name = 'Cognizant';
    
    INSERT INTO public.exam_patterns (company_id, total_duration_minutes, difficulty_level)
    VALUES (cts_id, 120, 'Medium')
    RETURNING id INTO cts_pattern_id;

    INSERT INTO public.exam_sections (pattern_id, name, question_count, duration_minutes, order_index)
    VALUES 
    (cts_pattern_id, 'Quantitative Aptitude', 25, 30, 1),
    (cts_pattern_id, 'Logical Reasoning', 35, 45, 2),
    (cts_pattern_id, 'Verbal Ability', 20, 45, 3);
END $$;

-- 8. Insert HCL Pattern (60 mins)
DO $$
DECLARE 
    hcl_id UUID;
    hcl_pattern_id UUID;
BEGIN
    SELECT id INTO hcl_id FROM public.companies WHERE name = 'HCL';
    
    INSERT INTO public.exam_patterns (company_id, total_duration_minutes, difficulty_level)
    VALUES (hcl_id, 60, 'Easy')
    RETURNING id INTO hcl_pattern_id;

    INSERT INTO public.exam_sections (pattern_id, name, question_count, duration_minutes, order_index)
    VALUES 
    (hcl_pattern_id, 'Quantitative Aptitude', 15, 15, 1),
    (hcl_pattern_id, 'Logical Reasoning', 15, 15, 2),
    (hcl_pattern_id, 'Verbal Ability', 15, 15, 3),
    (hcl_pattern_id, 'Technical Knowledge', 15, 15, 4);
END $$;

-- 9. Insert Sample Questions for TCS
DO $$
DECLARE 
    tcs_id UUID;
BEGIN
    SELECT id INTO tcs_id FROM public.companies WHERE name = 'TCS';

    INSERT INTO public.question_banks (company_id, section_type, question_text, options, correct_answer, explanation)
    VALUES 
    (tcs_id, 'Quantitative Aptitude', 'If 2x + 3y = 12 and 3x + 2y = 13, what is x + y?', '{"A": "5", "B": "6", "C": "7", "D": "8"}', 'A', 'Add both equations: 5x + 5y = 25, so x + y = 5.'),
    (tcs_id, 'Verbal Ability', 'Select the synonym for "Abundant".', '{"A": "Scarce", "B": "Plentiful", "C": "Rare", "D": "Few"}', 'B', 'Abundant means existing or available in large quantities.'),
    (tcs_id, 'Coding', 'Write a function to check if a string is a palindrome.', null, null, 'Use two pointers or reverse the string to compare.');
END $$;
