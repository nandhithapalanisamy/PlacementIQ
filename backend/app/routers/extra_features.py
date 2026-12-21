from fastapi import APIRouter, HTTPException, status, Depends
from datetime import datetime
from typing import Dict, Any, List, Optional
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.middleware.auth import get_current_user
from app.utils.helpers import clean_doc, clean_docs, parse_object_id

router = APIRouter(prefix="/extra", tags=["Advanced Placement Ecosystem Features"])

# 6.3 Recruitment Simulation
@router.post("/recruitment-simulation")
async def run_recruitment_simulation(payload: Dict[str, Any], current_user: dict = Depends(get_current_user)):
    """
    Simulates a 5-stage recruitment process:
    1. Resume Screening
    2. Aptitude Test
    3. Coding Assessment
    4. Technical Interview
    5. HR Interview
    Clearly distinguished from actual company selection decisions.
    """
    company_name = payload.get("company_name", "Tier 1 Technology Partner")
    role = payload.get("job_role", "Software Engineer")
    
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    student = db[COLLECTIONS["STUDENTS"]].find_one({"user_id": user_id})
    
    cgpa = student.get("cgpa", 7.5) if student else 7.5
    backlogs = student.get("backlogs", 0) if student else 0
    coding = student.get("coding_score", 65.0) if student else 65.0
    aptitude = student.get("aptitude_score", 70.0) if student else 70.0
    mock = student.get("mock_interview_score", 65.0) if student else 65.0
    
    # Stage 1: Resume Screening
    stage1_pass = cgpa >= 7.0 and backlogs == 0
    stage1_score = min(98.0, cgpa * 11.5)
    
    # Stage 2: Aptitude Test
    stage2_pass = stage1_pass and aptitude >= 65.0
    stage2_score = aptitude
    
    # Stage 3: Coding Assessment
    stage3_pass = stage2_pass and coding >= 65.0
    stage3_score = coding
    
    # Stage 4: Technical Interview
    stage4_pass = stage3_pass and mock >= 65.0
    stage4_score = mock
    
    # Stage 5: HR Interview
    stage5_pass = stage4_pass and (mock >= 70.0 or student.get("communication_score", 70.0) >= 70.0)
    stage5_score = student.get("communication_score", 75.0) if student else 75.0
    
    final_verdict = "SELECTED (SIMULATION OFFER)" if stage5_pass else "DID NOT CLEAR FULL FUNNEL"
    elimination_stage = None
    if not stage1_pass: elimination_stage = "Stage 1: Resume Screening (CGPA/Backlog cutoff)"
    elif not stage2_pass: elimination_stage = "Stage 2: Online Aptitude Screening"
    elif not stage3_pass: elimination_stage = "Stage 3: Coding & DSA Speed Round"
    elif not stage4_pass: elimination_stage = "Stage 4: Technical Deep-Dive Interview"
    elif not stage5_pass: elimination_stage = "Stage 5: HR Behavioral Final Round"

    stages = [
        {"stage": "1. Resume Screening", "passed": stage1_pass, "score": round(stage1_score, 1), "cutoff": 75.0, "feedback": "Cleared academic & profile filter." if stage1_pass else "CGPA or backlogs tripped corporate screening filter."},
        {"stage": "2. Aptitude Test", "passed": stage2_pass, "score": round(stage2_score, 1), "cutoff": 65.0, "feedback": "Strong logical speed." if stage2_pass else "Fell short of aptitude cutoff."},
        {"stage": "3. Coding Assessment", "passed": stage3_pass, "score": round(stage3_score, 1), "cutoff": 65.0, "feedback": "Algorithms & complexity verified." if stage3_pass else "Need higher DSA test accuracy."},
        {"stage": "4. Technical Interview", "passed": stage4_pass, "score": round(stage4_score, 1), "cutoff": 65.0, "feedback": "Sound CS fundamentals." if stage4_pass else "Technical depth in Core CS needs polish."},
        {"stage": "5. HR Interview", "passed": stage5_pass, "score": round(stage5_score, 1), "cutoff": 70.0, "feedback": "STAR behavioral delivery validated." if stage5_pass else "Communication & culture fit needs work."}
    ]

    return {
        "company_name": company_name,
        "job_role": role,
        "simulation_disclaimer": "This is a synthetic mock recruitment simulation for preparation purposes only. It is completely independent from actual company hiring decisions.",
        "final_verdict": final_verdict,
        "elimination_stage": elimination_stage,
        "simulation_composite_score": round((stage1_score + stage2_score + stage3_score + stage4_score + stage5_score) / 5, 1),
        "stages": stages
    }

