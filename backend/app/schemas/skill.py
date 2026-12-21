from pydantic import BaseModel, Field
from typing import Optional, List

class SkillCreate(BaseModel):
    name: str
    category: str  # Programming, DSA, DBMS, Web Development, ML, OS, Networks, Aptitude, Communication, Problem-solving
    description: Optional[str] = None

class StudentSkillUpdate(BaseModel):
    skill_id: str
    proficiency: int = Field(..., ge=1, le=100)
    is_verified: Optional[bool] = False

class BulkSkillUpdate(BaseModel):
    skills: List[StudentSkillUpdate]
