from pydantic import BaseModel, Field
from typing import Optional, List, Dict

class QuestionCreate(BaseModel):
    question_text: str
    options: List[str]
    correct_option: int = Field(..., ge=0, le=3)
    topic: str
    difficulty: str = Field("Medium", pattern="^(Easy|Medium|Hard|beginner|intermediate|advanced)$")
    explanation: Optional[str] = None

class AssessmentCreate(BaseModel):
    title: str
    category: str
    group: Optional[str] = "Core Computer Science"
    difficulty: str = Field("adaptive", pattern="^(adaptive|Easy|Medium|Hard|beginner|intermediate|advanced)$")
    time_limit_mins: int = 20
    passing_score: int = 60
    questions: Optional[List[QuestionCreate]] = []

class AssessmentSubmit(BaseModel):
    answers: Dict[str, int]  # question_id -> selected_option index
    time_taken_seconds: int
    question_ids: Optional[List[str]] = None
    flagged_ids: Optional[List[str]] = None
