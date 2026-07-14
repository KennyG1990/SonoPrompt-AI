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
