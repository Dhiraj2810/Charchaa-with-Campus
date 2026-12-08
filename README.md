# Charchaa with Campus

**Vertical:** Campus Ecosystem (NMIET Pune)

## Problem
Engineering campuses like NMIET Pune rely on fragmented WhatsApp groups, spreadsheets, and notice boards for timetables, faculty workloads, club approvals, campus events, and placement opportunities. Students struggle to find relevant internships or skill roadmaps, faculty receive off-campus noise, and HODs lack an auditable workflow for approvals and conflict-free scheduling.

## Solution
**Charchaa with Campus** is a unified, role-based campus ecosystem web application for **Students**, **Faculty**, and **HODs** at NMIET Pune, built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase (Postgres + Row Level Security + Auth).

## Approach & Core Logic

### 1. Timetable Engine (`src/lib/timetable.ts`)
- Pure backtracking solver `generateTimetable(workloads, subjects, rooms, config)` over 5 days × 6 periods with a lunch break after Period 3.
- **Hard Constraints:**
  - A faculty member teaches at most one class per `(day, period)`.
  - A room hosts at most one class per `(day, period)`.
  - A division has at most one subject per `(day, period)`.
  - Lab subjects are placed strictly in `lab` rooms; theory subjects in `class` rooms.
  - Room capacity must fit the division or lab batch size.
- **Soft Constraints:**
  - Prefer at most 2 periods of the same subject per day.
  - Spread subjects across the week and minimize schedule gaps.
- **Greedy Fallback:** If backtracking exceeds `maxSteps`, it falls back to deterministic greedy placement and returns a clash/unplaced report.

### 2. Event-Lead Quorum (`cast_hod_vote` RPC)
- Students submit a one-time Event Lead application (`event_lead_requests`).
- HODs vote via the transactional Postgres function `public.cast_hod_vote(request_id, vote)` with `UNIQUE(request_id, hod_id)` to prevent double voting.
- **2 approvals** promote the student (`is_event_lead = true`), write to `audit_log`, notify the student, and remove the request from remaining HOD queues. **2 rejections** close the request.

### 3. Opportunity Matching Score (`src/lib/matching.ts`)
- Weighted 0–100 score:
  - **Skill overlap:** 60%
  - **Career goal match:** 25%
  - **Branch & year eligibility:** 15%
- Returns human-readable match reasons, filters below threshold, and restricts `startup` opportunities strictly to students who selected the `Startup` goal.
- Includes a **Refresh Opportunities** server action ingesting curated JSON (and optionally a public job API with graceful fallback). In production, this would be driven by scheduled background agents.

## Tech Stack
- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend & Database:** Supabase (Auth, PostgreSQL, Row Level Security, RPC)
- **Validation & Testing:** Zod, Vitest

## Working Methodology
1. **Database-First Security:** All 16 tables have RLS enabled (`supabase/migrations/001_init.sql`). Privileged columns (`role`, `is_verified`, `is_event_lead`) are guarded by triggers and `SECURITY DEFINER` helpers.
2. **Defense in Depth:** Route protection in `src/proxy.ts` + server-side `requireRole()` checks + Zod input validation + Postgres RLS.
3. **Pure Core Algorithms:** Timetable scheduling and opportunity matching are isolated as pure TypeScript modules with Vitest unit tests.

## Assumptions
- HOD accounts are provisioned exclusively via `scripts/seed.ts` or an administrative allowlist—never via self-signup.
- Staff signups remain `is_verified = false` until approved by an HOD.
- Production opportunity ingestion would run via scheduled agents rather than manual refresh triggers.

## Security Notes
- `SUPABASE_SERVICE_ROLE_KEY` is used **only** in server-side scripts/actions (`scripts/seed.ts`, `refreshOpportunitiesAction`) and never exposed to the client.
- `.env*`, `node_modules`, and `.next` are gitignored.
- Security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-XSS-Protection`) are configured in `next.config.ts`.
- Faculty are blocked from `off_campus` events in both query filters and RLS.
- Students can read only `published` timetables matching their own `branch`, `year`, `semester`, and `division`.

## Demo Credentials
Shared demo password (configurable via `SEED_DEMO_PASSWORD` in `.env.local`): `Charchaa@2026`

| Role | Name | Email | Scope / Dept |
| --- | --- | --- | --- |
| HOD | Dr. Rajesh Kulkarni | `hod.cse@nmiet.edu.in` | CSE |
| HOD | Dr. Sneha Deshmukh | `hod.it@nmiet.edu.in` | IT |
| HOD | Dr. Vikram Joshi | `hod.aids@nmiet.edu.in` | AI&DS |
| Faculty | Prof. Amit Patil | `faculty.patil@nmiet.edu.in` | CSE (Class Teacher) |
| Faculty | Prof. Neha Sharma | `faculty.sharma@nmiet.edu.in` | CSE (Subject Faculty) |
| Student | Aarav Mehta | `aarav.cse5@nmiet.edu.in` | CSE · Sem 5 · Div A |
| Student | Diya Sawant | `diya.cse5@nmiet.edu.in` | CSE · Sem 5 · Div A |
| Student | Rohan Jadhav | `rohan.cse3@nmiet.edu.in` | CSE · Sem 3 · Div A |

## Setup & Demo Walkthrough
1. Create a Supabase project and run `supabase/migrations/001_init.sql` in the Supabase SQL Editor.
2. Fill `.env.local` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
3. Run `npm install && npm run seed` to create demo users and seed data.
4. Run `npm run dev` and visit `http://localhost:3000/login`.
5. **Walkthrough:**
   - Sign in as `hod.cse@nmiet.edu.in` → generate and publish the CSE Sem 5 Div A timetable under **Timetable Generator**.
   - Sign in as `aarav.cse5@nmiet.edu.in` → view the published Sem 5 timetable, check **AI Jobs & Internships**, inspect skill gaps in **Career Roadmaps**, and submit **Become Event Lead** in **Events Hub**.
   - Sign in with two HOD accounts (`hod.cse@nmiet.edu.in` and `hod.it@nmiet.edu.in`) → approve the Event Lead request in **Event Lead Quorum** to promote the student.
   - Sign in as `faculty.patil@nmiet.edu.in` → verify **Events Hub** shows On-Campus events only and **AI Jobs & Internships** is inaccessible.
