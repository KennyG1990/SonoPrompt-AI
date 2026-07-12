const fs = require('fs');

let content = fs.readFileSync('ROADMAP.md', 'utf8');

// Update Status
content = content.replace(
  '- [ ] Step 2: Componentization (Views & Layouts)',
  '- [x] Step 2: Componentization (Views & Layouts)'
);

fs.writeFileSync('ROADMAP.md', content);

let aar = fs.readFileSync('aar-log.md', 'utf8');

const newAar = `
### Task: Componentization & Context Refactoring
- **Lane**: FULL
- **Plan**: Break down \`App.tsx\` by extracting \`Header\`, \`VaultDrawer\`, and \`StudioBooth\`. Refactor \`useAppState\` into a React Context to make state sharing easier among extracted components.
- **Baseline**: \`App.tsx\` was 1600+ lines.
- **Reconcile**: Created \`AppProvider\` in \`main.tsx\` and extracted major JSX blocks.
- **Implement**: Extracted \`Header.tsx\`, \`VaultDrawer.tsx\`, and \`StudioBooth.tsx\`. Modified \`useAppState.tsx\` to export a context provider.
- **Validate**: \`npm run lint\` passed without errors, \`npm run build\` passed successfully.
- **Review**: The architecture is now cleaner, \`App.tsx\` is down to 1100 lines. The massive nested props drilling is avoided via \`useAppState\` Context.
- **Close**: VERIFIED.
- **AAR**:
  - **Sustain**: Using Context for global state instead of massive prop drilling was highly effective.
  - **Improve - Approach**: I incorrectly sliced the JSX using naive string matching (\`indexOf('</AnimatePresence>')\`), which accidentally picked up the first occurrence instead of the last one. I had to manually restore the code. In the future, I must be extremely careful when parsing JSX with string methods.
`;

fs.writeFileSync('aar-log.md', aar + newAar);
