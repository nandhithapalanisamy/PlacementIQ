from pydantic import BaseModel, Field
from typing import Optional, List

class GenerateRoadmapRequest(BaseModel):
    target_role: str
    current_skill_level: str = Field("intermediate", pattern="^(beginner|intermediate|advanced)$")
    daily_time_hours: float = Field(2.0, ge=0.5, le=10.0)
    duration_weeks: int = Field(8, ge=2, le=24)

class UpdateTaskStatusRequest(BaseModel):
    task_id: str
    completed: bool
