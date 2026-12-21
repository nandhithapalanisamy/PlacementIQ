from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any

class StudentProfileUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    cgpa: Optional[float] = Field(None, ge=0.0, le=10.0)
    backlogs: Optional[int] = Field(None, ge=0)
    attendance: Optional[float] = Field(None, ge=0.0, le=100.0)
    github_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    resume_url: Optional[str] = None
    programming_languages: Optional[List[str]] = None
    technical_skills: Optional[List[str]] = None
    soft_skills: Optional[List[str]] = None
    target_role: Optional[str] = None

class ProjectCreate(BaseModel):
    title: str
    description: str
    tech_stack: List[str]
    github_link: Optional[str] = None
    demo_link: Optional[str] = None

class InternshipCreate(BaseModel):
    company_name: str
    role: str
    duration_months: int
    description: str

class CertificationCreate(BaseModel):
    title: str
    issuing_org: str
    issue_date: str
    credential_url: Optional[str] = None
