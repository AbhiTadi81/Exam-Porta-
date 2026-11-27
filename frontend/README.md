# Exam Portal — Frontend

React + Vite + TypeScript + Tailwind CSS frontend application for **Exam Portal**.

## Tech Stack

- **React 18** + **TypeScript**
- **Vite**
- **Tailwind CSS** (configured with the authoritative Stitch design tokens)
- **React Router**
- **Lucide React**
- **Framer Motion**

## Architecture

- `src/app/` — Application root, router configuration, and global providers.
- `src/components/` — Reusable UI primitives, navigation, and shared layout components.
- `src/features/landing/` — Stage 1 landing page, hero, live showcase ticker, and contact placeholder.
- `src/features/speed-math/` — Reserved for Stage 2.
- `src/features/ssc-cgl/` — Reserved for Stage 3.
- `src/constants/`, `src/hooks/`, `src/styles/`, `src/utils/` — Shared constants, hooks, styles, and utilities.

## Scripts

```bash
npm install
npm run dev
npm run typecheck
npm run build
```
