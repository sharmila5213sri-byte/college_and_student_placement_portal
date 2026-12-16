# Mini Project Report — Outline
(Maps to Phase VIII deliverable and the Review II rubric: Documentation 10%)

1. **Title page** — project title, your name/roll no, guide name, department, college.
2. **Abstract** (half page) — the problem, the approach, the result, in ~150 words.
3. **Chapter 1 — Introduction**
   3.1 Problem identification (use `docs/problem-statement.md`)
   3.2 Objectives & scope
4. **Chapter 2 — Requirement Analysis**
   2.1 Functional requirements (list, from the brief)
   2.2 Non-functional requirements (privacy, responsiveness, bulk ops)
   2.3 Hardware/software requirements
5. **Chapter 3 — System Design**
   3.1 ER diagram (+ table descriptions) — `docs/design/er-diagram.mmd`
   3.2 Use case diagram — `docs/design/use-case-diagram.mmd`
   3.3 Sequence diagram (apply → eligibility check → shortlist → notify) — `docs/design/sequence-diagram.mmd`
   3.4 Architecture diagram (React frontend ↔ REST API ↔ MongoDB)
6. **Chapter 4 — UI Design**
   4.1 Wireframes / navigation flow
   4.2 Screenshots of final screens (student dashboard, admin console, analytics)
7. **Chapter 5 — Implementation**
   5.1 Technology justification (why this stack, from README)
   5.2 Module-wise description (auth, eligibility engine, drives, shortlisting,
       interviews, notifications, analytics) — one paragraph each, referencing the
       requirement-to-code table in README.md
   5.3 Key code snippets (eligibility engine, JWT middleware)
8. **Chapter 6 — Testing**
   8.1 Test cases table (eligible vs ineligible apply, duplicate application,
       unauthorized access to admin routes, shortlist → notification created)
   8.2 Bugs found & fixed (keep a running log while you build)
9. **Chapter 7 — Results & Screenshots**
   Sample analytics dashboard output, a completed application pipeline.
10. **Chapter 8 — Conclusion & Future Scope**
    What's out of scope today (see problem statement) as future work.
11. **References** — official docs used (React, Express, MongoDB, MDN).

---

# Review Presentation Outlines

## Review I (5–7 slides, after Phase IV)
1. Problem statement & motivation
2. Objectives + functional/non-functional requirements
3. ER diagram
4. Use case diagram
5. Sequence diagram (one key flow)
6. Wireframes / screen flow
7. Plan for Phase V–VIII

## Review II (Final demonstration)
1. Recap of problem & objectives (1 slide)
2. Architecture overview (1 slide)
3. Live demo flow: student applies → admin shortlists → student notified → interview
   scheduled → analytics updates (this is your demo script — rehearse it end to end)
4. Key implementation highlights (eligibility engine, role-based access)
5. Testing summary
6. Results / analytics screenshot
7. Conclusion & future scope
8. Q&A / viva readiness — know *why* each design choice was made, not just *what* it is
