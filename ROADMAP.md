# Project Roadmap & Technical Audit

## System Description
This application is a specialized web-based AI music studio and lyrical analysis tool designed to bridge the gap between users and AI music generators like Suno and Udio. It allows users to input reference tracks (via YouTube links or uploads), analyzes their sonic DNA and lyrical structure using Gemini, and generates formatted prompts and lyrics optimized for Suno/Udio generation.

**Target Audience:** AI music creators, prompt engineers, and songwriters looking for structured assistance in generating coherent, highly-styled tracks.

**Major Systems:**
- **Frontend:** React + Vite + Tailwind, featuring a complex single-page dashboard (`App.tsx`, `AnalyzeResultView.tsx`, `Studio.tsx`).
- **AI Service:** `geminiService.ts` (1500+ lines) handling complex prompting, lyrical extraction, and schema generation.
- **Backend:** Express server (`server.ts`) handling YouTube audio extraction, Sonauto API proxying, and OpenRouter proxying.

## Confirmed Problems
1. **Security Risk (Critical):** `GEMINI_API_KEY` is exposed to the browser via string replacement in `vite.config.ts`.
2. **Technical Debt:** `geminiService.ts` is a monolithic file (1500+ lines), making it hard to maintain and prone to context limits.
3. **Redundancy:** The codebase had overlapping logic for "Suno Export" and "Vocal Tags" which was partially reconciled but needs strict state management to prevent duplicates.
4. **Architecture:** Client-side Gemini SDK calls are mixed with UI state logic, leading to tight coupling.

## Ranked Improvement Backlog
1. **✅ [Immediate] Secure Gemini API Key: Removed client-side exposure and proxied requests through the backend.
2. **✅ [High] Error Boundaries & Graceful Degradation: Added React error boundaries around the analysis views.
3. **✅ [Medium] Refactor `geminiService.ts`: Split into modular files (`api.ts`, `types.ts`, `extraction.ts`, `generation.ts`, `analysis.ts`).
4. **✅ [Medium] Backend Stability:** Improved error handling for the YouTube download endpoints in `server.ts` by collecting and logging errors from all attempts.

## Current Task (Active)
None

## New Technical Audit Findings (2026-07-11)

### System Description & Map
The application is a sophisticated React single-page app interacting with an Express backend and external AI APIs.
**System Map:**
- **Frontend Core:** `App.tsx` (Monolithic, handles all state, routing, and main layout).
- **Frontend Components:** `Studio.tsx`, `AnalyzeResultView.tsx`, `VocalSpectrumVisualizer.tsx`, etc.
- **Backend:** `server.ts` (Express server proxying YouTube downloads and API requests).
- **Services:** `src/services/` (Modularized Gemini API interactions).

### Confirmed Problems
1. **Severe Technical Debt (Architecture):** `App.tsx` is 2500+ lines with 86 `useState` hooks. It mixes API logic, local storage sync, UI state, and massive JSX trees. 
2. **Missing Tests:** No unit or integration tests exist (`npm run test` is missing).
3. **Accessibility (a11y):** Missing ARIA attributes across interactive components.
4. **State Management:** Over-reliance on local component state instead of a unified context or store.

### Ranked Improvement Backlog
5. **[High] Architecture:** Extract state logic from `App.tsx` into custom hooks (`useAppState.ts`, `useAIConfig.ts`) to reduce bloat and prevent cascading re-renders.
6. **[Medium] Componentization:** Break down the massive JSX return in `App.tsx` (1300+ lines) into smaller view components (`MainDashboard`, `Header`, etc.).
7. **[Low] Testing:** Introduce Vitest and basic unit tests for the `src/services/` layer.
8. **[Low] Accessibility:** Audit and add ARIA labels to buttons and complex interactive elements.

## Current Task (Active)
**Task:** Extract state logic from `App.tsx` into custom hooks.
**Status:** Spec'd

### Task: Componentization Phase 2 (InputPanel and ResultPanel)
- **Status**: VERIFIED
- **Changes**: Extracted `InputPanel` and `ResultPanel` out of `App.tsx` and removed their bulky imports. `App.tsx` is down to 400 lines!
