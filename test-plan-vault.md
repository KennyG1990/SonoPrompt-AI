Task: Project Vault State Extraction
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
- Method: Run `npm run lint` and `npm run build` to confirm zero compilation errors.
- Verification: Clean lint output and successful build verified.

CLOSE
- Status: VERIFIED.
- Remaining risks/deferred work: None. The tape-vault states are fully isolated.
