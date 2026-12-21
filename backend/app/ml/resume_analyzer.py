import re
import io
from typing import Dict, Any, List
from pypdf import PdfReader

# Engineering skill dictionary for resume scanning
ENGINEERING_SKILL_LEXICON = {
    "Programming": ["python", "java", "c++", "c#", "c", "javascript", "typescript", "golang", "rust", "php", "ruby", "kotlin", "swift"],
    "Web Development": ["react", "vue", "angular", "next.js", "node.js", "express", "django", "fastapi", "flask", "spring boot", "html", "css", "tailwind", "rest api", "graphql"],
    "Database": ["mongodb", "sql", "mysql", "postgresql", "oracle", "redis", "cassandra", "dynamodb", "sqlite", "prisma"],
    "Cloud & DevOps": ["aws", "azure", "gcp", "docker", "kubernetes", "git", "github", "ci/cd", "linux", "jenkins", "terraform"],
    "Data & AI": ["machine learning", "deep learning", "pandas", "numpy", "scikit-learn", "tensorflow", "pytorch", "nlp", "computer vision", "opencv", "power bi", "tableau"],
    "Core CS": ["data structures", "algorithms", "dsa", "operating systems", "dbms", "computer networks", "oops", "system design"]
}

TARGET_ROLE_KEYWORDS = {
    "software_engineer": ["algorithms", "data structures", "system design", "git", "unit testing", "oop", "problem solving", "api"],
    "full_stack_developer": ["react", "node.js", "rest api", "mongodb", "sql", "tailwind", "responsive design", "state management", "git"],
    "java_developer": ["java", "spring boot", "microservices", "hibernate", "sql", "maven", "restful", "junit"],
    "python_developer": ["python", "fastapi", "django", "sql", "docker", "unit test", "rest api", "pandas"],
    "ml_engineer": ["machine learning", "scikit-learn", "tensorflow", "pytorch", "pandas", "numpy", "data preprocessing", "model evaluation"],
    "data_analyst": ["sql", "python", "power bi", "tableau", "excel", "data visualization", "statistics", "eda"]
}

def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """Extracts plain text from PDF file binary."""
    try:
        reader = PdfReader(io.BytesIO(pdf_bytes))
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
        return text
    except Exception as e:
        return f"Error extracting PDF: {str(e)}"

def analyze_resume_text(text: str, target_role: str = "software_engineer") -> Dict[str, Any]:
    """
    Analyzes resume text for structure, skills, contact info, completeness, and role compatibility.
    """
    text_lower = text.lower()
    
    # 1. Contact Info Extraction
    email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text)
    email = email_match.group(0) if email_match else None
    
    phone_match = re.search(r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)
    phone = phone_match.group(0) if phone_match else None
    
    github_found = bool(re.search(r'github\.com\/[a-zA-Z0-9_-]+', text_lower))
    linkedin_found = bool(re.search(r'linkedin\.com\/in\/[a-zA-Z0-9_-]+', text_lower))
    
    # 2. Section Detection
    has_education = bool(re.search(r'(education|academic|b\.tech|b\.e|bachelor|university|college|cgpa)', text_lower))
    has_experience = bool(re.search(r'(experience|internship|work experience|employment)', text_lower))
    has_projects = bool(re.search(r'(projects|academic projects|personal projects)', text_lower))
    has_skills_section = bool(re.search(r'(technical skills|skills|technologies|proficiencies)', text_lower))
    has_certifications = bool(re.search(r'(certifications|certificates|licenses|achievements)', text_lower))
    
    # 3. Skill Extraction
    extracted_skills = {}
    total_found_skills = 0
    for domain, skill_list in ENGINEERING_SKILL_LEXICON.items():
        found = []
        for s in skill_list:
            # Match whole word or exact pattern
            pattern = r'\b' + re.escape(s) + r'\b'
            if re.search(pattern, text_lower):
                found.append(s.title())
        if found:
            extracted_skills[domain] = found
            total_found_skills += len(found)
            
    # 4. Target Role Matching & Missing Keywords
    target_keywords = TARGET_ROLE_KEYWORDS.get(target_role, TARGET_ROLE_KEYWORDS["software_engineer"])
    matched_role_keywords = []
    missing_role_keywords = []
    
    for kw in target_keywords:
        pattern = r'\b' + re.escape(kw) + r'\b'
        if re.search(pattern, text_lower):
            matched_role_keywords.append(kw)
        else:
            missing_role_keywords.append(kw)
            
    role_match_score = round((len(matched_role_keywords) / len(target_keywords)) * 100, 1) if target_keywords else 70.0
    
    # 5. Completeness Score Calculation (out of 100)
    completeness = 0
    if email: completeness += 10
    if phone: completeness += 5
    if github_found: completeness += 10
    if linkedin_found: completeness += 5
    if has_education: completeness += 15
    if has_skills_section: completeness += 15
    if has_projects: completeness += 20
    if has_experience: completeness += 15
    if has_certifications: completeness += 5
    
    # 6. Strengths and Weaknesses
    strengths = []
    weaknesses = []
    recommendations = []
    
    if total_found_skills >= 8:
        strengths.append(f"Strong technical breadth with {total_found_skills} identified engineering competencies.")
    else:
        weaknesses.append("Skill density is modest; explicitly enumerate frameworks and developer tools.")
        
    if has_projects:
        strengths.append("Contains dedicated projects section highlighting practical software construction.")
    else:
        weaknesses.append("Missing explicit projects section showcasing end-to-end coding ability.")
        recommendations.append("Add 2 to 3 detailed technical projects with quantifiable impact metrics (e.g. 'reduced latency by 40%').")
        
    if github_found:
        strengths.append("GitHub profile link detected for code verification.")
    else:
        recommendations.append("Include clickable GitHub profile URL with active repository commits.")
        
    if not has_experience:
        recommendations.append("Add an internship or open-source contributor section to demonstrate real-world collaboration.")
        
    if missing_role_keywords:
        recommendations.append(f"Incorporate missing target role keywords: {', '.join(missing_role_keywords[:4])}.")

    overall_resume_score = round((completeness * 0.6) + (role_match_score * 0.4), 1)

    return {
        "resume_score": overall_resume_score,
        "completeness_score": completeness,
        "role_compatibility_score": role_match_score,
        "target_role": target_role.replace("_", " ").title(),
        "contact_info": {
            "email": email or "Not detected",
            "phone": phone or "Not detected",
            "github_found": github_found,
            "linkedin_found": linkedin_found
        },
        "sections_detected": {
            "education": has_education,
            "skills": has_skills_section,
            "projects": has_projects,
            "experience": has_experience,
            "certifications": has_certifications
        },
        "extracted_skills": extracted_skills,
        "total_skills_count": total_found_skills,
        "matched_keywords": matched_role_keywords,
        "missing_keywords": missing_role_keywords,
        "strengths": strengths or ["Basic resume structure is present."],
        "weaknesses": weaknesses or ["No structural omissions detected."],
        "recommendations": recommendations or ["Resume is well-optimized for target role."]
    }
