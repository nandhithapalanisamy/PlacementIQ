import logging
from datetime import datetime
from bson import ObjectId
from app.database.connection import get_database
from app.models.collections import COLLECTIONS
from app.utils.security import hash_password

logger = logging.getLogger("placementiq.seed")

def ensure_assessments_seeded(db):
    """Ensures all 30 placement assessment topics (with 20 questions each) exist in MongoDB and removes legacy stubs."""
    from app.data.mcq_bank import ALL_ASSESSMENT_TOPICS
    now = datetime.utcnow()
    valid_titles = {t["title"] for t in ALL_ASSESSMENT_TOPICS}

    # Remove any legacy incomplete or empty assessments (< 20 questions or obsolete title)
    for existing in list(db[COLLECTIONS["ASSESSMENTS"]].find({}, {"_id": 1, "title": 1, "questions": 1})):
        if existing.get("title") not in valid_titles or len(existing.get("questions", [])) < 20:
            db[COLLECTIONS["ASSESSMENTS"]].delete_one({"_id": existing["_id"]})

    existing_titles = {
        doc.get("title")
        for doc in db[COLLECTIONS["ASSESSMENTS"]].find({}, {"title": 1})
    }
    inserted = 0
    for topic_doc in ALL_ASSESSMENT_TOPICS:
        if topic_doc["title"] not in existing_titles:
            doc_copy = dict(topic_doc)
            doc_copy["created_at"] = now
            db[COLLECTIONS["ASSESSMENTS"]].insert_one(doc_copy)
            inserted += 1
    if inserted > 0:
        logger.info(f"Seeded {inserted} adaptive assessment topics.")


def ensure_coding_problems_seeded(db):
    """Ensures all coding, DSA, problem solving, and SQL practice problems are stored in MongoDB."""
    from app.data.coding_problems import ALL_CODING_PROBLEMS
    now = datetime.utcnow()
    existing_ids = {
        doc.get("id")
        for doc in db["coding_problems"].find({}, {"id": 1})
    }
    inserted = 0
    for p in ALL_CODING_PROBLEMS:
        if p["id"] not in existing_ids:
            doc_copy = dict(p)
            doc_copy["created_at"] = now
            db["coding_problems"].insert_one(doc_copy)
            inserted += 1
    if inserted > 0:
        logger.info(f"Seeded {inserted} coding & SQL practice problems into MongoDB.")


