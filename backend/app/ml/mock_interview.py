import re
from typing import Dict, Any, List

MOCK_QUESTION_BANK = {
    "technical": [
        {
            "id": "tech_1",
            "role": "software_engineer",
            "question": "Explain the difference between a Process and a Thread in modern operating systems. How do context switching overheads differ?",
            "category": "Operating Systems",
            "keywords": ["process", "thread", "address space", "memory", "context switch", "pcb", "tcb", "overhead", "registers", "shared"],
            "model_answer": "A process is an executing program instance with its own independent virtual address space, file handles, and resources managed via a Process Control Block (PCB). A thread is a lightweight execution unit within a process that shares the parent process's heap memory, code, and open files, managed via a Thread Control Block (TCB). Process context switching requires invalidating TLB caches, switching page tables, and saving full state, whereas thread switching within the same process only swaps CPU registers and stack pointers, making it significantly faster."
        },
        {
            "id": "tech_2",
            "role": "software_engineer",
            "question": "What is Database Indexing? How does a B+ Tree index improve query retrieval time, and what is its trade-off on write operations?",
            "category": "Database Management",
            "keywords": ["index", "b+ tree", "leaf", "binary search", "disk", "log n", "insert", "update", "trade-off", "storage", "scan"],
            "model_answer": "Database indexing creates a secondary lookup structure to avoid full-table scans. A B+ Tree organizes keys in balanced nodes where data pointers reside in sorted, doubly-linked leaf nodes. This ensures O(log N) search and fast range queries while minimizing disk I/O. The trade-off is that INSERT, UPDATE, and DELETE queries must rebalance tree nodes and update index pages, adding write latency and storage overhead."
        },
        {
            "id": "tech_3",
            "role": "full_stack_developer",
            "question": "Walk me through what happens under the hood when a user enters a URL in a browser, from DNS resolution to TCP/TLS and HTTP response rendering.",
            "category": "Computer Networks",
            "keywords": ["dns", "ip", "tcp", "handshake", "tls", "ssl", "http", "get", "server", "render", "dom"],
            "model_answer": "First, the browser checks its cache and performs a DNS lookup to resolve the domain name to an IP address. Next, it establishes a TCP connection via a three-way handshake (SYN, SYN-ACK, ACK), followed by a TLS handshake for HTTPS encryption. Once connected, the browser sends an HTTP GET request, receives the HTML/CSS/JS payload, constructs the DOM and CSSOM trees, and renders the page."
        },
        {
            "id": "tech_4",
            "role": "software_engineer",
            "question": "Explain ACID properties in relational databases and why isolation levels matter in concurrent transactions.",
            "category": "DBMS",
            "keywords": ["atomicity", "consistency", "isolation", "durability", "transaction", "concurrency", "rollback", "dirty read", "lock"],
            "model_answer": "ACID stands for Atomicity (all-or-nothing execution), Consistency (valid state transitions preserving constraints), Isolation (concurrent transactions do not interfere destructively), and Durability (committed changes survive crashes via write-ahead logs). Isolation levels like Read Committed, Repeatable Read, and Serializable trade off throughput against anomalies such as dirty reads, non-repeatable reads, and phantom reads."
        }
    ],
    "hr": [
        {
            "id": "hr_1",
            "role": "general",
            "question": "Tell me about yourself, your engineering background, and what motivates you to pursue a software career.",
            "category": "HR Introduction",
            "keywords": ["engineering", "projects", "skills", "passion", "problem solving", "internship", "team", "learn", "software"],
            "model_answer": "I am a final-year computer science engineering student with strong foundations in data structures, backend APIs, and full-stack development. During my internship and capstone projects, I built scalable web applications using Python, React, and MongoDB. I enjoy breaking down ambiguous problems into reliable software systems and continuously learning new technologies."
        },
        {
            "id": "hr_2",
            "role": "general",
            "question": "Where do you see yourself in the next 3 to 5 years, and how does joining our engineering organization align with your career roadmap?",
            "category": "Career Vision",
            "keywords": ["grow", "learn", "mentor", "architecture", "impact", "skills", "engineering", "value", "team"],
            "model_answer": "Over the next 3 to 5 years, my goal is to grow from an associate engineer delivering clean, well-tested modules into a senior engineer designing scalable systems, mentoring peers, and owning end-to-end architecture. Your organization's engineering culture and product scale align directly with that growth path."
        },
        {
            "id": "hr_3",
            "role": "general",
            "question": "What are your greatest strengths and one area of professional development you are actively working to improve?",
            "category": "Self-Awareness",
            "keywords": ["strength", "improve", "learning", "analytical", "communication", "time management", "feedback", "action"],
            "model_answer": "My key strength is structured analytical debugging and persistence when resolving complex system issues. One area I have actively worked on is public technical presentation; I started leading sprint demos and writing concise design docs, which noticeably improved my communication confidence."
        },
        {
            "id": "hr_4",
            "role": "general",
            "question": "Why should we hire you over other qualified graduating engineers?",
            "category": "Value Proposition",
            "keywords": ["ownership", "execution", "projects", "fundamentals", "adaptable", "teamwork", "results", "deliver"],
            "model_answer": "Beyond strong CS fundamentals and coding proficiency, I bring proven execution: I have shipped production-style full-stack projects, collaborated in Agile internships, and adapt quickly to unfamiliar stacks while taking full ownership of quality and deadlines."
        }
    ],
    "programming": [
        {
            "id": "prog_1",
            "role": "software_engineer",
            "question": "Given an array of integers, how would you find two numbers that sum up to a specific target? Compare the brute-force approach with the optimal solution.",
            "category": "Programming & DSA",
            "keywords": ["hash map", "dictionary", "two sum", "o(n)", "complement", "time complexity", "space complexity", "brute force", "loop"],
            "model_answer": "Brute force checks every pair with two nested loops in O(n^2) time and O(1) space. The optimal approach uses a hash map in a single O(n) pass: for each element num at index i, compute complement = target - num. If complement is already in the map, return [map[complement], i]; otherwise store map[num] = i. This runs in O(n) time and O(n) space."
        },
        {
            "id": "prog_2",
            "role": "software_engineer",
            "question": "How do you detect a cycle in a singly linked list in O(1) auxiliary space? Explain why the algorithm is guaranteed to terminate.",
            "category": "Linked Lists & Pointers",
            "keywords": ["floyd", "slow", "fast", "two pointers", "cycle", "o(1)", "space", "meet", "null"],
            "model_answer": "Use Floyd's Tortoise and Hare two-pointer algorithm. Advance a slow pointer by 1 step and a fast pointer by 2 steps. If there is no cycle, fast reaches null. If a cycle exists, inside the loop the relative speed difference between fast and slow is 1 node per iteration, so fast is guaranteed to catch up and meet slow in O(n) time using O(1) space."
        },
        {
            "id": "prog_3",
            "role": "software_engineer",
            "question": "Explain the difference between stack memory and heap memory in languages like C++, Java, or Python, and how memory leaks happen.",
            "category": "Memory & Languages",
            "keywords": ["stack", "heap", "allocation", "pointer", "garbage collection", "memory leak", "scope", "function", "dynamic"],
            "model_answer": "Stack memory stores local variables and function call frames in LIFO order and is automatically reclaimed when functions return. Heap memory stores dynamically allocated objects with flexible lifetimes managed manually (free/delete in C/C++) or via garbage collection (Java/Python). Memory leaks occur when heap references remain unintentionally reachable or are never freed."
        },
        {
            "id": "prog_4",
            "role": "software_engineer",
            "question": "Compare QuickSort and MergeSort in terms of average/worst-case time complexity, space usage, stability, and practical use cases.",
            "category": "Sorting & Algorithms",
            "keywords": ["quicksort", "mergesort", "n log n", "pivot", "stable", "in-place", "space", "worst case", "divide"],
            "model_answer": "MergeSort always guarantees O(n log n) time and is stable, making it ideal for linked lists and external sorting, though it uses O(n) auxiliary space for arrays. QuickSort has O(n log n) average time, O(n^2) worst case with poor pivot choice, is not stable, but runs in-place with O(log n) stack space and excellent CPU cache locality."
        }
    ],
    "behavioral": [
        {
            "id": "beh_1",
            "role": "general",
            "question": "Describe a challenging technical or team conflict you faced during a project. Using the STAR method, explain how you handled it and what you achieved.",
            "category": "Conflict Resolution",
            "keywords": ["situation", "task", "action", "result", "team", "disagreement", "compromise", "listen", "resolved"],
            "model_answer": "In a hackathon (Situation), two teammates disagreed over REST vs GraphQL under a tight 24-hour deadline (Task). I facilitated a 10-minute pros-and-cons evaluation focusing on API endpoints needed and team familiarity, proposing REST with typed OpenAPI schemas (Action). Everyone aligned quickly and we shipped all features 2 hours ahead of submission (Result)."
        },
        {
            "id": "beh_2",
            "role": "general",
            "question": "Tell me about a time you failed or missed an expectation on a project. What root cause did you identify, and how did you recover?",
            "category": "Ownership & Resilience",
            "keywords": ["situation", "mistake", "failed", "root cause", "action", "learned", "testing", "result", "improved"],
            "model_answer": "During an academic sprint (Situation), my API deployment broke staging because I skipped integration testing for edge-case null payloads (Task). I immediately rolled back, added Pydantic validation and automated unit tests (Action), and instituted a mandatory pre-merge checklist that eliminated similar regressions for the rest of the semester (Result)."
        },
        {
            "id": "beh_3",
            "role": "general",
            "question": "Share an example where you had to learn a completely unfamiliar technology or framework under tight time pressure.",
            "category": "Adaptability",
            "keywords": ["learn", "documentation", "prototype", "deadline", "adapt", "built", "action", "result", "delivered"],
            "model_answer": "For our final project (Situation), we needed asynchronous job processing with Redis which none of us had used (Task). I spent an evening studying the core docs, built a minimal proof-of-concept worker queue, and shared a setup guide with teammates (Action). We integrated it cleanly in 3 days and cut API response times by 65% (Result)."
        },
        {
            "id": "beh_4",
            "role": "general",
            "question": "Tell me about a time you stepped up to lead or mentor someone on your team without having formal authority.",
            "category": "Leadership",
            "keywords": ["lead", "mentor", "help", "support", "code review", "team", "unblock", "result", "ownership"],
            "model_answer": "A teammate struggled with Git branching and database migrations mid-semester (Situation). Rather than doing the work for them (Task), I paired with them for 45 minutes, walked through branch workflows, and set up clean seed scripts (Action). They became fully independent on backend tasks and delivered their module smoothly (Result)."
        }
    ]
}

