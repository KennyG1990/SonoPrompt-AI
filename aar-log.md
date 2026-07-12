# After-Action Reports

## 2026-07-11: Security Fix - Gemini API Key Leak
**Points to Sustain:** Using the `@google/genai` SDK's native `baseUrl` override is an extremely clean way to proxy requests without having to rebuild complex JSON payload parsing or rewriting entire client services.
**Points to Improve (Approach):** In an ideal world, the UI components shouldn't be orchestrating huge monolithic LLM prompts client-side at all, but given the scale of the legacy codebase, proxying was the safest and lowest-risk approach.
**Points to Improve (Tools):** None.
**Worst-Implementation Pick:** `geminiService.ts` is still a massive 1500-line monolith of hardcoded prompts and complex logic. It should eventually be split into modular `/src/server/prompts` files, reducing the client bundle size and hiding prompt engineering IP.

## 2026-07-11: High-Value Improvement - Error Boundaries
**Points to Sustain:** React Error Boundaries (`static getDerivedStateFromError` and `componentDidCatch`) were added around high-risk views (`AnalyzeResultView`, `Studio`, `CompareView`) to prevent blank screens when the AI returns malformed JSON or other unexpected outputs.
**Points to Improve (Approach):** Error boundaries don't catch async errors inherently, unless the async flow updates state that causes a render crash. For async operations (like API calls), `try/catch` in the handler is still required, but this adds a safety net for render phases.
**Points to Improve (Tools):** None.
**Worst-Implementation Pick:** The fact that `AnalyzeResultView` needs 40+ props passed from `App.tsx` is indicative of severe prop drilling and poor state management. `App.tsx` has too many `useState` hooks. Moving to a context provider for `AnalysisState` would clean this up significantly.

## 2026-07-11: Technical Debt - Refactoring geminiService.ts
**Points to Sustain:** Refactoring large files without an AST parser can be extremely risky due to token limits and formatting errors. Using shell scripting (`sed`) to natively split files by precise line numbers and leveraging TypeScript's `export * from` to turn the original file into an aggregator is an incredibly safe, clean, and fast way to modularize code while maintaining backward compatibility for all imports. 
**Points to Improve (Approach):** In the process of slicing the file, I initially missed the final closing bracket of a function because I didn't verify the exact line content of the end index. Always verify the boundary lines (e.g. `sed -n 'X,Yp' file`) before executing the slice.
**Points to Improve (Tools):** None.
**Worst-Implementation Pick:** The React components (`App.tsx`, etc) are still tightly coupled to the structure of the data returned by these services. If the shape of `ExtractedProfile` changes, dozens of prop chains will break. Moving the domain state to a centralized context provider or store is critical for long-term health.
