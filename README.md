# OrbitTrack — Personal Internship & Job Application Tracker

A zero-backend, local-first internship and job application tracker built with React, Vite, Tailwind CSS, Framer Motion, and `canvas-confetti`.

## Features
- **Client-Side Auth:** Validates against `VITE_APP_USERNAME` and `VITE_APP_PASSWORD` (falls back to `admin` / `admin123` if unset).
- **Local-First Persistence:** All data is stored in `localStorage` with **Export JSON** and **Import JSON** backup support.
- **Interactive Bento Dashboard:** Pipeline Pulse, Active Stages, Offer Conversion ring, and Action Needed (>7 days follow-up radar).
- **Kanban & Smart Table Views:** Drag-and-drop pipeline stages, `Cmd/Ctrl + K` instant search, status filters, and confetti on `Accepted`.
- **Tabbed Detail Drawer:** Visual stage stepper, Details & JD, Interview Prep & Logs, and Quick Checklist.

## Deploy to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in [Vercel](https://vercel.com/new).
3. Configure the build settings (auto-detected by Vite):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. *(Optional)* Add Environment Variables in Vercel Project Settings:
   - `VITE_APP_USERNAME`
   - `VITE_APP_PASSWORD`
5. Click **Deploy**. `vercel.json` is already configured for clean SPA routing.
