from typing import Dict, Any, List

def calculate_readiness_index(student_profile: Dict[str, Any], assessment_scores: Dict[str, float] = None) -> Dict[str, Any]:
    """
    Configurable Placement Readiness Scoring Engine.
    Kept strictly separate from the ML Placement Probability.
    Categories and weights:
    - Academic Performance: 20%
    - Coding & DSA Knowledge: 25%
    - Quantitative & Logical Aptitude: 15%
    - Communication & Soft Skills: 15%
    - Projects & Internship Experience: 15%
    - Mock Interview & Technical Assessment: 10%
    """
    if assessment_scores is None:
        assessment_scores = {}

    cgpa = float(student_profile.get("cgpa", 7.0) or 7.0)
    backlogs = int(student_profile.get("backlogs", 0) or 0)
    
    # 1. Academic Score (Max 100)
    # CGPA contributes up to 90 points, backlogs penalize 25 points each
    raw_acad = (cgpa / 10.0) * 100.0 - (backlogs * 25.0)
    academic_score = max(10.0, min(100.0, raw_acad))
    
    # 2. Coding & DSA Score
    coding_val = float(student_profile.get("coding_score", assessment_scores.get("coding", 60.0)) or 60.0)
    dsa_val = float(student_profile.get("dsa_score", assessment_scores.get("dsa", 60.0)) or 60.0)
    coding_dsa_score = max(0.0, min(100.0, (coding_val * 0.5) + (dsa_val * 0.5)))
    
    # 3. Aptitude Score
    aptitude_val = float(student_profile.get("aptitude_score", assessment_scores.get("aptitude", 65.0)) or 65.0)
    aptitude_score = max(0.0, min(100.0, aptitude_val))
    
    # 4. Communication Score
    comm_val = float(student_profile.get("communication_score", assessment_scores.get("communication", 65.0)) or 65.0)
    communication_score = max(0.0, min(100.0, comm_val))
    
    # 5. Project & Internship Experience
    projects = student_profile.get("projects", [])
    internships = student_profile.get("internships", [])
    proj_cnt = len(projects) if isinstance(projects, list) else int(student_profile.get("project_count", 1) or 1)
    intern_cnt = len(internships) if isinstance(internships, list) else int(student_profile.get("internship_count", 0) or 0)
    
    # Projects contribute up to 50 pts (25 pts per major project, max 2), internships contribute up to 50 pts (35 pts for first, 15 for second)
    proj_score = min(50.0, proj_cnt * 25.0)
    intern_score = min(50.0, (35.0 if intern_cnt >= 1 else 0.0) + (15.0 if intern_cnt >= 2 else 0.0))
    experience_score = max(15.0, min(100.0, proj_score + intern_score))
    
    # 6. Mock Interview Performance
    mock_val = float(student_profile.get("mock_interview_score", assessment_scores.get("mock_interview", 60.0)) or 60.0)
    mock_score = max(0.0, min(100.0, mock_val))
    
    # Weighted composite score
    weights = {
        "academics": 0.20,
        "coding_dsa": 0.25,
        "aptitude": 0.15,
        "communication": 0.15,
        "experience": 0.15,
        "mock_interview": 0.10
    }
    
    overall_readiness = (
        (academic_score * weights["academics"]) +
        (coding_dsa_score * weights["coding_dsa"]) +
        (aptitude_score * weights["aptitude"]) +
        (communication_score * weights["communication"]) +
        (experience_score * weights["experience"]) +
        (mock_score * weights["mock_interview"])
    )
    overall_readiness = round(overall_readiness, 1)
    
    # Tier classification
    if overall_readiness >= 82:
        level = "Day 1 Company Ready"
        level_badge = "Excellent"
        summary = "Outstanding holistic readiness across academics, algorithmics, and interview communication."
    elif overall_readiness >= 70:
        level = "Placement Ready"
        level_badge = "Strong"
        summary = "Well-balanced preparation suitable for premier campus recruitment drives."
    elif overall_readiness >= 55:
        level = "Progressing – Needs Targeted Practice"
        level_badge = "Moderate"
        summary = "Core fundamentals established; requires focused improvement in weaker technical competencies."
    else:
        level = "At-Risk – Intensive Remediation Required"
        level_badge = "Critical"
        summary = "Immediate attention needed on active backlogs, coding practice, or aptitude benchmarks."

    # Identify strengths and weaknesses
    category_scores = {
        "Academics": round(academic_score, 1),
        "Coding & DSA": round(coding_dsa_score, 1),
        "Aptitude": round(aptitude_score, 1),
        "Communication": round(communication_score, 1),
        "Projects & Internships": round(experience_score, 1),
        "Mock Interview": round(mock_score, 1)
    }
    
    sorted_cats = sorted(category_scores.items(), key=lambda x: x[1], reverse=True)
    strengths = [f"{cat} ({score}/100)" for cat, score in sorted_cats if score >= 70][:3]
    weaknesses = [f"{cat} ({score}/100)" for cat, score in sorted_cats if score < 70][:3]
    
    recommendations = []
    if academic_score < 70:
        recommendations.append("Prioritize clearing active backlogs and maintaining CGPA above 7.5 to clear initial corporate cutoff filters.")
    if coding_dsa_score < 70:
        recommendations.append("Solve at least 3 medium-difficulty DSA problems weekly focusing on Trees, Graphs, and Dynamic Programming.")
    if aptitude_score < 70:
        recommendations.append("Complete 2 timed quantitative speed tests on numbers, speed-distance-time, and logical deduction weekly.")
    if communication_score < 70:
        recommendations.append("Participate in peer group mock interviews and record structured STAR-format behavioral responses.")
    if experience_score < 60:
        recommendations.append("Build a full-stack deployable capstone project with clean GitHub documentation and live demo link.")
    if not recommendations:
        recommendations.append("Maintain high-performance streak with regular competitive programming and advanced system design case studies.")

    # Historical progression simulation
    historical_progression = [
        {"week": "Week 1", "score": max(30.0, round(overall_readiness - 16.0, 1))},
        {"week": "Week 2", "score": max(35.0, round(overall_readiness - 11.5, 1))},
        {"week": "Week 3", "score": max(42.0, round(overall_readiness - 7.0, 1))},
        {"week": "Week 4", "score": max(48.0, round(overall_readiness - 3.2, 1))},
        {"week": "Current", "score": overall_readiness}
    ]

    return {
        "overall_score": overall_readiness,
        "level": level,
        "level_badge": level_badge,
        "summary": summary,
        "category_scores": category_scores,
        "strengths": strengths if strengths else ["Solid foundational baseline across all components"],
        "weaknesses": weaknesses if weaknesses else ["No critical category deficiencies detected"],
        "recommendations": recommendations,
        "historical_progression": historical_progression
    }
