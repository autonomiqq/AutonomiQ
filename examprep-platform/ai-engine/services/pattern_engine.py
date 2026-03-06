from dataclasses import dataclass, field
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Any
from enum import Enum

class NavigationType(str, Enum):
    FREE = "free"
    SEQUENTIAL = "sequential" # Cannot go back
    SECTIONAL = "sectional"   # Can go back within section, but not to previous section

@dataclass
class SectionConfig:
    name: str
    question_count: int
    duration_mins: int
    negative_marking: float = 0.0
    allow_back: bool = True
    min_cutoff_percent: float = 40.0

@dataclass
class ExamPattern:
    company_name: str
    total_questions: int
    total_duration_mins: int
    sections: List[SectionConfig]
    navigation: NavigationType
    requires_section_sequencing: bool = True

TCS_NQT_2024 = ExamPattern(
    company_name="TCS",
    total_questions=110,
    total_duration_mins=180,
    navigation=NavigationType.SECTIONAL,
    sections=[
        SectionConfig("Verbal Ability", 24, 30, 0.0, False),
        SectionConfig("Logical Reasoning", 30, 50, 0.0, False),
        SectionConfig("Quantitative Aptitude", 26, 40, 0.0, False),
        SectionConfig("Programming Logic", 10, 20, 0.0, False),
        SectionConfig("Coding", 2, 60, 0.0, False),
    ]
)

CAPGEMINI_2024 = ExamPattern(
    company_name="Capgemini",
    total_questions=162,
    total_duration_mins=150,
    navigation=NavigationType.SEQUENTIAL,
    sections=[
        SectionConfig("Pseudocode", 40, 25, 0.25, False),
        SectionConfig("Quantitative Aptitude", 16, 25, 0.25, False),
        SectionConfig("Verbal Ability", 16, 30, 0.25, False),
        SectionConfig("Game-based Aptitude", 12, 25, 0.25, False), # Sim logic
        SectionConfig("Behavioral", 50, 30, 0.0, False),
        SectionConfig("Technical", 30, 40, 0.25, False),
    ]
)

ACCENTURE_2024 = ExamPattern(
    company_name="Accenture",
    total_questions=93, # 50 + 40 + 3
    total_duration_mins=180, # 75 + 60 + 45
    navigation=NavigationType.FREE,
    sections=[
        SectionConfig("Cognitive Assessment", 50, 75, 0.0, True),
        SectionConfig("Technical Assessment", 40, 60, 0.0, True),
        SectionConfig("Coding", 3, 45, 0.0, True),
        SectionConfig("Communication Test", 1, 20, 0.0, False), # Essay
    ]
)

COMPANY_PATTERNS = {
    "TCS": TCS_NQT_2024,
    "Capgemini": CAPGEMINI_2024,
    "Accenture": ACCENTURE_2024
}

class ExamPatternEngine:
    @staticmethod
    def get_pattern(company: str) -> ExamPattern:
        pattern = COMPANY_PATTERNS.get(company)
        if not pattern:
            raise ValueError(f"Pattern for company {company} not found")
        return pattern

    @staticmethod
    def validate_navigation(pattern: ExamPattern, current_section: int, target_section: int, direction: str) -> bool:
        if pattern.navigation == NavigationType.SEQUENTIAL:
            return direction == "forward" and target_section == current_section + 1
        if pattern.navigation == NavigationType.SECTIONAL:
            if direction == "backward":
                return False # Cannot go back to previous section
            return target_section == current_section + 1
        return True

class CutoffCalculator:
    @staticmethod
    def calculate_status(pattern: ExamPattern, section_scores: Dict[str, float]) -> Dict[str, Any]:
        results = []
        overall_pass = True
        
        for section in pattern.sections:
            score = section_scores.get(section.name, 0.0)
            max_score = float(section.question_count) # Simplified
            percent = (score / max_score) * 100 if max_score > 0 else 0
            
            passed = percent >= section.min_cutoff_percent
            if not passed:
                overall_pass = False
                
            results.append({
                "section": section.name,
                "score": score,
                "percent": percent,
                "passed": passed
            })
            
        return {
            "overall_pass": overall_pass,
            "section_results": results,
            "reasoning": "Passed all section cutoffs" if overall_pass else "Failed one or more section cutoffs"
        }

class MockExamGenerator:
    def __init__(self, supabase_client):
        self.supabase = supabase_client

    async def generate_full_mock(self, company: str, target_section: Optional[str] = None) -> Dict[str, Any]:
        pattern = ExamPatternEngine.get_pattern(company)
        full_exam = {
            "company": company,
            "sections": []
        }
        
        for section in pattern.sections:
            if target_section and section.name != target_section:
                continue
                
            # Fetch questions for this specific section type
            q_res = await self.supabase.table('question_banks')\
                .select('id')\
                .eq('company_id', company)\
                .eq('section_type', section.name)\
                .limit(section.question_count)\
                .execute()
            
            questions = [q['id'] for q in q_res.data] if q_res.data else []
            full_exam["sections"].append({
                "section_name": section.name,
                "questions": questions,
                "duration_mins": section.duration_mins
            })
            
        return full_exam

class SectionTimer:
    @staticmethod
    def is_section_expired(start_time: datetime, duration_mins: int) -> bool:
        expiry = start_time + timedelta(minutes=duration_mins)
        return datetime.now() > expiry
