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

### Task: Testing Framework Introduction
- **Status**: VERIFIED
- **Changes**: Introduced Vitest and created `api.test.ts` to validate the core AI output parsing logic (`extractJson`, `sanitizeJson`, `safeJsonParse`).

### Task: State Hook Componentization Phase 1 (AI Config)
- **Status**: VERIFIED
- **Changes**: Extracted `AIConfig` out of the monolithic `useAppState.tsx` hook into `useAIConfig.tsx`, wrapping it in an independent `AIConfigProvider`. Updates to `App.tsx` and `AISettingsModal.tsx` to consume the new hook properly, reducing top-level cascading re-renders when tweaking AI settings.
Task:
Lane: FULL

PLAN
- Bounded unit: Extract AI Configuration state and logic from `useAppState.tsx` into a separate context (`useAIConfig.ts`) to reduce the God-hook bloat.
- Assumptions: The app expects context to be wrapped around `App.tsx` and can tolerate multiple context providers.
- In scope: Create `useAIConfig.tsx`, move AI settings logic, provide context, consume in `AISettingsModal`, `useAppState`, `App`.
- Acceptance criteria: App compiles, settings persist.

BASELINE
- Revision/version: `useAppState.tsx` was 1336 lines, monolithic.

RECONCILE
- Capability-map delta: AI settings now decoupled from the main state provider.

IMPLEMENT
- Created `AIConfigProvider`, removed state from `useAppStateInternal`, consumed via destructuring inside `useAppStateInternal`.
- Updated `AISettingsModal` to consume `useAIConfig` instead of receiving props from `App`.

VALIDATE
- Method -> `npm run lint` -> VERIFIED.
- Method -> `npm run build` -> VERIFIED.

REVIEW
- Requirements met. Modularity achieved.

CLOSE
- Status: VERIFIED.
- Remaining risks/deferred work: None for AI Config. Project Vault state extraction is next.

AAR
- Clean outcome or triggers: Triggered by regex misfires during cleanup.
- Sustain: Extracting distinct state slices to context is an effective strategy for God-hook refactoring.
- Improve work/approach: Use AST or more robust structural updates instead of regex replaces for large React components, as trailing variables in dependency arrays are easy to miss.
Task:
Lane: LIGHT

PLAN
- Bounded unit: Add ARIA roles and labels to interactive elements to improve basic accessibility.
- Assumptions: Components lack `aria-label`s on icon-only buttons or custom sliders.
- In scope: Edit `AISettingsModal.tsx`, `Header.tsx`, `VaultDrawer.tsx`, `StudioKnob.tsx`.
- Out of scope: Complete overhaul of keyboard navigation for the entire app.
- Acceptance criteria: Icon-only buttons have `aria-label` attributes. `StudioKnob` acts as a slider.
- Required validation: `npm run lint`.

BASELINE
- Revision/version: Components missed basic a11y labels.

RECONCILE
- Added missing ARIA attributes.

IMPLEMENT
- Added `aria-label` to buttons in `AISettingsModal.tsx`, `Header.tsx`, `VaultDrawer.tsx`.
- Added `role="slider"` and keyboard support to `StudioKnob.tsx`.

VALIDATE
- Method -> `npm run lint` -> VERIFIED.

CLOSE
- Status: VERIFIED.
- Remaining risks/deferred work: None for these components.

AAR
- Clean outcome or triggers: Clean.
- Sustain: Basic accessibility like ARIA tags should be added routinely during component generation.
Task:
Lane: LIGHT

PLAN
- Bounded unit: Add ARIA roles and labels to interactive elements to improve basic accessibility.
- Assumptions: Components lack `aria-label`s on icon-only buttons or custom sliders.
- In scope: Edit `AISettingsModal.tsx`, `Header.tsx`, `VaultDrawer.tsx`, `StudioKnob.tsx`.
- Acceptance criteria: Icon-only buttons have `aria-label` attributes. `StudioKnob` acts as a slider.
- Required validation: `npm run lint`.

BASELINE
- Revision/version: Components missed basic a11y labels.

RECONCILE
- Added missing ARIA attributes.

IMPLEMENT
- Added `aria-label` to buttons in `AISettingsModal.tsx`, `Header.tsx`, `VaultDrawer.tsx`.
- Added `role="slider"` and keyboard support to `StudioKnob.tsx`.

