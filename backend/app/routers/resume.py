from fastapi import APIRouter, HTTPException, status, Depends, UploadFile, File, Form
from datetime import datetime
from typing import Optional
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.middleware.auth import get_current_user
from app.utils.helpers import clean_doc, parse_object_id
from app.ml.resume_analyzer import extract_text_from_pdf, analyze_resume_text

router = APIRouter(prefix="/resumes", tags=["Smart Resume Analyzer"])

@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    target_role: str = Form("software_engineer"),
    current_user: dict = Depends(get_current_user)
):
    """
    Accepts PDF resume upload, extracts text using PyPDF, and computes deep skill/keyword compatibility.
    """
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Please upload a PDF resume document."
        )
        
    pdf_bytes = await file.read()
    if len(pdf_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds maximum 10MB limit.")
        
    extracted_text = extract_text_from_pdf(pdf_bytes)
    if not extracted_text or extracted_text.startswith("Error"):
        raise HTTPException(status_code=400, detail="Unable to extract readable text from PDF. Ensure document is not password protected.")
        
    analysis = analyze_resume_text(extracted_text, target_role)
    
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    
    resume_doc = {
        "user_id": user_id,
        "student_id": student["_id"] if student else None,
        "filename": file.filename,
        "target_role": target_role,
        "resume_score": analysis["resume_score"],
        "completeness_score": analysis["completeness_score"],
        "role_compatibility_score": analysis["role_compatibility_score"],
        "analysis": analysis,
        "extracted_snippet": extracted_text[:500],
        "uploaded_at": datetime.utcnow()
    }
    
    res = db[COLLECTIONS["RESUMES"]].insert_one(resume_doc)
    resume_doc["id"] = str(res.inserted_id)
    
    # Also update student profile resume status
    if student:
        db[COLLECTIONS["STUDENTS"]].update_one(
            {"_id": student["_id"]},
            {"$set": {"resume_score": analysis["resume_score"], "has_resume": True, "updated_at": datetime.utcnow()}}
        )
        
    return clean_doc(resume_doc)

@router.get("/me")
async def get_my_resume_analysis(current_user: dict = Depends(get_current_user)):
    """
    Fetches the latest analyzed resume report for current student.
    """
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    
    doc = db[COLLECTIONS["RESUMES"]].find_one({"user_id": user_id}, sort=[("uploaded_at", -1)])
    if not doc:
        # Fallback to realistic demo analysis if student hasn't uploaded a PDF yet
        demo_text = """
        ALEXANDER CHEN
        alex.chen@placementiq.edu | +91 98765 43210 | github.com/alexchen | linkedin.com/in/alexchen
        EDUCATION
        B.Tech Computer Science and Engineering, 2026, CGPA: 8.7
        TECHNICAL SKILLS
        Languages: Python, Java, JavaScript, C++, SQL
        Frameworks: React, FastAPI, Node.js, Spring Boot, Tailwind CSS
        Databases & Tools: MongoDB, PostgreSQL, Docker, Git, Linux
        PROJECTS
        1. Microservices Real-time Chat Engine: Scalable WebSocket architecture using FastAPI and Redis.
        2. Distributed Job Queue: Celery background worker system with REST API interfaces.
        EXPERIENCE
        Software Engineering Intern, TechCorp Systems: Optimized PostgreSQL database indexing and reduced API response time by 35%.
        """
        analysis = analyze_resume_text(demo_text, "software_engineer")
        return {
            "has_uploaded": False,
            "filename": "Sample_Alexander_Resume.pdf",
            "resume_score": analysis["resume_score"],
            "completeness_score": analysis["completeness_score"],
            "role_compatibility_score": analysis["role_compatibility_score"],
            "analysis": analysis,
            "message": "Displaying baseline demonstration analysis. Upload your PDF resume for personalized scanning."
        }
        
    return clean_doc(doc)
