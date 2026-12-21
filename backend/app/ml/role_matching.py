from typing import Dict, Any, List

JOB_ROLES_CATALOG = {
    "software_engineer": {
        "title": "Software Engineer",
        "category": "Core Engineering",
        "description": "Generalist software engineering focusing on scalable architecture, clean code, data structures, algorithms, and modular design.",
        "skills": {
            "Data Structures & Algorithms": 0.25,
            "Programming": 0.20,
            "Operating Systems": 0.15,
            "Database Management": 0.15,
            "Computer Networks": 0.10,
            "Problem Solving": 0.15
        },
        "benchmarks": {
            "Data Structures & Algorithms": 75,
            "Programming": 75,
            "Operating Systems": 65,
            "Database Management": 65,
            "Computer Networks": 60,
            "Problem Solving": 75
        }
    },
    "full_stack_developer": {
        "title": "Full Stack Developer",
        "category": "Web & Cloud",
        "description": "End-to-end web product development with modern frontend frameworks, RESTful backend APIs, and database modeling.",
        "skills": {
            "Web Development": 0.30,
            "Programming": 0.20,
            "Database Management": 0.20,
            "Data Structures & Algorithms": 0.15,
            "Problem Solving": 0.15
        },
        "benchmarks": {
            "Web Development": 80,
            "Programming": 75,
            "Database Management": 70,
            "Data Structures & Algorithms": 65,
            "Problem Solving": 70
        }
    },
    "java_developer": {
        "title": "Java Developer",
        "category": "Enterprise Backend",
        "description": "Enterprise software engineering using Java, Spring Boot, microservices architecture, and relational database systems.",
        "skills": {
            "Programming": 0.30,
            "Database Management": 0.20,
            "Data Structures & Algorithms": 0.20,
            "Operating Systems": 0.15,
            "Computer Networks": 0.15
        },
        "benchmarks": {
            "Programming": 80,
            "Database Management": 75,
            "Data Structures & Algorithms": 70,
            "Operating Systems": 65,
            "Computer Networks": 65
        }
    },
    "python_developer": {
        "title": "Python Developer",
        "category": "Backend & Automation",
        "description": "Backend services, data pipelines, scripting, and web APIs built with Python, FastAPI, Django, and modern tooling.",
        "skills": {
            "Programming": 0.30,
            "Database Management": 0.20,
            "Data Structures & Algorithms": 0.20,
            "Problem Solving": 0.15,
            "Computer Networks": 0.15
        },
        "benchmarks": {
            "Programming": 80,
            "Database Management": 70,
            "Data Structures & Algorithms": 70,
            "Problem Solving": 75,
            "Computer Networks": 60
        }
    },
    "ml_engineer": {
        "title": "Machine Learning Engineer",
        "category": "Data & AI",
        "description": "Designing and deploying production machine learning models, statistical analysis, model evaluation, and inference pipelines.",
        "skills": {
            "Machine Learning": 0.35,
            "Programming": 0.25,
            "Data Structures & Algorithms": 0.15,
            "Database Management": 0.15,
            "Problem Solving": 0.10
        },
        "benchmarks": {
            "Machine Learning": 80,
            "Programming": 80,
            "Data Structures & Algorithms": 70,
            "Database Management": 65,
            "Problem Solving": 75
        }
    },
    "data_analyst": {
        "title": "Data Analyst",
        "category": "Analytics & BI",
        "description": "Transforming business data into actionable visual insights using SQL, statistical modeling, Python/R, and BI reporting tools.",
        "skills": {
            "Database Management": 0.35,
            "Aptitude": 0.25,
            "Programming": 0.20,
            "Communication": 0.20
        },
        "benchmarks": {
            "Database Management": 80,
            "Aptitude": 75,
            "Programming": 65,
            "Communication": 75
        }
    },
    "cloud_engineer": {
        "title": "Cloud Engineer",
        "category": "Infrastructure & DevOps",
        "description": "Architecting, deploying, and securing scalable cloud infrastructure across AWS/GCP/Azure with containerization and networking.",
        "skills": {
            "Computer Networks": 0.30,
            "Operating Systems": 0.25,
            "Database Management": 0.20,
            "Programming": 0.15,
            "Problem Solving": 0.10
        },
        "benchmarks": {
            "Computer Networks": 80,
            "Operating Systems": 75,
            "Database Management": 70,
            "Programming": 65,
            "Problem Solving": 65
        }
    },
    "backend_developer": {
        "title": "Backend Developer",
        "category": "Backend Systems",
        "description": "High-throughput server-side architecture, REST & GraphQL APIs, caching layers, and database performance tuning.",
        "skills": {
            "Programming": 0.25,
            "Database Management": 0.25,
            "Operating Systems": 0.20,
            "Computer Networks": 0.15,
            "Data Structures & Algorithms": 0.15
        },
        "benchmarks": {
            "Programming": 80,
            "Database Management": 80,
            "Operating Systems": 70,
            "Computer Networks": 70,
            "Data Structures & Algorithms": 70
        }
    },
    "frontend_developer": {
        "title": "Frontend Developer",
        "category": "UI/UX Engineering",
        "description": "Crafting responsive, accessible, high-performance web user interfaces using modern JavaScript/TypeScript, React, and CSS architecture.",
        "skills": {
            "Web Development": 0.40,
            "Programming": 0.25,
            "Problem Solving": 0.20,
            "Communication": 0.15
        },
        "benchmarks": {
            "Web Development": 85,
            "Programming": 75,
            "Problem Solving": 70,
            "Communication": 70
        }
    }
}

