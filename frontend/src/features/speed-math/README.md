# Speed Math Portal (Stage 2 Implemented)

Complete interactive Speed Math training portal integrated under `/speed-math` inside **Exam Portal**, faithfully built from the three Google Stitch designs.

## Architecture

- `types/speedMath.ts` — Strongly typed models for modules, practice configuration, generated questions, attempts, analytics, and local storage persistence.
- `data/difficultyConfig.ts` & `data/modules.ts` — Difficulty bounds (`Easy`, `Medium`, `Hard`, `Expert`), all 15 Calculation Modules, 5 Memory Boosters, and 9 Learn & Reference formula handbooks.
- `engine/` — Pure TypeScript math utilities, dynamic deduplicated question generation (`questionGenerator.ts`), numeric input & answer validation (`answerValidator.ts`), and deterministic scoring/analytics (`scoring.ts`).
- `services/storageService.ts` — Browser storage abstraction (`localStorage` for history, profile, memory bests; `sessionStorage` for active draft recovery).
- `hooks/` — Centralized wall-clock session & timer engine (`usePracticeSession.ts`) and reactive history aggregation (`useSpeedMathHistory.ts`).
- `components/` & `pages/` — Stitch-faithful Speed Math dashboard, module practice configuration, live active practice workspace (numeric pad + MCQ + pause modal), results breakdown, memory boosters, and profile history.
