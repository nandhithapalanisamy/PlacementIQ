from pydantic import BaseModel, Field
from typing import Optional, List

class InterviewStartRequest(BaseModel):
    category: str = Field("technical", pattern="^(technical|hr|programming|behavioral|coding|dsa|company)$")
    job_role: str = "software_engineer"
    company_name: Optional[str] = None
    mode: str = Field("voice", pattern="^(voice|text)$")
    question_count: int = Field(4, ge=1, le=6)

class InterviewAnswerSubmit(BaseModel):
    interview_id: str
    question_id: str
    answer_text: str
    response_mode: str = Field("voice", pattern="^(voice|text)$")
    speaking_duration_seconds: Optional[int] = None

class InterviewCompleteRequest(BaseModel):
    interview_id: str