# 6.6 Alumni Success Insights
@router.get("/alumni-insights")
async def get_alumni_insights():
    return {
        "alumni_tracks": [
            {
                "domain": "Product & Big Tech (SDE)",
                "common_pathway": "Started with DSA in Semester 5 -> 300+ LeetCode problems -> 2 Full-Stack projects -> Secured Product Internships.",
                "top_skills": ["DSA", "System Design", "Go / Java", "Distributed Systems"],
                "avg_alumni_package": "18.5 LPA",
                "hiring_companies": ["Google", "Amazon", "Microsoft", "Uber"]
            },
            {
                "domain": "Cloud & Enterprise Solutions",
                "common_pathway": "Completed AWS Cloud Practitioner certification -> Built microservices with Docker & Spring Boot -> Cleared technical assessments.",
                "top_skills": ["AWS", "Docker", "Java Spring Boot", "Kubernetes"],
                "avg_alumni_package": "12.4 LPA",
                "hiring_companies": ["Cisco", "Oracle", "SAP", "Salesforce"]
            },
            {
                "domain": "FinTech & Data Engineering",
                "common_pathway": "Advanced SQL & Database Normalization -> Python ETL pipelines -> Quantitative aptitude focus.",
                "top_skills": ["SQL", "Python", "Data Warehousing", "Kafka"],
                "avg_alumni_package": "14.2 LPA",
                "hiring_companies": ["Goldman Sachs", "Morgan Stanley", "JPMorgan Chase"]
            }
        ],
        "industry_distribution": [
            {"sector": "Product & Software Services", "percentage": 42.0},
            {"sector": "FinTech & Investment Banking", "percentage": 24.5},
            {"sector": "Cloud Infrastructure & SaaS", "percentage": 18.0},
            {"sector": "Automotive & Embedded Systems", "percentage": 15.5}
        ]
    }

# 6.7 Peer Learning Groups
@router.get("/peer-groups")
async def list_peer_groups(current_user: dict = Depends(get_current_user)):
    db = get_database()
    groups = list(db[COLLECTIONS["STUDY_GROUPS"]].find({}))
    if not groups:
        return [
            {
                "id": "grp_1",
                "title": "DSA & LeetCode Sprint Squad",
                "target_role": "Software Engineer",
                "focus_area": "Dynamic Programming & Graph Traversals",
                "members_count": 8,
                "schedule": "Mon & Thu 7:00 PM",
                "is_member": True
            },
            {
                "id": "grp_2",
                "title": "Full-Stack System Design Circle",
                "target_role": "Full Stack Developer",
                "focus_area": "Microservices, Caching, and Message Queues",
                "members_count": 6,
                "schedule": "Wed & Sat 6:30 PM",
                "is_member": False
            },
            {
                "id": "grp_3",
                "title": "Core CS & Aptitude Velocity",
                "target_role": "Generalist SDE",
                "focus_area": "OS, DBMS, Networks, and Speed Math",
                "members_count": 12,
                "schedule": "Daily 8:00 AM",
                "is_member": False
            }
        ]
    return clean_docs(groups)

@router.post("/peer-groups/join/{group_id}")
async def join_peer_group(group_id: str, current_user: dict = Depends(get_current_user)):
    return {"message": "Successfully enrolled in study group", "group_id": group_id}

# 6.8 Interview Experience Repository
@router.get("/interview-experiences")
async def list_interview_experiences():
    return [
        {
            "id": "exp_1",
            "company": "Amazon",
            "role": "Software Development Engineer 1",
            "date": "October 2026",
            "difficulty": "Challenging",
            "selection_rounds": ["Online Assessment (2 Coding + Work Simulation)", "Technical Round 1 (Trees & HashMaps)", "Technical Round 2 (System Design & OS)", "Bar Raiser (STAR Leadership Principles)"],
            "faqs": [
                "Implement LRU Cache with O(1) get and put operations.",
                "Explain how write-through vs write-back caching works.",
                "Describe a time you strongly disagreed with a peer on technical architecture."
            ],
            "tips": "Emphasize Leadership Principles in every single answer. Be explicit about time and memory complexity."
        },
        {
            "id": "exp_2",
            "company": "Tata Consultancy Services (TCS Digital)",
            "role": "Digital Software Engineer",
            "date": "September 2026",
            "difficulty": "Moderate",
            "selection_rounds": ["National Qualifier Test (Aptitude + Coding)", "Technical Interview", "Managerial & HR Round"],
            "faqs": [
                "Difference between SQL Joins: INNER, LEFT, FULL OUTER.",
                "Explain the four pillars of Object-Oriented Programming with practical code.",
                "How do you handle merge conflicts in Git?"
            ],
            "tips": "Focus heavily on clear communication, clean code formatting, and DBMS fundamentals."
        }
    ]

# 6.9 Automated Placement Notifications
@router.get("/notifications")
async def get_my_notifications(current_user: dict = Depends(get_current_user)):
    db = get_database()
    user_id = parse_object_id(current_user["id"])
    notifs = list(db[COLLECTIONS["NOTIFICATIONS"]].find({"user_id": user_id}).sort("created_at", -1).limit(20))
    if not notifs:
        return [
            {
                "id": "notif_1",
                "title": "New Campus Drive Announced",
                "message": "Microsoft has opened registration for SDE Internship & Full-Time. Minimum CGPA: 7.5.",
                "type": "drive",
                "is_read": False,
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "id": "notif_2",
                "title": "Eligibility Verified",
                "message": "You are confirmed ELIGIBLE for TCS Digital and Cognizant campus drives.",
                "type": "eligibility",
                "is_read": False,
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "id": "notif_3",
                "title": "Roadmap Milestone Reminder",
                "message": "Week 1 DSA Roadmap tasks pending: Complete 3 Two-Pointer questions.",
                "type": "roadmap",
                "is_read": True,
                "created_at": datetime.utcnow().isoformat()
            }
        ]
    return clean_docs(notifs)

@router.put("/notifications/{id}/read")
async def mark_notification_read(id: str, current_user: dict = Depends(get_current_user)):
    db = get_database()
    db[COLLECTIONS["NOTIFICATIONS"]].update_one({"_id": parse_object_id(id)}, {"$set": {"is_read": True}})
    return {"message": "Notification marked as read"}
