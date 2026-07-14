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
