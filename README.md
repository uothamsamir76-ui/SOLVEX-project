# SOLVEX — THINK. CODE. SOLVE.

A competitive programming and problem-solving learning platform built with **React**, **TypeScript**, **Vite**, **Tailwind CSS v4**, and **Firebase (Auth, Firestore, Hosting)**.

**Live URL:** https://solvex-learn.web.app

---

## Key Features

- **Strict Authentication & Per-User Security:** Firebase Auth (`Login`, `Register`, `Forgot/Reset Password`, `Verify Email`), `ProtectedRoute` guards, and strict `firestore.rules` ensuring complete per-user data isolation.
- **Structured Learning Paths:** 4 guided tracks progressing from Beginner Foundations to Competitive Programming Pro.
- **Interactive Concept Studio:** 12 core DSA lessons with step-by-step **Interactive Visualizers**, worked examples, complexity badges, multi-language snippets, and curated references (GeeksforGeeks, CP-Algorithms, VisuAlgo, LeetCode, NeetCode).
- **Practice Problems Arena:** 29 problems (14 core + 15 contest problems A–O) with filters, hints, split-pane workspace, and live test-case evaluation.
- **Multi-Language Code Playground:** Real JavaScript execution via sandboxed Web Worker, plus live **Python 3.12 (`cpython-3.12.16`)** and **C++ 20 (`gcc-head`)** execution via Wandbox (with automatic Judge0 CE fallback).
- **Real-Time Leaderboard & Progress:** Live Firestore `onSnapshot` rankings with non-PII public fields, XP/levels, streaks, activity heatmap, and achievements.
- **Brand Design System:** Official SOLVEX logo assets, tech typography (`Orbitron`, `Chakra Petch`, `JetBrains Mono`), Dark Mode default + Light Mode support, and collapsible sidebar navigation.

---

## Project Structure

```text
Solvex/
├── .env.example              # Firebase env var template
├── .firebaserc               # Firebase project binding (solvex-93f77)
├── firebase.json             # Hosting (solvex-learn), CSP & security headers
├── firebase/
│   ├── firestore.rules       # Strict per-user Firestore security rules
│   └── firestore.indexes.json# Firestore index configuration
├── index.html                # Entry HTML, Google Fonts & favicon
├── package.json              # Dependencies and scripts
├── vite.config.ts            # Vite + Tailwind v4 config (sourcemap: false)
├── public/
│   ├── solvex-logo.png       # Official full SOLVEX logo
│   └── solvex-mark.png       # Compact emblem & favicon
└── src/
    ├── App.tsx               # Providers, auth guards & routing
    ├── main.tsx              # Application bootstrap
    ├── index.css             # Theme tokens (Dark/Light) & animations
    ├── vite-env.d.ts         # Vite TypeScript declarations
    ├── types/
    │   └── index.ts          # Shared TypeScript interfaces
    ├── lib/
    │   ├── firebase.ts       # Firebase app/auth/firestore initialization
    │   └── codeRunner.ts     # Web Worker JS + Wandbox/Judge0 runner
    ├── services/
    │   ├── authService.ts    # Firebase Auth wrapper & profile sync
    │   ├── dataService.ts    # Firestore CRUD & live leaderboard listener
    │   └── storage.ts        # Safe typed storage helpers & zero-state factories
    ├── contexts/
    │   ├── AuthContext.tsx
    │   ├── ProgressContext.tsx
    │   └── ThemeContext.tsx
    ├── data/
    │   ├── learningPaths.ts  # 4 curated tracks
    │   ├── concepts.ts       # 12 DSA lessons
    │   ├── conceptExtras.ts  # Worked examples & external references
    │   ├── problems.ts       # 14 core problems (+ contestProblems spread)
    │   ├── contestProblems.ts# 15 contest problems (A–O)
    │   └── achievements.ts   # 12 tiered achievements
    ├── components/
    │   ├── auth/
    │   │   ├── AuthInteractivePanel.tsx
    │   │   └── ProtectedRoute.tsx
    │   ├── brand/
    │   │   ├── SolvexLogo.tsx
    │   │   └── SolvexBrandExtras.tsx
    │   ├── concepts/
    │   │   └── ConceptVisualizer.tsx
    │   ├── layout/
    │   │   ├── AppShell.tsx
    │   │   ├── Header.tsx
    │   │   └── Sidebar.tsx
    │   └── ui/
    │       ├── Badge.tsx
    │       ├── Button.tsx
    │       ├── Card.tsx
    │       ├── Input.tsx
    │       ├── Modal.tsx
    │       ├── ProgressBar.tsx
    │       ├── Tabs.tsx
    │       └── Toast.tsx
    └── pages/
        ├── AuthPages.tsx
        ├── DashboardPage.tsx
        ├── LearningPathsPage.tsx
        ├── ConceptsPage.tsx
        ├── ProblemsPage.tsx
        ├── PlaygroundPage.tsx
        ├── LeaderboardPage.tsx
        ├── ProgressPage.tsx
        ├── AchievementsPage.tsx
        └── SettingsPage.tsx
```

---

## Scripts

```bash
npm install        # Install dependencies
npm run dev        # Start local development server
npm run build      # Type-check (tsc -b) and build production bundle
npm run preview    # Preview the production dist/ build locally
```

## Deployment

```bash
npx -y firebase-tools@latest deploy --only hosting:solvex-learn
npx -y firebase-tools@latest deploy --only firestore:rules
```

---
