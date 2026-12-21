from .auth import UserRegister, UserLogin, TokenResponse, UserOut
from .student import StudentProfileUpdate, ProjectCreate, InternshipCreate, CertificationCreate
from .skill import SkillCreate, StudentSkillUpdate, BulkSkillUpdate
from .company import CompanyCreate, CompanyUpdate, DriveCreate, ApplicationStatusUpdate
from .assessment import AssessmentCreate, QuestionCreate, AssessmentSubmit
from .prediction import PredictionInput, PredictionOut, SimulationInput
from .learning import GenerateRoadmapRequest, UpdateTaskStatusRequest
from .interview import InterviewStartRequest, InterviewAnswerSubmit
from .admin import DepartmentCreate, BatchCreate, UserAdminUpdate

__all__ = [
    "UserRegister", "UserLogin", "TokenResponse", "UserOut",
    "StudentProfileUpdate", "ProjectCreate", "InternshipCreate", "CertificationCreate",
    "SkillCreate", "StudentSkillUpdate", "BulkSkillUpdate",
    "CompanyCreate", "CompanyUpdate", "DriveCreate", "ApplicationStatusUpdate",
    "AssessmentCreate", "QuestionCreate", "AssessmentSubmit",
    "PredictionInput", "PredictionOut", "SimulationInput",
    "GenerateRoadmapRequest", "UpdateTaskStatusRequest",
    "InterviewStartRequest", "InterviewAnswerSubmit",
    "DepartmentCreate", "BatchCreate", "UserAdminUpdate"
]
