from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class PredictionInput(BaseModel):
    cgpa: float = Field(..., ge=0.0, le=10.0)
    backlogs: int = Field(..., ge=0)
    coding_score: float = Field(..., ge=0.0, le=100.0)
    dsa_score: float = Field(..., ge=0.0, le=100.0)
    aptitude_score: float = Field(..., ge=0.0, le=100.0)
    communication_score: float = Field(..., ge=0.0, le=100.0)
    internship_count: int = Field(..., ge=0)
    project_count: int = Field(..., ge=0)
    certification_count: int = Field(..., ge=0)
    mock_interview_score: float = Field(..., ge=0.0, le=100.0)

class PredictionOut(BaseModel):
    model_config = {"protected_namespaces": ()}
    placement_probability: float
    placement_category: str  # High, Moderate, Needs Preparation
    readiness_score: float
    important_factors: List[Dict[str, Any]]
    strengths: List[str]
    improvement_areas: List[str]
    model_version: str
    prediction_date: str
    disclaimer: str

class SimulationInput(BaseModel):
    cgpa: float
    coding_score: float
    dsa_score: float
    aptitude_score: float
    communication_score: float
    project_count: int
    internship_count: int
    target_role_id: Optional[str] = None
