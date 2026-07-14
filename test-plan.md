Task:
Lane: FULL

PLAN
- Bounded unit: Extract Project Vault State from `useAppState.tsx` into a separate hook/context (`useProjectVault.tsx`) to reduce bloat.
- Assumptions: The app expects context to be wrapped around `App.tsx`.
- In scope: 
  - Create `src/hooks/useProjectVault.tsx` and `ProjectVaultProvider`.
  - Move Project Vault State (`dawProjects`, `activeProjectId`, `saveProjectName`, `isProjectDrawerOpen`) and related functions (`handleSaveProject`, `handleLoadProject`, `handleDeleteProject`) out of `useAppStateInternal`.
  - Move localStorage loading/saving for `daw-projects`.
  - Update `main.tsx` to include `ProjectVaultProvider`.
  - Update `useAppState.tsx` to consume the vault context via destructuring.
- Out of scope: Other state domains.
- Risks and authorization boundaries: Data loss if localStorage key is incorrectly migrated.
- Rollback/checkpoint: Git restore or manual revert.
- Acceptance criteria: App compiles, projects can be saved, loaded, and deleted.
- Required validation and negative path: Projects persist across reloads.
- Evidence locations: `npm run lint` and `npm run build` output.

BASELINE
- Revision/version: `useAppState.tsx` is large.
- Existing changes/failures/runtime state: None.

RECONCILE
- Resources searched: `src/hooks/useAppState.tsx`, `src/App.tsx`, `src/components/VaultDrawer.tsx`.
- Existing capability reused: React Context.
- Couplings checked: `handleSaveProject` depends on other state (`songTitle`, `lyricsTheme`, etc.) which might make it tricky to extract fully unless we pass these dependencies, OR we can keep `handleSaveProject` in `useAppState` but just keep the *state variables* in `useProjectVault`. Actually, `handleSaveProject` captures a lot of `useAppState` state (e.g., `songTitle`, `lyricsTheme`, `generatedLyrics`, etc.) to save the project snapshot.
