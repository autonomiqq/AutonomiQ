import math
from typing import List, Dict, Any, Optional
from datetime import datetime

class AdaptiveEngine:
    def __init__(self, supabase_client=None):
        self.supabase = supabase_client
        # Default discrimination (a), difficulty (b), and guessing (c) parameters for 1PL
        self.default_difficulty = 0.0  # b-parameter (0 is medium)
        self.learning_rate = 0.5       # K-factor for ability updates

    def _logistic_function(self, theta: float, b: float) -> float:
        """Probability of a correct response in Rasch Model (1PL IRT)"""
        return 1 / (1 + math.exp(-(theta - b)))

    def calculate_ability_score(self, performance_history: List[Dict[str, Any]]) -> float:
        """
        Estimates student ability (theta) using a simplified Elo-style update
        or Maximum Likelihood Estimation (MLE) approximation.
        """
        if not performance_history:
            return 0.0  # Baseline ability
        
        theta = 0.0
        for record in performance_history:
            # Map difficulty (Easy: -1, Medium: 0, Hard: 1) to IRT b-parameter
            b = self._map_difficulty_to_b(record.get('difficulty', 'Medium'))
            actual = 1.0 if record['is_correct'] else 0.0
            expected = self._logistic_function(theta, b)
            
            # Simple Elo-style update (Stochastic Gradient Descent on LL)
            theta += self.learning_rate * (actual - expected)
            
        return theta

    def _map_difficulty_to_b(self, difficulty: str) -> float:
        mapping = {"Easy": -1.5, "Medium": 0.0, "Hard": 1.5}
        return mapping.get(difficulty, 0.0)

    def get_next_question_difficulty(self, theta: float) -> str:
        """Determines target difficulty based on current ability score"""
        if theta < -0.5:
            return "Easy"
        elif theta > 0.5:
            return "Hard"
        else:
            return "Medium"

    def track_performance(self, student_id: str, company_id: str, section: str, is_correct: bool, difficulty: str, time_taken: int):
        """Logs performance and updates student analytics in Supabase"""
        if not self.supabase:
            return {"status": "no_supabase_client"}

        # 1. Fetch current analytics
        res = self.supabase.table('student_analytics')\
            .select('*')\
            .match({'user_id': student_id, 'company_id': company_id, 'section': section})\
            .execute()
        
        current = res.data[0] if res.data else {
            'ability_score_theta': 0.0,
            'total_questions_answered': 0,
            'pacing_index': 1.0
        }

        # 2. Update Theta (Elo-style simplified 1PL update)
        theta = float(current['ability_score_theta'])
        b = self._map_difficulty_to_b(difficulty)
        actual = 1.0 if is_correct else 0.0
        expected = self._logistic_function(theta, b)
        
        # Adaptive learning rate: decreases as more questions are answered
        total_q = current['total_questions_answered'] + 1
        k = self.learning_rate / (1 + (total_q * 0.1))
        new_theta = theta + k * (actual - expected)

        # 3. Update Pacing (Exponential moving average)
        # Assuming 60 seconds is 'average' (1.0)
        pacing = float(current['pacing_index'])
        new_pacing = 0.8 * pacing + 0.2 * (time_taken / 60.0)

        # 4. Save to Supabase
        update_data = {
            'user_id': student_id,
            'company_id': company_id,
            'section': section,
            'ability_score_theta': new_theta,
            'total_questions_answered': total_q,
            'pacing_index': new_pacing,
            'last_updated_at': datetime.now().isoformat()
        }

        self.supabase.table('student_analytics').upsert(update_data).execute()
        
        return {
            "new_theta": new_theta,
            "difficulty_level": self.get_next_question_difficulty(new_theta),
            "total_questions": total_q
        }

    def get_next_question(self, student_id: str, company: str, section: str) -> Dict[str, Any]:
        """Selection logic to find a question matching the student's current ability"""
        if not self.supabase:
            return {"difficulty": "Medium"} # Fallback

        # 1. Get current theta
        res = self.supabase.table('student_analytics')\
            .select('ability_score_theta')\
            .match({'user_id': student_id, 'section': section})\
            .execute()
        
        theta = float(res.data[0]['ability_score_theta']) if res.data else 0.0
        target_difficulty = self.get_next_question_difficulty(theta)

        # 2. Query question bank for matching difficulty and company
        q_res = self.supabase.table('question_banks')\
            .select('*')\
            .match({'company_id': company, 'section_type': section, 'difficulty': target_difficulty})\
            .limit(10)\
            .execute()
        
        if not q_res.data:
            # Try any company if company-specific is empty
            q_res = self.supabase.table('question_banks')\
                .select('*')\
                .match({'section_type': section, 'difficulty': target_difficulty})\
                .limit(1)\
                .execute()

        selected = q_res.data[0] if q_res.data else None
        return selected

    def predict_exam_score(self, student_id: str, company_id: str) -> Dict[str, Any]:
        """Predicts potential score based on current ability vs company benchmarks"""
        if not self.supabase:
            return {}

        res = self.supabase.table('student_analytics')\
            .select('ability_score_theta, section')\
            .match({'user_id': student_id, 'company_id': company_id})\
            .execute()
        
        if not res.data:
            return {"status": "insufficient_data"}

        # Average theta across sections
        avg_theta = sum(p['ability_score_theta'] for p in res.data) / len(res.data)
        
        # Mapping theta (-3 to 3) to projected percentage (0 to 100)
        # Using a sigmoid-like projection
        projected_percentage = 100 / (1 + math.exp(-avg_theta))
        
        return {
            "projected_percentage": round(projected_percentage, 2),
            "readiness": "High" if avg_theta > 1.0 else "Medium" if avg_theta > -0.5 else "Low",
            "sections_analyzed": [p['section'] for p in res.data]
        }

class PerformanceAnalyzer:
    @staticmethod
    def weak_areas(performance_history: List[Dict[str, Any]]) -> List[str]:
        """Identifies topics with lowest mastery scores"""
        topic_scores = {}
        for p in performance_history:
            topic = p.get('topic', 'General')
            if topic not in topic_scores:
                topic_scores[topic] = []
            topic_scores[topic].append(1.0 if p['is_correct'] else 0.0)
        
        mastery = {t: sum(s)/len(s) for t, s in topic_scores.items()}
        sorted_weak = sorted(mastery.items(), key=lambda x: x[1])
        return [topic for topic, score in sorted_weak if score < 0.6]

    @staticmethod
    def time_management_analysis(performance_history: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Analyzes speed vs accuracy"""
        total_time = sum(p.get('time_taken', 0) for p in performance_history)
        avg_time = total_time / len(performance_history) if performance_history else 0
        
        return {
            "average_time_per_question": avg_time,
            "pacing": "Fast" if avg_time < 30 else "Normal",
            "time_efficiency_score": 0.85
        }
