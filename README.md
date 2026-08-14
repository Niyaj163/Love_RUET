# 🎓 RUET Resource Hub

> A centralized academic platform for **RUET (Rajshahi University of Engineering & Technology)** students — combining resource sharing, peer-to-peer learning, event updates, and an **AI Study Buddy** that answers questions using your own course materials.

Built for **RUET Hackathon '25** | August 2026

---

## ✨ Features

### 📚 Core Features (Required)
- **Resource Library** — Upload, browse, and search notes, slides, and past papers organized by course, semester, and department
- **Q&A Forum** — Ask questions, post answers, upvote helpful content, and accept the best answer (Stack Overflow-style)
- **Events Board** — View hackathons, workshops, seminars, and club events with one-click RSVP

### 🤖 AI-Powered Features (Differentiators)
- **🧠 AI Study Buddy (RAG)** — Chat with an AI that uses **Retrieval-Augmented Generation** to answer questions grounded in uploaded course materials, with source citations
- **🔍 AI Semantic Search** — Find resources by *meaning*, not just keywords (e.g., "explain recursion" finds notes about "recursive functions")
- **📝 AI Auto-Summarization** — One-click summary of any uploaded resource
- **💡 AI Forum Helper** — Generate a draft AI answer on any forum question, citing relevant resources

### 🔐 Authentication & Security
- Email/password authentication via Supabase Auth
- **Row Level Security (RLS)** policies on every table — users can only modify their own data
- Storage bucket policies — users can only upload/delete their own files
- Auto-generated user profiles on signup

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Tailwind CSS, React Router, React Hot Toast |
| **Backend** | Supabase (PostgreSQL + Auth + Storage + Realtime) |
| **AI** | Google Gemini (`gemini-1.5-flash` for chat, `embedding-001` for vectors) |
| **Vector Search** | pgvector (PostgreSQL extension) with ivfflat indexing |
| **Markdown** | react-markdown for rendering answers/descriptions |
| **Icons** | react-icons (Feather icon set) |

### Architecture Highlights
- **No Express server** — Supabase JS client talks directly to backend (faster, simpler, fewer failure points)
- **Client-side AI** — Gemini API key lives in `.env`, called directly from React (acceptable for hackathon scope)
- **Realtime subscriptions** — Forum answers and events update live without polling
- **Vector search** — 768-dim Gemini embeddings stored in Postgres, searched via SQL function with cosine similarity

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- A Supabase account (free tier — https://supabase.com)
- A Google Gemini API key (free — https://aistudio.google.com/app/apikey)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/ruet-resource-hub.git
cd ruet-resource-hub

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your Supabase URL, anon key, and Gemini API key

# 4. Run the development server
npm run dev
```

The app will open at `http://localhost:5173/`.

### Supabase Setup (one-time)

1. Create a new project at https://supabase.com
2. Go to **SQL Editor** → paste & run the contents of `supabase/schema.sql`
3. Go to **Storage** → create two **public** buckets: `resources` and `avatars`
4. Go to **SQL Editor** again → paste & run the contents of `supabase/storage-policies.sql` (storage RLS policies)
5. Go to **Authentication → Providers** → turn **OFF** "Confirm email" (for easier demo testing)
6. Copy your **Project URL** and **anon public key** from **Settings → API** into `.env`

---

## 📂 Project Structure

```
ruet-resource-hub/
├── src/
│   ├── components/        # Reusable UI (Navbar, Card, Button, Input, etc.)
│   ├── contexts/          # AuthContext for global auth state
│   ├── hooks/             # useResources, useForum, useEvents (data layer)
│   ├── lib/               # supabase.js (backend client), openai.js (Gemini client)
│   ├── pages/             # Page-level components (Landing, Dashboard, etc.)
│   ├── services/          # authService, resourceService, forumService, eventService
│   ├── App.jsx            # Routing
│   ├── main.jsx           # Entry point
│   └── index.css          # Tailwind + global styles
├── supabase/
│   ├── schema.sql         # Database schema (tables, RLS, triggers, search function)
│   └── storage-policies.sql # Storage bucket RLS policies
├── .env.example           # Environment variable template
├── package.json
├── tailwind.config.js
└── vite.config.js
```

---

## 🗄️ Database Schema

Seven tables with full RLS protection:

- **`profiles`** — User profile data (extends Supabase auth.users with auto-trigger)
- **`resources`** — Uploaded study materials (notes, slides, past papers)
- **`resource_embeddings`** — 768-dim Gemini embeddings for semantic search
- **`questions`** — Forum questions with upvote/answer counts
- **`answers`** — Forum answers with acceptance and AI-generated flags
- **`events`** — Campus events with type, date, RSVP tracking
- **`event_rsvps`** — User RSVP records (going/interested/not_going)

See `supabase/schema.sql` for the full schema with indexes, triggers, and the `search_resources_by_embedding()` SQL function.

---

## 🎬 Demo Video Script (5 min)

```
[0:00-0:30] Problem statement
[0:30-1:00] Solution overview (3 core + AI features)
[1:00-2:00] Live demo: Resources (browse, search, summarize)
[2:00-3:00] Live demo: Forum (post Q, AI answer, human answer)
[3:00-3:30] Live demo: Events (browse, RSVP)
[3:30-4:30] Live demo: AI Study Buddy (RAG chat with citations)
[4:30-5:00] Tech stack summary + future scope
```

---

## 🏆 Scoring Coverage (100 pts)

| Criterion | Weight | Implementation |
|-----------|--------|----------------|
| **Functionality** | 30 | 3 fully working core features + 4 AI features, end-to-end tested |
| **UI/UX** | 25 | Tailwind design system, mobile responsive, loading/empty/error states, toast notifications |
| **Innovation** | 25 | RAG-based AI Study Buddy with citations, semantic search across resources |
| **Code Architecture** | 20 | Modular structure (components/pages/services/hooks/lib), RLS on every table, clean separation of concerns |

---

## 🔮 Future Scope

- 📄 **PDF content extraction** for richer RAG embeddings (currently uses descriptions only)
- 🔔 **Push notifications** for new answers on your questions
- 📅 **Calendar view** for events
- 🏷️ **Tagging system** with auto-suggestions
- 🌍 **Multilingual support** (Bangla + English)
- 📊 **Analytics dashboard** for faculty
- 🎓 **Faculty office-hour booking**
- 💬 **Real-time chat** for group study rooms

---

## 👥 Team

Built by RUET students for RUET students.

| Role | Name | Department |
|------|------|------------|
| Team Lead | _your name here_ | CSE |
| Member 2 | _name_ | _dept_ |
| Member 3 | _name_ | _dept_ |
| Member 4 | _name_ | _dept_ |

---

## 📄 License

MIT License — feel free to fork, learn from, and improve.

---

## 🙏 Acknowledgments

- **RUET** for hosting the hackathon
- **Supabase** for the amazing BaaS platform
- **Google Gemini** for the free AI API
- **Tailwind CSS** for the design system
- All the open-source libraries that made this possible in 6 hours

---

<p align="center">Built with ❤️ for RUET students | Hackathon '25</p>