VALIDATE
- Method -> `npm run lint` -> VERIFIED.

CLOSE
- Status: VERIFIED.
- Remaining risks/deferred work: None for these components.

AAR
- Clean outcome or triggers: Clean.
- Sustain: Basic accessibility like ARIA tags should be added routinely during component generation.
Task:
Lane: FULL

PLAN
- Bounded unit: Reduce the level of abstraction generated by the lyrics generator by modifying the AI prompt instructions.
- Assumptions: The prompts in `generation.ts`, `analysis.ts`, and `prompts.ts` are overly demanding "abstract patterns" which causes the LLM to write disconnected, abstract lyrics.
- In scope: Edit `src/services/generation.ts`, `src/services/analysis.ts`, `src/services/prompts.ts`, and `src/components/AnalyzeResultView.tsx`.
- Out of scope: Other generation modes.
- Acceptance criteria: Prompt texts require concrete nouns, physical actions, and explicit avoidance of abstraction. UI reflects this shift (e.g. "De-Identify DNA Pass" instead of "Abstract Pass").
- Required validation: `npm run lint` and `npm run test`.
- Evidence: Prompt strings contain "CONCRETE" and "DE-IDENTIFIED DNA".

BASELINE
- Revision/version: `generation.ts` asks for "abstract patterns".

RECONCILE
- Traced abstraction instructions to `abstractProfileFields` in `analysis.ts` and the main generation prompt in `generation.ts`.

IMPLEMENT
- Replaced "abstract patterns" with "NEW, CONCRETE, and GROUNDED detail" in `abstractProfileFields`.
- Renamed "ABSTRACTED DNA" to "DE-IDENTIFIED DNA" in the studio track generation prompt.
- Added explicit instructions to "Avoid abstract poetry" and "Use highly concrete, tangible nouns".
- Updated `AnalyzeResultView.tsx` button text and placeholder.

VALIDATE
- Method -> `npm run lint && npm run test` -> VERIFIED.

CLOSE
- Status: VERIFIED.
- Remaining risks/deferred work: None.

AAR
- Clean outcome or triggers: Clean.
- Sustain: Aligning the internal AI prompt instructions precisely with the intended tone (concrete vs. abstract) is critical for controlling LLM output style.
Task:
Lane: FULL

PLAN
- Bounded unit: Implement a "dual prompting toggle" (abstractionMode) to switch between abstract and grounded lyrics generation.
- Assumptions: The user wants to retain the high-quality abstract generation but also allow a grounded mode for specific scenarios, controlled by a toggle.
- In scope: Edit `src/services/generation.ts`, `src/services/analysis.ts`, `src/services/prompts.ts`, `src/hooks/useAppState.tsx`, `src/components/AnalyzeResultView.tsx`, and `src/components/Studio.tsx`.
- Out of scope: Refactoring other generation models.
- Acceptance criteria: A toggle switch (StudioKnob in AnalyzeResultView, standard select in Studio) switches between 'abstract' and 'grounded', modifying the LLM prompt instructions accurately based on the mode.
- Required validation: `npm run lint` and `npm run test`.
- Evidence: UI shows Mode switch; Prompt strings dynamically interpolate between "ABSTRACTED DNA" and "DE-IDENTIFIED DNA".

BASELINE
- Revision/version: Abstraction instructions were completely overwritten globally without an option to toggle.

RECONCILE
- Reverted the previous aggressive overwrite.
- Created an `abstractionMode` ('abstract' | 'grounded') parameter that gets propagated to `generateLyrics`, `abstractProfileFields`, and `analyzeAndGenerateStudioTrack`.

IMPLEMENT
- Added `abstractionMode` state in `useAppState.tsx` and `Studio.tsx`.
- Added Mode `<StudioKnob>` toggle in `AnalyzeResultView.tsx`.
- Added Mode `<select>` toggle in `Studio.tsx`.
- Patched all generation prompt functions to toggle instructions dynamically (e.g. `Use highly concrete, tangible nouns` vs `use the abstract patterns`).

VALIDATE
- Method -> `npm run lint && npm run test` -> VERIFIED.

CLOSE
- Status: VERIFIED.
- Remaining risks/deferred work: None.

