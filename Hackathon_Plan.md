# RUET Hackathon '25 — Plan & Breakdown

> **Theme:** University Resource & Support Hub
> **Build deadline:** 6 hours
> **Submission:** GitHub repo + 5-min video + Live demo
> **Goal:** Maximize score on **Functionality (30)** + **UI/UX (25)** + **Innovation (25)** while meeting minimum technical depth for **Code Architecture (20)**.

---

## 1. What You MUST Do (Hard Requirements)

### 1.1 Hard Rules
| Rule | Implication |
|------|-------------|
| **100% original code** | No copy-paste from GitHub, no templates with built-in logic. |
| **At least 3 features beyond CRUD** | Need real problem-solving features, not just DB write/read. |
| **Backend required** | Real database + API (Node/Express + MongoDB or Django + SQLite/Postgres). |
| **Authentication required** | Real login/signup system, ideally with role separation. |
| **Working demo at 5 PM sharp** | Offline-first design; don't depend on internet for demo. |

### 1.2 Mandatory Technical Stack (minimum)
- **Frontend:** HTML, CSS, JavaScript (React or Next.js earns bonus points)
- **Backend:** Node.js/Express **or** Django **or** Laravel
- **Database:** MongoDB **or** PostgreSQL **or** Firebase
- **Auth:** JWT / Session / OAuth (any)
- **API:** REST endpoints (GraphQL earns bonus points)

### 1.3 Mandatory Deliverables
1. GitHub repository with a clean `README.md`
2. 5-minute demo video (scripted, rehearsed)
3. Live walkthrough during the 3-min Q&A

### 1.4 Submission Form Fields to Prepare
- Team leader name, email, phone
- All members' names, emails, phones, semesters, departments
- Project title
- Project description (1 paragraph)
- Tech stack list
- GitHub repo URL
- Video URL (YouTube/Drive)
- PPT/PDF URL
- 3 screenshots (login, dashboard, key feature)

---

## 2. Scoring Breakdown (Total = 100)

| Criterion | Weight | Strategy |
|-----------|--------|----------|
| **Functionality** | 30 | Ship a fully working end-to-end flow on every core feature. |
| **UI/UX** | 25 | Polished, mobile-responsive, accessible, consistent design system. |
| **Innovation & Creativity** | 25 | AI features, novel UX, unique angle — biggest score swing. |
| **Code Architecture** | 20 | Clean MVC structure, modular, commented, error-handled. |

> **Insight:** The first 3 categories = **80 points** and are heavily AI-assistable. Architecture (20) needs human review but can be scaffolded fast.

---

## 3. The 3 Mandatory Core Features (Every Group Builds)

You MUST build **all three** — they're the baseline for "Resource Hub for University Students":

1. **Resource Library** — Notes, slides, video links, past papers — categorized by course/semester, with search/filter.
2. **Q&A / Discussion Forum** — Students post questions, peers answer, upvote accepted answers (Stack-Overflow style).
3. **Event / Announcement Board** — Notices, hackathons, club events with RSVP.

These are the **table-stakes**. Without them, you don't qualify. Build them as polished as possible — they will eat ~40% of your time.

---

## 4. AI-Driven Scope: What Will Make You WIN

The prompt says you want **AI to create most of it**. Here's how to exploit that while staying original and impressive.

### 4.1 AI to Generate the Bulk of Code (Speed Layer)
| Component | AI can auto-generate |
|-----------|---------------------|
| Project scaffolding | Folder structure, package.json, configs |
| Database schemas | Mongoose models / Django models with relationships |
| REST API endpoints | CRUD routes with validation, error handling |
| Auth boilerplate | JWT signup/login middleware |
| Frontend pages | React components with props, routing |
| Seed data | Realistic Bangladeshi university context (CSE courses, semesters, faculty) |

### 4.2 AI as a FEATURE inside the product (Innovation Layer) — this is your 25-pointer
These are the **differentiators** that push you into top tier:

| # | AI Feature | Why It's a Win |
|---|-----------|----------------|
| **A1** | **AI Study Buddy** — RAG chatbot over uploaded notes/PPTs. Students ask "explain chapter 3 of CSE 303" and get answers grounded in their own resources. | Directly solves a problem; uses embeddings + vector DB. Highly impressive in 5 min. |
| **A2** | **AI Doubt Solver** — Paste a question, get step-by-step explanation. Detects if it's already in the forum (avoid duplicates). | Reuses forum data → strong synergy. |
| **A3** | **Smart Search & Summarization** — Semantic search across resources (not just keyword). AI summary of any uploaded PDF. | Massive UX upgrade; visually demoable. |
| **A4** | **Auto-tag & Categorize** — Upload a file → AI suggests course, semester, topic tags. | Small but adds polish; easy to demo. |
| **A5** | **Plagiarism / Similarity Check** — Detect duplicate resource uploads using embeddings. | Novel for a hackathon; shows depth. |
| **A6** | **Recommendation Engine** — "Students who liked CSE 303 notes also viewed…" | Easy collaborative-filtering lite using simple cosine similarity on user actions. |

**Recommended pick for highest ROI in 6 hours:** **A1 (RAG Study Buddy) + A3 (Semantic Search + Summarization) + A6 (Recommendations)**. These three are technically deep, demoable in 90 seconds, and share the same vector-DB infrastructure.

---

## 5. The 4 Innovation Wildcards (Only If Time Allows)
The brief lists these — they're optional, **only attempt after core + AI features ship**.