# Alias legacy categories to support existing clients cleanly
MOCK_QUESTION_BANK["coding"] = MOCK_QUESTION_BANK["programming"]
MOCK_QUESTION_BANK["company"] = MOCK_QUESTION_BANK["technical"]


def evaluate_mock_answer(question_id: str, answer_text: str, category: str = "technical") -> Dict[str, Any]:
    """
    Evaluates spoken/written interview answer against multi-criteria rubrics:
    1. Depth & articulation length (25 pts)
    2. Domain keyword relevance & clarity (45 pts)
    3. Structural communication (STAR / Trade-offs / Complexity) (30 pts)
    """
    answer_text = answer_text.strip()
    words = answer_text.split()
    word_count = len(words)
    answer_lower = answer_text.lower()

    question_obj = None
    for cat_list in MOCK_QUESTION_BANK.values():
        for q in cat_list:
            if q["id"] == question_id:
                question_obj = q
                break
        if question_obj:
            break

    keywords = question_obj["keywords"] if question_obj else ["concept", "logic", "example", "solution"]
    model_answer = question_obj["model_answer"] if question_obj else "Clear conceptual reasoning with supporting examples."

    # 1. Depth score (Max 25)
    if word_count < 10:
        depth_score = 5.0
    elif word_count < 25:
        depth_score = 12.0
    elif word_count < 50:
        depth_score = 18.0
    elif word_count <= 260:
        depth_score = 25.0
    else:
        depth_score = 22.0

    # 2. Keyword relevance (Max 45)
    matched_kws = [kw for kw in keywords if re.search(r'\b' + re.escape(kw) + r'\b', answer_lower) or kw in answer_lower]
    match_ratio = len(matched_kws) / len(keywords) if keywords else 0.5
    kw_score = min(45.0, round(match_ratio * 58.0, 1))  # scaled so hitting ~75% of keywords achieves near full credit

    # 3. Structure score (Max 30)
    structure_score = 16.0
    structure_markers = [
        "firstly", "secondly", "for example", "furthermore", "time complexity",
        "o(", "trade-off", "result", "situation", "action", "because", "therefore", "whereas"
    ]
    marker_hits = sum(1 for m in structure_markers if m in answer_lower)
    structure_score = min(30.0, structure_score + marker_hits * 4.5)

    total_score = round(depth_score + kw_score + structure_score, 1)
    total_score = max(18.0, min(98.0, total_score))

    strengths = []
    feedback = []

    if len(matched_kws) >= 3:
        strengths.append(f"Strong domain vocabulary: covered {', '.join(matched_kws[:4])}.")
    else:
        missing = [k for k in keywords if k not in matched_kws][:3]
        feedback.append(f"Incorporate key concepts such as: {', '.join(missing)}.")

    if word_count >= 45:
        strengths.append("Good vocal/written elaboration with solid explanatory depth.")
    else:
        feedback.append("Expand your response with concrete examples, metrics, or trade-offs (aim for 45+ words).")

    if category in ("coding", "programming", "technical"):
        if "o(" in answer_lower or "complexity" in answer_lower or "trade-off" in answer_lower or "overhead" in answer_lower:
            strengths.append("Explicitly addressed performance, complexity, or architectural trade-offs.")
        else:
            feedback.append("Mention Big-O complexity, latency, or system trade-offs to elevate technical depth.")
    else:
        if any(w in answer_lower for w in ["situation", "result", "learned", "outcome", "team"]):
            strengths.append("Effective behavioral framing with clear actions and outcomes.")
        else:
            feedback.append("Structure your answer using STAR (Situation, Task, Action, quantifiable Result).")

    follow_up = "How would your approach adapt if system load increased 10x or concurrency constraints tightened?"
    if category in ("hr", "behavioral"):
        follow_up = "Looking back, what specific lesson from that experience shaped how you collaborate today?"

    return {
        "score": total_score,
        "clarity_score": round(min(100.0, (structure_score / 30.0) * 100), 1),
        "technical_depth_score": round(min(100.0, ((depth_score + kw_score) / 70.0) * 100), 1),
        "word_count": word_count,
        "matched_keywords": matched_kws,
        "strengths": strengths or ["Directly addressed the prompt."],
        "feedback": feedback or ["Clear, structured, interview-ready response."],
        "model_answer": model_answer,
        "follow_up_question": follow_up
    }
