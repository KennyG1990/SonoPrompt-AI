const fs = require('fs');

function revertAnalyzeResultView() {
  let code = fs.readFileSync('src/components/AnalyzeResultView.tsx', 'utf8');
  code = code.replace("De-Identify DNA Pass", "Abstract Pass");
  code = code.replace("'Make it more grounded'", "'Make it more abstract'");
  fs.writeFileSync('src/components/AnalyzeResultView.tsx', code);
}

function revertAnalysis() {
  let code = fs.readFileSync('src/services/analysis.ts', 'utf8');
  code = code.replace(
    "a NEW, CONCRETE, and GROUNDED detail that captures the underlying FUNCTION of the original (its emotional or structural purpose), but completely changes the specific surface imagery. Do NOT make it abstract; make it a tangible, physical replacement.",
    "an abstract pattern that captures the underlying FUNCTION of the detail (its emotional or structural purpose), but not its surface manifestation."
  );
  code = code.replace(
    "1. HARD LENGTH LIMIT: Each field MUST be between 3 and 8 words.",
    "1. HARD LENGTH LIMIT: Each abstracted field MUST be between 3 and 8 words."
  );
  code = code.replace(
    /A radial kinetic rupture into a state of unresisted descent" \(Too abstract\)/g,
    'A radial kinetic rupture into a state of unresisted descent" (Too abstract/Forbidden words)'
  );
  fs.writeFileSync('src/services/analysis.ts', code);
}

function revertGeneration() {
  let code = fs.readFileSync('src/services/generation.ts', 'utf8');
  code = code.replace(
    "Instead, write a grounded, concrete story based on the provided DE-IDENTIFIED DNA.",
    "Instead, use the abstract patterns provided."
  );
  code = code.replace(/DE-IDENTIFIED DNA/g, "ABSTRACTED DNA");
  code = code.replace(
    "The THEME and EMOTION of these new lyrics MUST be based entirely on the de-identified DNA above. Use highly concrete, tangible nouns and physical actions. Avoid abstract poetry.",
    "The THEME and EMOTION of these new lyrics MUST be based entirely on the abstracted patterns above."
  );
  fs.writeFileSync('src/services/generation.ts', code);
}

function revertPrompts() {
  let code = fs.readFileSync('src/services/prompts.ts', 'utf8');
  code = code.replace(
    "a NEW, CONCRETE, and GROUNDED detail that captures the underlying FUNCTION of the original (its emotional or structural purpose), but completely changes the specific surface imagery. Do NOT make it abstract; make it a tangible, physical replacement.",
    "an abstract pattern that captures the underlying FUNCTION of the detail (its emotional or structural purpose), but not its surface manifestation."
  );
  code = code.replace(
    "1. HARD LENGTH LIMIT: Each field MUST be between 3 and 8 words.",
    "1. HARD LENGTH LIMIT: Each abstracted field MUST be between 3 and 8 words."
  );
  code = code.replace(
    /A radial kinetic rupture into a state of unresisted descent" \(Too abstract\)/g,
    'A radial kinetic rupture into a state of unresisted descent" (Too abstract/Forbidden words)'
  );
  code = code.replace(
    "Instead, write a grounded, concrete story based on the provided DE-IDENTIFIED DNA.",
    "Instead, use the abstract patterns provided."
  );
  code = code.replace(/DE-IDENTIFIED DNA/g, "ABSTRACTED DNA");
  code = code.replace(
    "The THEME and EMOTION of these new lyrics MUST be based entirely on the de-identified DNA above. Use highly concrete, tangible nouns and physical actions. Avoid abstract poetry.",
    "The THEME and EMOTION of these new lyrics MUST be based entirely on the abstracted patterns above."
  );
  fs.writeFileSync('src/services/prompts.ts', code);
}

try { revertAnalyzeResultView(); } catch (e) {}
try { revertAnalysis(); } catch (e) {}
try { revertGeneration(); } catch (e) {}
try { revertPrompts(); } catch (e) {}
