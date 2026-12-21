from typing import Dict, Any, List

def generate_personalized_roadmap(
    target_role: str = "software_engineer",
    current_level: str = "intermediate",
    daily_hours: int = 2,
    duration_days: int = 60
) -> Dict[str, Any]:
    """
    Generates a structured, phased day-by-day and week-by-week placement preparation plan.
    """
    total_weeks = max(4, duration_days // 7)
    
    # Milestone template schedule
    milestones = []
    milestone_themes = [
        {"title": "Foundational DSA & Language Mastery", "desc": "Arrays, Strings, Pointers, Memory Model, Object-Oriented Design."},
        {"title": "Core Linear & Non-Linear Data Structures", "desc": "Linked Lists, Stacks, Queues, Trees, BSTs, and Trie implementations."},
        {"title": "Core Computer Science Fundamentals", "desc": "Operating Systems (Concurrency, Paging), DBMS (SQL, Normalization, Indexing), and Networks."},
        {"title": "Advanced Problem Solving & System Architecture", "desc": "Graph Traversals, Dynamic Programming, Greedy Algorithms, and RESTful API engineering."},
        {"title": "Full-Stack Project Refinement & Deployment", "desc": "Containerization, Cloud hosting, API documentation, and README optimization."},
        {"title": "Corporate Aptitude & Speed Training", "desc": "Quantitative shortcuts, Logical Syllogisms, Reading Comprehension drills."},
        {"title": "Comprehensive Mock Interview Sprints", "desc": "Live coding under time constraints, Behavioral STAR scenarios, and System Design rounds."},
        {"title": "Final Placement Readiness Polish", "desc": "Company-specific previous papers review, cheat sheets revision, and resume tailoring."}
    ]
    
    for i in range(total_weeks):
        theme_idx = i % len(milestone_themes)
        theme = milestone_themes[theme_idx]
        milestones.append({
            "week_number": i + 1,
            "title": f"Week {i + 1}: {theme['title']}",
            "objective": theme["desc"],
            "target_hours": daily_hours * 7,
            "status": "In Progress" if i == 0 else "Upcoming"
        })

    # Sample tasks for immediate actionable practice
    tasks = [
        {
            "id": "task_1",
            "day": 1,
            "title": "Solve 3 Two-Pointer Problems on Arrays",
            "category": "DSA",
            "estimated_minutes": 60,
            "is_completed": True,
            "priority": "High",
            "description": "Practice 'Two Sum II', '3Sum', and 'Container With Most Water' focusing on edge cases."
        },
        {
            "id": "task_2",
            "day": 1,
            "title": "Review OS Concurrency & Deadlock Conditions",
            "category": "Core CS",
            "estimated_minutes": 45,
            "is_completed": True,
            "priority": "Medium",
            "description": "Memorize the 4 Coffman conditions for deadlocks and Bankers Algorithm."
        },
        {
            "id": "task_3",
            "day": 2,
            "title": "Implement LinkedList Cycle Detection (Floyd's Tortoise and Hare)",
            "category": "DSA",
            "estimated_minutes": 45,
            "is_completed": False,
            "priority": "High",
            "description": "Write fast and slow pointer algorithm with O(1) space complexity."
        },
        {
            "id": "task_4",
            "day": 2,
            "title": "Quantitative Aptitude: Time and Work Shortcuts",
            "category": "Aptitude",
            "estimated_minutes": 40,
            "is_completed": False,
            "priority": "Medium",
            "description": "Solve 15 LCM-based questions on pipes, cisterns, and collaborative work rates."
        },
        {
            "id": "task_5",
            "day": 3,
            "title": "Database Indexing & B+ Trees Deep Dive",
            "category": "Core CS",
            "estimated_minutes": 50,
            "is_completed": False,
            "priority": "High",
            "description": "Understand clustered vs non-clustered indexing and execute EXPLAIN query plans."
        },
        {
            "id": "task_6",
            "day": 3,
            "title": "Draft STAR Behavioral Interview Answers",
            "category": "Mock Interview",
            "estimated_minutes": 40,
            "is_completed": False,
            "priority": "Low",
            "description": "Structure 3 real-world stories highlighting leadership, conflict resolution, and debugging."
        },
        {
            "id": "task_7",
            "day": 4,
            "title": "Trees: Lowest Common Ancestor & Level Order Traversal",
            "category": "DSA",
            "estimated_minutes": 60,
            "is_completed": False,
            "priority": "High",
            "description": "Implement BFS queue traversal and recursive DFS solutions."
        },
        {
            "id": "task_8",
            "day": 5,
            "title": "Build and Document REST API Capstone Endpoint",
            "category": "Project",
            "estimated_minutes": 90,
            "is_completed": False,
            "priority": "Medium",
            "description": "Implement JWT protected CRUD routes with error handling and Swagger documentation."
        }
    ]

    completed_count = len([t for t in tasks if t["is_completed"]])
    total_tasks = len(tasks)
    progress_pct = round((completed_count / total_tasks) * 100, 1) if total_tasks > 0 else 0.0

    return {
        "target_role": target_role.replace("_", " ").title(),
        "current_level": current_level.title(),
        "daily_hours": daily_hours,
        "duration_days": duration_days,
        "total_weeks": total_weeks,
        "completion_percentage": progress_pct,
        "completed_tasks": completed_count,
        "total_tasks": total_tasks,
        "milestones": milestones,
        "tasks": tasks
    }
