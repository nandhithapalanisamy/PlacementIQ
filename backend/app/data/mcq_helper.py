def make_assessment(slug: str, title: str, group: str, category: str, time_limit_mins: int, passing_score: int, questions: list) -> dict:
    formatted_qs = []
    for idx, item in enumerate(questions, start=1):
        text, opts, ans, diff, exp = item
        formatted_qs.append({
            "id": f"{slug}_q{idx}",
            "question_text": text,
            "options": opts,
            "correct_option": ans,
            "difficulty": diff,
            "topic": category,
            "explanation": exp,
        })
    return {
        "slug": slug,
        "title": title,
        "group": group,
        "category": category,
        "difficulty": "adaptive",
        "time_limit_mins": time_limit_mins,
        "passing_score": passing_score,
        "questions": formatted_qs,
    }
