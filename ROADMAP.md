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
4. **[Medium] Backend Stability:** Improve error handling for the YouTube download endpoints in `server.ts` (currently reliant on fragile scraping libraries).

## Current Task (Active)
**Task:** Backend Stability - Improve error handling for the YouTube download endpoints in `server.ts`
**Status:** Spec'd