def calculate_role_matching(student_skills: Dict[str, float], role_key: str = None) -> Dict[str, Any]:
    """
    Computes weighted competency matching between student assessed skills and job role requirements.
    Can evaluate a single role or rank all supported roles.
    """
    results = []
    roles_to_evaluate = [role_key] if role_key and role_key in JOB_ROLES_CATALOG else list(JOB_ROLES_CATALOG.keys())
    
    for r_key in roles_to_evaluate:
        role_def = JOB_ROLES_CATALOG[r_key]
        weights = role_def["skills"]
        benchmarks = role_def["benchmarks"]
        
        total_suitability = 0.0
        matched_skills = []
        missing_skills = []
        skill_breakdown = []
        
        for skill_name, weight in weights.items():
            student_prof = float(student_skills.get(skill_name, 50.0))
            required_prof = float(benchmarks.get(skill_name, 70.0))
            
            # Competency ratio capped at 1.0 (extra points don't inflate over 100%)
            ratio = min(1.0, student_prof / required_prof if required_prof > 0 else 1.0)
            weighted_contrib = ratio * weight * 100.0
            total_suitability += weighted_contrib
            
            diff = student_prof - required_prof
            status = "STRONG" if diff >= 0 else ("MODERATE_GAP" if diff >= -15 else "CRITICAL_GAP")
            
            skill_info = {
                "skill": skill_name,
                "weight_percent": int(weight * 100),
                "required_score": required_prof,
                "student_score": round(student_prof, 1),
                "difference": round(diff, 1),
                "status": status
            }
            skill_breakdown.append(skill_info)
            
            if diff >= 0:
                matched_skills.append(skill_name)
            else:
                missing_skills.append({
                    "skill": skill_name,
                    "gap": abs(round(diff, 1)),
                    "urgency": "High" if diff < -15 else "Medium"
                })
                
        suitability_percent = round(total_suitability, 1)
        
        if suitability_percent >= 85:
            fit_tier = "High Fit"
            color = "emerald"
        elif suitability_percent >= 65:
            fit_tier = "Moderate Fit"
            color = "indigo"
        elif suitability_percent >= 50:
            fit_tier = "Developing Fit"
            color = "amber"
        else:
            fit_tier = "Low Fit"
            color = "rose"

        results.append({
            "role_key": r_key,
            "title": role_def["title"],
            "category": role_def["category"],
            "description": role_def["description"],
            "suitability_percentage": suitability_percent,
            "fit_tier": fit_tier,
            "color": color,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "skill_breakdown": skill_breakdown,
            "recommendations": [
                f"Boost {item['skill']} by +{item['gap']} points to achieve competitive benchmark."
                for item in missing_skills[:3]
            ] or [f"Exceptional alignment with standard {role_def['title']} recruitment benchmarks."]
        })

    # Sort by suitability descending
    results.sort(key=lambda x: x["suitability_percentage"], reverse=True)
    
    if role_key and role_key in JOB_ROLES_CATALOG:
        return results[0]
    return {
        "top_match": results[0] if results else None,
        "all_roles": results
    }