def seed_database():
    db = get_database()

    # Check if already seeded
    if db[COLLECTIONS["USERS"]].count_documents({}) > 0:
        ensure_assessments_seeded(db)
        ensure_coding_problems_seeded(db)
        logger.info("Database already contains records. Verified 30 assessment topics & coding problems.")
        return

    logger.info("Starting comprehensive database seeding with realistic engineering college dataset...")
    now = datetime.utcnow()
    pwd_hash = hash_password("password123")
    
    # 1. DEPARTMENTS
    departments = [
        {"code": "CSE", "name": "Computer Science and Engineering", "hod_name": "Dr. S. Ramanathan"},
        {"code": "IT", "name": "Information Technology", "hod_name": "Dr. M. Geetha"},
        {"code": "ECE", "name": "Electronics and Communication", "hod_name": "Dr. K. Narayanan"},
        {"code": "EEE", "name": "Electrical and Electronics", "hod_name": "Dr. P. Sundaram"},
        {"code": "MECH", "name": "Mechanical Engineering", "hod_name": "Dr. R. Balaji"}
    ]
    dept_ids = {}
    for d in departments:
        d["created_at"] = now
        res = db[COLLECTIONS["DEPARTMENTS"]].insert_one(d)
        dept_ids[d["name"]] = res.inserted_id

    # 2. BATCHES
    batches = [
        {"graduation_year": 2026, "label": "Batch of 2026 (Final Year)", "is_active": True, "created_at": now},
        {"graduation_year": 2027, "label": "Batch of 2027 (Pre-Final Year)", "is_active": True, "created_at": now},
        {"graduation_year": 2025, "label": "Batch of 2025 (Graduated)", "is_active": False, "created_at": now}
    ]
    for b in batches:
        db[COLLECTIONS["BATCHES"]].insert_one(b)

    # 3. CORE USERS (Student, Officer, Admin)
    # Student
    student_user_res = db[COLLECTIONS["USERS"]].insert_one({
        "name": "Alexander Chen",
        "email": "student@placementiq.edu",
        "password_hash": pwd_hash,
        "role": "student",
        "department": "Computer Science and Engineering",
        "is_active": True,
        "created_at": now,
        "updated_at": now
    })
    
    # Officer
    db[COLLECTIONS["USERS"]].insert_one({
        "name": "Dr. Rajesh Kumar",
        "email": "officer@placementiq.edu",
        "password_hash": pwd_hash,
        "role": "officer",
        "department": "Campus Placement Cell",
        "is_active": True,
        "created_at": now,
        "updated_at": now
    })
    
    # Admin
    db[COLLECTIONS["USERS"]].insert_one({
        "name": "System Administrator",
        "email": "admin@placementiq.edu",
        "password_hash": pwd_hash,
        "role": "admin",
        "department": "Academic Directorate",
        "is_active": True,
        "created_at": now,
        "updated_at": now
    })

    # 4. STUDENT PROFILES (Primary student + cohort)
    primary_student_res = db[COLLECTIONS["STUDENTS"]].insert_one({
        "user_id": student_user_res.inserted_id,
        "name": "Alexander Chen",
        "email": "student@placementiq.edu",
        "register_no": "ENG2026042",
        "department": "Computer Science and Engineering",
        "graduation_year": 2026,
        "cgpa": 8.74,
        "backlogs": 0,
        "attendance": 89.5,
        "phone": "+91 98450 12345",
        "github_url": "https://github.com/alexchen",
        "portfolio_url": "https://alexchen.dev",
        "coding_score": 78.5,
        "dsa_score": 75.0,
        "aptitude_score": 82.0,
        "communication_score": 80.0,
        "mock_interview_score": 78.0,
        "internship_count": 1,
        "project_count": 2,
        "certification_count": 2,
        "target_role": "software_engineer",
        "is_placed": False,
        "programming_languages": ["Python", "Java", "C++", "JavaScript", "SQL"],
        "technical_skills": ["Data Structures", "Algorithms", "React", "Node.js", "Docker", "MongoDB", "FastAPI"],
        "soft_skills": ["Problem Solving", "Technical Communication", "Agile Collaboration"],
        "projects": [
            {
                "id": "proj_1",
                "title": "PlacementIQ Analytics Engine",
                "description": "Intelligent machine learning placement readiness and deterministic eligibility scanning portal.",
                "tech_stack": ["React", "FastAPI", "MongoDB", "Scikit-Learn"],
                "github_link": "https://github.com/alexchen/placementiq",
                "demo_link": "https://placementiq.demo.app"
            },
            {
                "id": "proj_2",
                "title": "High-Throughput Distributed Microservices",
                "description": "Asynchronous task queue processing over 50,000 events/minute using Redis and Python.",
                "tech_stack": ["Python", "Redis", "Docker", "FastAPI"],
                "github_link": "https://github.com/alexchen/distributed-queue"
            }
        ],
        "internships": [
            {
                "id": "intern_1",
                "company_name": "Apex Cloud Technologies",
                "role": "Software Engineering Intern",
                "duration_months": 3,
                "description": "Constructed RESTful microservices, containerized micro-frontends, and optimized database queries."
            }
        ],
        "certifications": [
            {
                "id": "cert_1",
                "title": "AWS Certified Solutions Architect – Associate",
                "issuing_org": "Amazon Web Services",
                "issue_date": "2025-09-10",
                "credential_url": "https://aws.amazon.com/verify"
            },
            {
                "id": "cert_2",
                "title": "Meta Certified Front-End Developer",
                "issuing_org": "Coursera & Meta",
                "issue_date": "2025-04-12"
            }
        ],
        "is_verified": True,
        "created_at": now,
        "updated_at": now
    })

    # Cohort of realistic engineering students for analytics, filtering, and bulk scanning
    cohort_students = [
        {"name": "Priya Sharma", "reg": "ENG2026001", "dept": "Computer Science and Engineering", "cgpa": 9.45, "backlogs": 0, "coding": 88.0, "dsa": 85.0, "apt": 90.0, "comm": 85.0, "placed": True, "projects": 3, "internships": 2},
        {"name": "Rohan Verma", "reg": "ENG2026002", "dept": "Computer Science and Engineering", "cgpa": 8.15, "backlogs": 0, "coding": 72.0, "dsa": 68.0, "apt": 76.0, "comm": 74.0, "placed": True, "projects": 2, "internships": 1},
        {"name": "Ananya Iyer", "reg": "ENG2026003", "dept": "Information Technology", "cgpa": 8.90, "backlogs": 0, "coding": 82.0, "dsa": 80.0, "apt": 84.0, "comm": 88.0, "placed": True, "projects": 2, "internships": 1},
        {"name": "Karthik Subramanian", "reg": "ENG2026004", "dept": "Information Technology", "cgpa": 7.35, "backlogs": 1, "coding": 64.0, "dsa": 58.0, "apt": 68.0, "comm": 65.0, "placed": False, "projects": 1, "internships": 0},
        {"name": "Sneha Patel", "reg": "ENG2026005", "dept": "Electronics and Communication", "cgpa": 8.60, "backlogs": 0, "coding": 70.0, "dsa": 68.0, "apt": 82.0, "comm": 80.0, "placed": True, "projects": 2, "internships": 1},
        {"name": "Vikramaditya Rao", "reg": "ENG2026006", "dept": "Electronics and Communication", "cgpa": 6.80, "backlogs": 2, "coding": 54.0, "dsa": 48.0, "apt": 62.0, "comm": 60.0, "placed": False, "projects": 1, "internships": 0},
        {"name": "Meera Nair", "reg": "ENG2026007", "dept": "Electrical and Electronics", "cgpa": 8.20, "backlogs": 0, "coding": 62.0, "dsa": 60.0, "apt": 75.0, "comm": 78.0, "placed": False, "projects": 2, "internships": 1},
        {"name": "Arjun Das", "reg": "ENG2026008", "dept": "Mechanical Engineering", "cgpa": 7.85, "backlogs": 0, "coding": 55.0, "dsa": 50.0, "apt": 74.0, "comm": 72.0, "placed": False, "projects": 1, "internships": 1},
        {"name": "Divya Reddy", "reg": "ENG2026009", "dept": "Computer Science and Engineering", "cgpa": 8.92, "backlogs": 0, "coding": 84.0, "dsa": 82.0, "apt": 86.0, "comm": 85.0, "placed": True, "projects": 3, "internships": 2},
        {"name": "Siddharth Jain", "reg": "ENG2026010", "dept": "Information Technology", "cgpa": 6.45, "backlogs": 1, "coding": 58.0, "dsa": 52.0, "apt": 60.0, "comm": 62.0, "placed": False, "projects": 1, "internships": 0},
        {"name": "Pooja Hegde", "reg": "ENG2026011", "dept": "Computer Science and Engineering", "cgpa": 9.10, "backlogs": 0, "coding": 86.0, "dsa": 84.0, "apt": 88.0, "comm": 86.0, "placed": True, "projects": 3, "internships": 2},
        {"name": "Varun Menon", "reg": "ENG2026012", "dept": "Electronics and Communication", "cgpa": 7.60, "backlogs": 0, "coding": 66.0, "dsa": 62.0, "apt": 72.0, "comm": 70.0, "placed": False, "projects": 2, "internships": 0}
    ]
    
    for cs in cohort_students:
        db[COLLECTIONS["STUDENTS"]].insert_one({
            "name": cs["name"],
            "email": f"{cs['reg'].lower()}@placementiq.edu",
            "register_no": cs["reg"],
            "department": cs["dept"],
            "graduation_year": 2026,
            "cgpa": cs["cgpa"],
            "backlogs": cs["backlogs"],
            "attendance": 88.0,
            "phone": "+91 98450 00000",
            "github_url": f"https://github.com/{cs['reg'].lower()}",
            "coding_score": cs["coding"],
            "dsa_score": cs["dsa"],
            "aptitude_score": cs["apt"],
            "communication_score": cs["comm"],
            "mock_interview_score": cs["coding"] * 0.9,
            "internship_count": cs["internships"],
            "project_count": cs["projects"],
            "certification_count": 1,
            "target_role": "software_engineer",
            "is_placed": cs["placed"],
            "is_verified": True,
            "created_at": now,
            "updated_at": now
        })

    # 5. COMPANIES & RECRUITMENT DRIVES
    companies_data = [
        {
            "name": "Google",
            "industry": "Software & Internet",
            "description": "Global technology company specializing in search, cloud computing, software, and hardware.",
            "website": "https://careers.google.com",
            "tier": "Tier 1",
            "locations": ["Bangalore", "Hyderabad"],
            "required_skills": ["Data Structures", "Algorithms", "System Design", "C++", "Java", "Python"]
        },
        {
            "name": "Microsoft",
            "industry": "Enterprise Software & Cloud",
            "description": "World leader in cloud infrastructure, operating systems, and developer platforms.",
            "website": "https://careers.microsoft.com",
            "tier": "Tier 1",
            "locations": ["Hyderabad", "Noida", "Bangalore"],
            "required_skills": ["Data Structures", "Algorithms", "C#", "Azure", "Operating Systems"]
        },
        {
            "name": "Amazon",
            "industry": "E-Commerce & Cloud Computing",
            "description": "World's largest e-commerce and cloud provider operating AWS and global logistics.",
            "website": "https://amazon.jobs",
            "tier": "Tier 1",
            "locations": ["Bangalore", "Chennai", "Hyderabad"],
            "required_skills": ["Java", "Distributed Systems", "AWS", "Algorithms", "Object-Oriented Design"]
        },
        {
            "name": "Cisco Systems",
            "industry": "Networking & Security",
            "description": "Worldwide leader in networking hardware, software, and cybersecurity solutions.",
            "website": "https://cisco.com/careers",
            "tier": "Tier 1",
            "locations": ["Bangalore"],
            "required_skills": ["Computer Networks", "Python", "Linux", "Operating Systems", "C"]
        },
        {
            "name": "Tata Consultancy Services (TCS Digital)",
            "industry": "IT Services & Consulting",
            "description": "Global leader in IT services, consulting, and business solutions.",
            "website": "https://tcs.com/careers",
            "tier": "Tier 2",
            "locations": ["Pan India"],
            "required_skills": ["Java", "Python", "SQL", "Aptitude", "Web Development"]
        }
    ]
    
    comp_map = {}
    for c in companies_data:
        c["created_at"] = now
        res = db[COLLECTIONS["COMPANIES"]].insert_one(c)
        comp_map[c["name"]] = res.inserted_id

    # Recruitment Drives
    drives_data = [
        {
            "company_id": comp_map["Google"],
            "title": "Google University Graduate Software Engineer 2026",
            "job_role": "Software Engineer",
            "ctc_lpa": 32.5,
            "drive_date": "2026-12-15",
            "deadline": "2026-12-05",
            "description": "Full-time SDE role for graduating engineering seniors. Rigorous DSA and algorithmic rounds.",
            "selection_rounds": ["Online Assessment (2 Coding)", "Technical Round 1 (DSA)", "Technical Round 2 (System Architecture)", "Googleyness & Leadership"],
            "status": "Active",
            "criteria": {
                "min_cgpa": 8.0,
                "max_backlogs": 0,
                "eligible_departments": ["Computer Science and Engineering", "Information Technology"],
                "graduation_years": [2026],
                "min_attendance": 75.0
            }
        },
        {
            "company_id": comp_map["Microsoft"],
            "title": "Microsoft SDE Campus Hiring Drive",
            "job_role": "Software Engineer",
            "ctc_lpa": 28.0,
            "drive_date": "2026-12-18",
            "deadline": "2026-12-08",
            "description": "Exciting software engineering opportunities across Azure, Office 365, and Core OS.",
            "selection_rounds": ["Codility Coding Test", "Technical Interview 1", "Technical Interview 2", "AA Round"],
            "status": "Active",
            "criteria": {
                "min_cgpa": 7.5,
                "max_backlogs": 0,
                "eligible_departments": ["Computer Science and Engineering", "Information Technology", "Electronics and Communication"],
                "graduation_years": [2026],
                "min_attendance": 75.0
            }
        },
        {
            "company_id": comp_map["Amazon"],
            "title": "Amazon SDE 1 Campus Drive",
            "job_role": "Software Engineer",
            "ctc_lpa": 29.5,
            "drive_date": "2026-12-22",
            "deadline": "2026-12-10",
            "description": "High-impact software engineering roles building high-availability distributed systems.",
            "selection_rounds": ["Online Assessment", "Technical 1 (Data Structures)", "Technical 2 (System Design)", "Bar Raiser"],
            "status": "Active",
            "criteria": {
                "min_cgpa": 7.0,
                "max_backlogs": 0,
                "eligible_departments": ["All"],
                "graduation_years": [2026],
                "min_attendance": 70.0
            }
        },
        {
            "company_id": comp_map.get("Tata Consultancy Services (TCS Digital)") or comp_map.get("Google"),
            "title": "TCS Digital Specialised Engineer Drive",
            "job_role": "Java Developer",
            "ctc_lpa": 7.5,
            "drive_date": "2026-12-28",
            "deadline": "2026-12-20",
            "description": "Premier digital engineering stream for innovative solutions across cloud, analytics, and mobility.",
            "selection_rounds": ["NQT Digital Test", "Technical Interview", "HR Round"],
            "status": "Active",
            "criteria": {
                "min_cgpa": 6.5,
                "max_backlogs": 1,
                "eligible_departments": ["All"],
                "graduation_years": [2026],
                "min_attendance": 70.0
            }
        }
    ]
    
    for d in drives_data:
        d["created_at"] = now
        d["updated_at"] = now
        res = db[COLLECTIONS["COMPANY_DRIVES"]].insert_one(d)
        
        # Link sample application for student
        if "Microsoft" in d["title"]:
            db[COLLECTIONS["APPLICATIONS"]].insert_one({
                "student_id": primary_student_res.inserted_id,
                "drive_id": res.inserted_id,
                "company_id": d["company_id"],
                "status": "shortlisted",
                "current_round": "Technical Round 1",
                "applied_at": now,
                "updated_at": now
            })

    # 6. ASSESSMENTS & CODING PROBLEMS
    ensure_assessments_seeded(db)
    ensure_coding_problems_seeded(db)

    # Seed realistic initial coding submissions & assessment attempt for demo student
    db["coding_submissions"].insert_many([
        {
            "user_id": student_user_res.inserted_id,
            "problem_id": "dsa_arrays_1",
            "problem_title": "Two Sum Indices",
            "track": "DSA",
            "topic": "Arrays",
            "difficulty": "Easy",
            "language": "python",
            "code": "# Initial solved submission",
            "status": "Accepted",
            "passed_count": 4,
            "total_count": 4,
            "runtime_ms": 32,
            "submitted_at": now
        },
        {
            "user_id": student_user_res.inserted_id,
            "problem_id": "dsa_stacks_1",
            "problem_title": "Valid Parentheses",
            "track": "DSA",
            "topic": "Stacks",
            "difficulty": "Easy",
            "language": "python",
            "code": "# Initial solved submission",
            "status": "Accepted",
            "passed_count": 4,
            "total_count": 4,
            "runtime_ms": 28,
            "submitted_at": now
        },
        {
            "user_id": student_user_res.inserted_id,
            "problem_id": "sql_basic_1",
            "problem_title": "Fetch All Engineering Employees",
            "track": "SQL",
            "topic": "Basic Queries",
            "difficulty": "Easy",
            "language": "sql",
            "code": "SELECT emp_id, name, role, salary FROM employees WHERE dept_id = 10;",
            "status": "Accepted",
            "passed_count": 1,
            "total_count": 1,
            "runtime_ms": 2,
            "submitted_at": now
        },
        {
            "user_id": student_user_res.inserted_id,
            "problem_id": "ps_basic_1",
            "problem_title": "Palindrome Integer Check",
            "track": "Problem Solving",
            "topic": "Basic Programming",
            "difficulty": "Easy",
            "language": "python",
            "code": "# Initial solved submission",
            "status": "Accepted",
            "passed_count": 4,
            "total_count": 4,
            "runtime_ms": 24,
            "submitted_at": now
        }
    ])

    db[COLLECTIONS["ASSESSMENT_ATTEMPTS"]].insert_one({
        "user_id": student_user_res.inserted_id,
        "assessment_id": None,
        "assessment_title": "Data Structures & Algorithms (DSA)",
        "category": "DSA",
        "group": "Core Computer Science",
        "total_questions": 20,
        "correct_answers": 16,
        "incorrect_answers": 4,
        "unanswered_count": 0,
        "score_percentage": 80.0,
        "passing_score": 60,
        "is_passed": True,
        "time_taken_seconds": 780,
        "submitted_at": now
    })

    # 7. NOTIFICATIONS
    db[COLLECTIONS["NOTIFICATIONS"]].insert_one({
        "user_id": student_user_res.inserted_id,
        "title": "Welcome to PlacementIQ",
        "message": "Your placement profile is active. Take your first diagnostic assessment and review your Skill DNA.",
        "type": "system",
        "is_read": False,
        "created_at": now
    })
    
    db[COLLECTIONS["NOTIFICATIONS"]].insert_one({
        "user_id": student_user_res.inserted_id,
        "title": "Application Update: Microsoft SDE",
        "message": "You have been shortlisted for Technical Round 1 with Microsoft. Check interview prep guidelines.",
        "type": "application",
        "is_read": False,
        "created_at": now
    })

    # 8. AUDIT LOG
    db[COLLECTIONS["AUDIT_LOGS"]].insert_one({
        "timestamp": now,
        "user_email": "system@placementiq.edu",
        "action": "SYSTEM_SEED",
        "details": "Initialized PlacementIQ campus database with departments, batches, companies, and student cohort.",
        "ip_address": "127.0.0.1"
    })

    logger.info("Database seeding successfully completed!")
