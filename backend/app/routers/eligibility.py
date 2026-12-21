from fastapi import APIRouter, HTTPException, status, Depends, Query
from datetime import datetime
from typing import Optional, List
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.middleware.auth import get_current_user, require_role
from app.utils.helpers import clean_doc, clean_docs, parse_object_id
from app.ml.eligibility_engine import evaluate_eligibility, bulk_evaluate_drive

router = APIRouter(prefix="/eligibility", tags=["Multi-Company Eligibility Scanner"])

@router.get("/me")
async def scan_my_eligibility(current_user: dict = Depends(get_current_user)):
    """
    Evaluates logged-in student against all active campus drives.
    Returns exact reasons for ELIGIBLE, NOT ELIGIBLE, and PENDING statuses.
    """
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")
        
    student_clean = clean_doc(student)
    drives = list(db[COLLECTIONS["COMPANY_DRIVES"]].find({"status": "Active"}).sort("drive_date", 1))
    
    results = []
    eligible_count = 0
    
    for d in drives:
        criteria = d.get("criteria", {})
        comp = None
        if d.get("company_id"):
            comp = db[COLLECTIONS["COMPANIES"]].find_one({"_id": d["company_id"]})
            
        evaluation = evaluate_eligibility(student_clean, criteria)
        if evaluation["is_eligible"]:
            eligible_count += 1
            
        # Check if already applied
        has_applied = bool(db[COLLECTIONS["APPLICATIONS"]].find_one({
            "student_id": student["_id"],
            "drive_id": d["_id"]
        }))
        
        results.append({
            "drive_id": str(d["_id"]),
            "title": d.get("title"),
            "job_role": d.get("job_role"),
            "company_name": comp.get("name") if comp else "Corporate Partner",
            "ctc_lpa": d.get("ctc_lpa", 0.0),
            "drive_date": d.get("drive_date"),
            "status": evaluation["status"],
            "badge_color": evaluation["badge_color"],
            "is_eligible": evaluation["is_eligible"],
            "has_applied": has_applied,
            "passed_criteria": evaluation["passed_criteria"],
            "failed_criteria": evaluation["failed_criteria"],
            "pending_checks": evaluation["pending_checks"]
        })
        
    return {
        "student_name": student.get("name"),
        "cgpa": student.get("cgpa"),
        "backlogs": student.get("backlogs"),
        "total_drives_scanned": len(drives),
        "eligible_drives_count": eligible_count,
        "eligibility_rate": round((eligible_count / len(drives) * 100), 1) if drives else 0.0,
        "drives": results
    }

@router.post("/drives/{drive_id}/run")
async def run_drive_eligibility_scan(
    drive_id: str,
    department: Optional[str] = None,
    current_user: dict = Depends(require_role(["officer", "admin"]))
):
    """
    Runs deterministic bulk eligibility scanner for a specific recruitment drive across all students.
    """
    db = get_database()
    d_id = parse_object_id(drive_id)
    drive = db[COLLECTIONS["COMPANY_DRIVES"]].find_one({"_id": d_id})
    if not drive:
        raise HTTPException(status_code=404, detail="Drive not found")
        
    query = {}
    if department and department != "All":
        query["department"] = department
        
    students = list(db[COLLECTIONS["STUDENTS"]].find(query).sort("cgpa", -1))
    cleaned_students = clean_docs(students)
    
    criteria = drive.get("criteria", {})
    bulk_result = bulk_evaluate_drive(cleaned_students, criteria)
    
    comp = db[COLLECTIONS["COMPANIES"]].find_one({"_id": drive.get("company_id")})
    bulk_result["drive_title"] = drive.get("title")
    bulk_result["company_name"] = comp.get("name") if comp else "Recruitment Partner"
    bulk_result["criteria"] = criteria
    
    return bulk_result
