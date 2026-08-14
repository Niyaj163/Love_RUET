# Submission Content — Copy-Paste Ready

Use these to fill the submission form quickly.

---

## Project Title
```
RUET Resource Hub
```

---

## Project Description (1 paragraph)
```
RUET Resource Hub is a centralized academic platform built for RUET students 
that combines three core features — a Resource Library for notes and past papers, 
a Q&A Forum for peer-to-peer learning, and an Events Board for campus activities — 
with two AI-powered features: a RAG-based AI Study Buddy that answers questions 
using uploaded course materials, and AI semantic search that finds resources by 
meaning rather than keywords. Built with React + Vite + Tailwind on the frontend 
and Supabase (Postgres + Auth + Storage + pgvector) on the backend, with Google 
Gemini powering the AI layer. All features are mobile-responsive and the platform 
is designed to be deployed and demo-ready within hours.
```

---

## Tech Stack
```
Frontend: React 18, Vite, Tailwind CSS, React Router, React Hot Toast
Backend: Supabase (PostgreSQL, Auth, Storage, Realtime, Row Level Security)
AI/ML: Google Gemini (gemini-1.5-flash for chat, embedding-001 for vectors)
Vector Search: pgvector (Postgres extension) with ivfflat indexing
State Management: React Context + Custom Hooks
Markdown: react-markdown
Icons: react-icons
```

---

## Key Features (for the "Features" field if there is one)
```
✓ Resource Library — upload, browse, search notes/slides/past papers
✓ Q&A Forum — ask questions, post answers, upvote, accept
✓ Events Board — view events, RSVP, real-time updates
✓ AI Study Buddy (RAG) — chat grounded in uploaded course materials
✓ AI Semantic Search — find resources by meaning, not just keywords
✓ AI Summarization — auto-summarize any uploaded PDF/description
✓ Authentication — email/password with role-based access
✓ Mobile-responsive design
```

---

## GitHub Repository Description (for GitHub repo "About" section)
```
Centralized academic platform for RUET students — Resource Library, Q&A Forum, 
Events Board, and AI Study Buddy (RAG + Gemini). Built for RUET Hackathon '25.
```

---

## Tags (for GitHub repo topics)
```
react, vite, tailwindcss, supabase, postgresql, pgvector, gemini-ai, 
rag, hackathon, ruet
```

---

## Demo Video Script (5 min)

```
[0:00-0:30] PROBLEM
"For RUET students, academic resources are scattered across WhatsApp groups, 
Google Drive, and Facebook posts. There's no single place to find notes, 
ask questions, or stay updated with events."

[0:30-1:00] SOLUTION  
"RUET Resource Hub solves this with one unified platform — Resource Library, 
Q&A Forum, Events Board — plus an AI Study Buddy that uses your own course 
materials to answer questions."

[1:00-2:30] LIVE DEMO: Resources
* Open Resources page
* Show keyword + AI semantic search
* Click on a resource → show detail page → click "AI Summarize"

[2:30-3:30] LIVE DEMO: Forum  
* Open Forum → show question list
* Click into a question → click "Generate AI Answer" → show RAG answer with citations

[3:30-4:00] LIVE DEMO: Events
* Open Events → show upcoming events + RSVP

[4:00-4:30] LIVE DEMO: AI Study Buddy
* Open Study Buddy → ask "explain TCP handshake" → show RAG mode answer

[4:30-5:00] TECH STACK + CLOSE
"Built with React, Supabase, and Google Gemini. Open source on GitHub. 
Thank you!"
```

---

## Quick Pitch (if asked verbally by judges)
```
"RUET Resource Hub is a one-stop academic platform for RUET students. 
It has three core features — a resource library, a Q&A forum, and an events 
board — plus our differentiator: an AI Study Buddy that uses Retrieval-Augmented 
Generation to answer questions grounded in the actual course materials students 
have uploaded. So instead of generic AI answers, students get answers with 
citations from their own department's notes. We use Supabase for the backend 
with pgvector for semantic search, and Google Gemini for the AI layer. 
Everything is mobile-responsive and built end-to-end in this hackathon."
```

---

## If judges ask "Did you really build this?" / "Show me the architecture"

Be ready to walk through:
- `src/lib/supabase.js` — how we connect to backend
- `src/lib/openai.js` — how we call Gemini (note: it's misnamed, we use Gemini not OpenAI)
- `src/services/resourceService.js` — how RAG works (semantic search → context → LLM)
- `supabase/schema.sql` — show the tables, RLS policies, and pgvector index
- `src/pages/StudyBuddy.jsx` — show the chat UI + RAG mode

---

## If something breaks during demo

Fallback plan (BE PREPARED):
- Have screenshots of each page open in browser tabs
- Have the GitHub repo open in another tab
- Pre-record a backup video (screen-record your working flow with OBS or Windows 
  Game Bar — Win+Alt+R)
- Explain what WOULD happen even if it doesn't: "And here the AI would normally 
  search the resources table using cosine similarity..."

---

## Final checklist (1 minute before submission)

- [ ] GitHub repo is public
- [ ] Repo has README.md (it does — I generated it)
- [ ] Video uploaded to YouTube/Loom and URL is working
- [ ] All team member names + emails collected from teammates
- [ ] Project description filled in form
- [ ] Tech stack filled
- [ ] At least one screenshot (optional)
- [ ] Submit!
```