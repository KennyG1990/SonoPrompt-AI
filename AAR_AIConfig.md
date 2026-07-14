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
