from fastapi import APIRouter, HTTPException, status, Depends
from datetime import datetime
from app.schemas.auth import UserRegister, UserLogin, TokenResponse, UserOut
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.utils.security import hash_password, verify_password, create_access_token
from app.utils.helpers import clean_doc, parse_object_id
from app.middleware.auth import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: UserRegister):
    db = get_database()
    email_clean = payload.email.lower().strip()
    
    # Check if user already exists
    existing = db[COLLECTIONS["USERS"]].find_one({"email": email_clean})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"An account with email '{email_clean}' is already registered."
        )
        
    hashed_pwd = hash_password(payload.password)
    now = datetime.utcnow()
    
    user_doc = {
        "name": payload.name.strip(),
        "email": email_clean,
        "password_hash": hashed_pwd,
        "role": payload.role,
        "department": payload.department or "Computer Science and Engineering",
        "is_active": True,
        "created_at": now,
        "updated_at": now
    }
    
    res = db[COLLECTIONS["USERS"]].insert_one(user_doc)
    user_id = str(res.inserted_id)
    
    # If student, create student profile
    student_id = None
    if payload.role == "student":
        reg_no = payload.register_no or f"ENG{now.strftime('%y%m%d%H%M')}"
        student_doc = {
            "user_id": res.inserted_id,
            "name": payload.name.strip(),
            "email": email_clean,
            "register_no": reg_no,
            "department": payload.department or "Computer Science and Engineering",
            "graduation_year": payload.graduation_year or 2026,
            "cgpa": 7.5,
            "backlogs": 0,
            "attendance": 85.0,
            "phone": "+91 98765 43210",
            "github_url": f"https://github.com/{payload.name.lower().replace(' ', '')}",
            "portfolio_url": f"https://{payload.name.lower().replace(' ', '')}.dev",
            "coding_score": 65.0,
            "dsa_score": 62.0,
            "aptitude_score": 70.0,
            "communication_score": 70.0,
            "mock_interview_score": 65.0,
            "internship_count": 1,
            "project_count": 2,
            "certification_count": 1,
            "target_role": "software_engineer",
            "programming_languages": ["Python", "Java", "JavaScript"],
            "technical_skills": ["Data Structures", "Algorithms", "React", "Node.js", "SQL"],
            "soft_skills": ["Problem Solving", "Team Collaboration", "Communication"],
            "projects": [
                {
                    "title": "Smart Campus Management Portal",
                    "description": "Full-stack institutional management portal with role-based access control and analytics.",
                    "tech_stack": ["React", "Node.js", "MongoDB"],
                    "github_link": "https://github.com/placementiq/smart-campus",
                    "demo_link": "https://smart-campus.demo.app"
                }
            ],
            "internships": [
                {
                    "company_name": "Apex Cloud Systems",
                    "role": "Software Engineering Intern",
                    "duration_months": 3,
                    "description": "Developed backend REST APIs and microservice endpoints with automated unit testing."
                }
            ],
            "certifications": [
                {
                    "title": "AWS Certified Cloud Practitioner",
                    "issuing_org": "Amazon Web Services",
                    "issue_date": "2025-08-15",
                    "credential_url": "https://aws.amazon.com/verification"
                }
            ],
            "is_verified": True,
            "created_at": now,
            "updated_at": now
        }
        s_res = db[COLLECTIONS["STUDENTS"]].insert_one(student_doc)
        student_id = str(s_res.inserted_id)

    token = create_access_token({"sub": user_id, "role": payload.role})
    
    user_out = {
        "id": user_id,
        "name": payload.name,
        "email": email_clean,
        "role": payload.role,
        "department": payload.department,
        "student_id": student_id
    }
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user_out
    }

@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin):
    db = get_database()
    email_clean = payload.email.lower().strip()
    
    user = db[COLLECTIONS["USERS"]].find_one({"email": email_clean})
    if not user or not verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
        
    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated by administrator."
        )
        
    user_id = str(user["_id"])
    role = user.get("role", "student")
    
    student_id = None
    if role == "student":
        student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user["_id"]})
        if student:
            student_id = str(student["_id"])
            
    token = create_access_token({"sub": user_id, "role": role})
    
    user_out = {
        "id": user_id,
        "name": user.get("name"),
        "email": user.get("email"),
        "role": role,
        "department": user.get("department"),
        "student_id": student_id
    }
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user_out
    }

@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user
