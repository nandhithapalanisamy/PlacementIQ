from pydantic import BaseModel, Field, HttpUrl
from typing import Optional, List

class CompanyCreate(BaseModel):
    name: str
    industry: str
    description: str
    website: Optional[str] = None
    tier: Optional[str] = "Tier 1"
    locations: Optional[List[str]] = []
    logo_url: Optional[str] = None

class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    industry: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = None
    tier: Optional[str] = None
    locations: Optional[List[str]] = None
    logo_url: Optional[str] = None

class DriveCriteriaSchema(BaseModel):
    min_cgpa: float = Field(6.0, ge=0.0, le=10.0)
    max_backlogs: int = Field(0, ge=0)
    allowed_departments: List[str] = []
    graduation_year: int = 2026
    mandatory_skills: Optional[List[str]] = []

class DriveCreate(BaseModel):
    company_id: str
    title: str
    job_role: str
    ctc_lpa: float
    drive_date: str
    deadline: str
    description: Optional[str] = ""
    selection_rounds: List[str] = ["Aptitude Test", "Technical Interview", "HR Interview"]
    criteria: DriveCriteriaSchema

class ApplicationStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(applied|shortlisted|interviewed|selected|rejected|offered)$")
    notes: Optional[str] = None
