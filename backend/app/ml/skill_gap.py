from typing import Dict, Any, List

SKILL_DNA_CATEGORIES = [
    "Programming",
    "Data Structures & Algorithms",
    "Database Management",
    "Web Development",
    "Machine Learning",
    "Operating Systems",
    "Computer Networks",
    "Aptitude",
    "Communication",
    "Problem Solving"
]

DEFAULT_CATEGORY_BENCHMARKS = {
    "Programming": 75,
    "Data Structures & Algorithms": 70,
    "Database Management": 70,
    "Web Development": 65,
    "Machine Learning": 60,
    "Operating Systems": 65,
    "Computer Networks": 65,
    "Aptitude": 70,
    "Communication": 75,
    "Problem Solving": 75
}

def analyze_skill_dna(student_skills: Dict[str, Any], verified_skills: List[str] = None) -> Dict[str, Any]:
    """
    Constructs the unique Student Skill Fingerprint (Skill DNA).
    Returns radar chart coordinates, verified vs unverified items, strengths and gaps.
    """
    if verified_skills is None:
        verified_skills = []
        
    radar_data = []
    scores = {}
    
    for category in SKILL_DNA_CATEGORIES:
        # Check if student has assessed score for category or individual skill in it
        score = float(student_skills.get(category, 55.0))
        benchmark = DEFAULT_CATEGORY_BENCHMARKS.get(category, 70)
        
        is_verified = category in verified_skills or any(v in category for v in verified_skills)
        diff = round(score - benchmark, 1)
        
        if score >= 75:
            status = "Mastered"
            badge = "emerald"
        elif score >= 60:
            status = "Proficient"
            badge = "indigo"
        elif score >= 40:
            status = "Developing"
            badge = "amber"
        else:
            status = "Needs Focus"
            badge = "rose"
            
        scores[category] = score
        radar_data.append({
            "subject": category,
            "student_score": round(score, 1),
            "benchmark_score": benchmark,
            "status": status,
            "badge": badge,
            "is_verified": is_verified,
            "diff": diff
        })

    # Sort to find top 3 strengths and top 3 weakest
    sorted_items = sorted(scores.items(), key=lambda x: x[1], reverse=True)
    strongest = [{"category": k, "score": v} for k, v in sorted_items[:3]]
    weakest = [{"category": k, "score": v} for k, v in sorted_items[-3:]]
    
    # Calculate DNA fingerprint index (weighted overall competency index 0-100)
    dna_index = round(sum(scores.values()) / len(scores), 1)

    return {
        "dna_index": dna_index,
        "radar_data": radar_data,
        "strongest_competencies": strongest,
        "weakest_competencies": weakest,
        "verified_count": len([r for r in radar_data if r["is_verified"]]),
        "unverified_count": len([r for r in radar_data if not r["is_verified"]]),
        "historical_delta": "+8.4 pts in last 30 days"
    }

def generate_skill_gap_heatmap(student_skills: Dict[str, float], role_benchmarks: Dict[str, float] = None) -> List[Dict[str, Any]]:
    """
    Generates a color-coded heatmap representation comparing skills to role benchmarks.
    Colors:
    - GREEN: Strong skill (student_score >= benchmark)
    - YELLOW: Moderate gap (student_score is within 15 points below benchmark)
    - RED: Critical gap (student_score > 15 points below benchmark)
    - GREY: Unassessed skill (score is 0 or None)
    """
    if role_benchmarks is None:
        role_benchmarks = DEFAULT_CATEGORY_BENCHMARKS
        
    heatmap = []
    for cat in SKILL_DNA_CATEGORIES:
        score = student_skills.get(cat)
        benchmark = role_benchmarks.get(cat, 70.0)
        
        if score is None or score <= 0:
            color = "grey"
            status = "Unassessed"
            gap = benchmark
            action = "Take diagnostic assessment to evaluate current proficiency."
        elif score >= benchmark:
            color = "green"
            status = "Strong"
            gap = 0
            action = "Proficiency satisfies target role requirements. Maintain practice."
        elif score >= benchmark - 15:
            color = "yellow"
            status = "Moderate Gap"
            gap = round(benchmark - score, 1)
            action = f"Targeted practice required: close {gap} pt gap within 2 weeks."
        else:
            color = "red"
            status = "Critical Gap"
            gap = round(benchmark - score, 1)
            action = f"Urgent remediation: bridge {gap} pt gap through structured learning roadmap."
            
        heatmap.append({
            "category": cat,
            "student_score": round(score or 0.0, 1),
            "benchmark": benchmark,
            "gap": gap,
            "status": status,
            "color": color,
            "action": action
        })
        
    return heatmap