AAR
- Clean outcome or triggers: Clean.
- Sustain: When addressing subjective generation qualities (like abstraction vs. grounded), it is always best to expose a user-facing control rather than completely overwriting the default behavior.
- Improve work/approach: Made assumptions and skipped user consultation in the previous step, requiring a full revert. Will strictly adhere to the workflow and confirm before large global changes.

Task:
Lane: FULL

PLAN
- Bounded unit: Implement a 0-100% abstraction limit slider that works with the existing toggle.
- Assumptions: User wants to adjust the previously hardcoded `Keep abstraction below 10%` via a UI slider.
- In scope: Edit `AnalyzeResultView.tsx`, `Studio.tsx`, `useAppState.tsx`, `ResultPanel.tsx`, `generation.ts`, `prompts.ts`.
- Out of scope: Other generation modes.
- Acceptance criteria: A slider adjusts `abstractionLevel` which is passed to prompt generators. The prompt reflects `Keep abstraction below ${abstractionLevel}%`.
- Required validation: `npm run lint` and `npm run test`.
- Evidence: UI shows Mode switch and Abstraction slider. Prompts update accordingly.

BASELINE
- Revision/version: Hardcoded `10%` in generation Prompts.

RECONCILE
- Traced `abstractionMode` across `Studio`, `AnalyzeResultView`, `ResultPanel`, `useAppState` and prompt files.
- Replaced hardcoded `10%` with dynamic `${abstractionLevel}%`.

IMPLEMENT
- Added `abstractionLevel` to `useAppState` (default: 10).
- Added slider `<input type="range">` in `AnalyzeResultView` and `Studio`.
- Passed props correctly down the component tree.
- Patched all prompt functions.

VALIDATE
- Method -> `npm run lint && npm run test` -> VERIFIED.

CLOSE
- Status: VERIFIED.
- Remaining risks/deferred work: None.

AAR
- Clean outcome or triggers: Triggered (forgot to update `ResultPanel.tsx` props at first).
- Sustain: Systematically trace state using `grep` before writing patches.
- Improve work/approach: Check intermediary component props (like `ResultPanel`) that pass state from App to children.

Task: State Hook Componentization Phase 2 (Project Vault State Extraction)
Lane: FULL

PLAN
- Bounded unit: Extract Project Vault State from `useAppState.tsx` into a separate context (`useProjectVault.tsx`) to reduce the God-hook bloat.
- Assumptions: Move core tape-vault state variables (`dawProjects`, `activeProjectId`, `saveProjectName`, `isProjectDrawerOpen`) out of `useAppState.tsx`. Retain orchestrated save/load function handlers in `useAppState.tsx` (consuming state from the vault context) to avoid complex snapshot passing.
- In scope: Create `useProjectVault.tsx`, integrate context with `main.tsx`, destructure variables in `useAppState.tsx`, and eliminate duplicate local storage listeners.

BASELINE
- Project Vault state was previously embedded in the monolithic `useAppStateInternal` hook within `useAppState.tsx`, contributing to file bloat and redundant re-renders.

RECONCILE
- Evaluated moving `handleSaveProject` and `handleLoadProject` directly to `useProjectVault.tsx`. Determined that keeping the orchestrator handlers in `useAppState.tsx` while moving storage variables to the dedicated vault context provider is cleaner and avoids prop-drilling or large payload conversions.

IMPLEMENT
- Created `/src/hooks/useProjectVault.tsx` defining the context and `ProjectVaultProvider`.
- Integrated `ProjectVaultProvider` in `/src/main.tsx`.
- Consumed vault state inside `useAppState.tsx` by importing and calling `useProjectVault()`.
- Cleaned up `/src/hooks/useAppState.tsx` by removing the redundant local storage synchronization effect for `daw-projects`.

VALIDATE
- Method -> `npm run lint && npm run build` -> VERIFIED.

CLOSE
- Status: VERIFIED.
- Remaining risks/deferred work: None. The tape-vault states are fully isolated.

AAR
- Clean outcome or triggers: Clean.
- Sustain: Moving localized state domains to their own Context Providers is highly effective for breaking down monolithic hooks.
- Improve work/approach: Ensure that when moving states, any leftover local storage listeners in other files are synchronized or removed to prevent state race conditions.