| # | Feature | Effort | Demo Power |
|---|---------|--------|------------|
| W1 | **Faculty Office-Hour Booking** | Medium | High |
| W2 | **Real-time Chat / Group Study Rooms** | High | Very High |
| W3 | **Student Marketplace** (buy/sell books) | Medium | Medium |
| W4 | **Multilingual Interface** (Bangla + English toggle) | Low | Medium |

> **Skip W2** — WebSockets in 6 hours is risky. W1 and W4 are the safest bets.

---

## 6. Recommended 6-Hour Build Plan (Time-Boxed)

> Assumption: AI generates most code, team focuses on integration + polish + demo prep.

### Hour 0–0.5 — Setup & Lock-in
- Finalize scope: 3 core features + 2 AI features + 1 wildcard
- AI-generate: monorepo structure, package files, .env template, README skeleton
- Decide: **MERN stack** (Mongo + Express + React + Node) — fastest to AI-generate
- Provision: MongoDB Atlas free cluster, OpenAI API key, GitHub repo

### Hour 0.5–2 — Backend (Express + MongoDB)
- AI-generate: all Mongoose schemas (User, Resource, Question, Answer, Event)
- AI-generate: REST routes for CRUD on each model
- AI-generate: JWT auth middleware + role-based middleware (`student`, `faculty`, `admin`)
- AI-generate: file upload endpoint (multer) for notes/PDFs
- **Human checkpoint:** Test all endpoints with Postman; verify auth flow works

### Hour 2–3.5 — AI Layer
- Pick: **RAG Study Buddy** + **Semantic Search & Summarization**
- AI-generate: ingestion script (PDF → chunks → embeddings → Pinecone/chroma)
- AI-generate: `/api/ask` endpoint that retrieves context + calls LLM
- AI-generate: `/api/search` semantic search endpoint
- **Human checkpoint:** Test with 3 real questions; verify answers cite source files

### Hour 3.5–5 — Frontend (React + Tailwind)
- AI-generate: 8 key pages with consistent design system
  1. Landing
  2. Login / Signup
  3. Dashboard (with AI widget)
  4. Resource Library (with semantic search bar)
  5. Resource Detail (with AI summary button)
  6. Forum (Q&A list + detail)
  7. Events Board
  8. AI Study Buddy chat panel
- AI-generate: shared component library (Navbar, Card, Button, Modal, Loader)
- **Human checkpoint:** Mobile responsive check; accessibility pass (contrast, focus rings)

### Hour 5–5.5 — Polish & Edge Cases
- Loading states, empty states, error states for every page
- Toast notifications
- 404 / fallback routes
- Seed realistic data (RUET CSE department names, courses, etc.)

### Hour 5.5–6 — Demo Prep
- Record 5-min video (scripted walkthrough, screen-record at 1080p)
- Write README with screenshots, setup steps, architecture diagram
- Submit form + 3 screenshots

---

## 7. Demo Video Script (5 minutes, scripted)

```
0:00–0:30  Problem: RUET students juggle WhatsApp groups, Drive folders, Facebook posts for resources
0:30–1:00  Solution: One hub — Library + Forum + Events + AI Buddy
1:00–2:00  Live demo: Browse resource library, semantic search, AI summary
2:00–3:00  Live demo: Post a question on forum, get AI answer, accept human answer
3:00–3:30  Live demo: Events board + RSVP
3:30–4:30  The differentiator: AI Study Buddy — ask "explain TCP 3-way handshake"
           → bot retrieves from uploaded notes → grounded answer with citations
4:30–5:00  Tech stack summary + future scope
```

---

## 8. What to Hand to AI vs. Review Yourself

### Hand to AI (high trust, low risk)
- Boilerplate, scaffolding, configs
- CRUD routes, model definitions
- UI components, styling
- Seed data generation
- README drafts, docstrings

### Review yourself (low trust, high risk)
- Auth security (password hashing, JWT secret handling)
- Input validation on all forms (XSS, SQL/NoSQL injection)
- Authorization checks (does a student really only see their own data?)
- File upload size/type limits
- API rate limiting on the AI endpoint (cost control!)

---

## 9. Risk Register

| Risk | Mitigation |
|------|-----------|
| Internet drops during demo | Local fallback / pre-recorded video queued |
| AI API rate limit hit | Cache common answers; show fallback to keyword search |
| MongoDB Atlas slow | Run a local MongoDB during demo as backup |
| Demo crashes | Have screenshots + video ready as plan B |
| Judge asks "did you really write this?" | Be ready to walk through architecture and explain any module in detail |

---

## 10. Pre-Submission Checklist

- [ ] GitHub repo is public, has clean README, no node_modules committed
- [ ] README has: features list, tech stack, setup steps, screenshots, team names
- [ ] Video uploaded to YouTube (unlisted) or Drive
- [ ] PPT/PDF created (8–10 slides max)
- [ ] 3 high-quality screenshots (login, dashboard, AI feature)
- [ ] All team member details collected
- [ ] Form filled and submitted
- [ ] Demo rehearsed once end-to-end

---

## TL;DR — The Winning Formula

**Build:** Resource Hub (library + forum + events) **+** RAG-based AI Study Buddy **+** Semantic Search **+** (optional) Faculty Booking.

**Strategy:** Let AI generate 80% of the code; spend your 6 hours on **integration, polish, and a killer demo video**. The judges reward *working software with AI magic* — not how much you hand-coded.