# 🎁 GiftBook — AI-Powered Family Gift Ledger
> Remember Every Gift, Forever.

## Stack
| Layer | Tech |
|-------|------|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| Database | Supabase (PostgreSQL) |
| Auth | Firebase (Google + Email) |
| AI | Google Gemini |
| Deploy FE | Vercel |
| Deploy BE | Render |

## Quick Start

```bash
# Backend
cd backend
npm install
cp .env.example .env     # fill in values
npm run dev              # → http://localhost:5000/health

# Frontend (new terminal)
cd frontend
npm install
cp .env.example .env.local   # fill in values
npm run dev                  # → http://localhost:5173
```

## Full Guide
See `docs/SETUP_AND_DEPLOY.txt` — covers every step with zero-error instructions.

## Database
Run `backend/supabase_schema.sql` in Supabase SQL Editor before first use.
