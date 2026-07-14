const fs = require('fs');
let code = fs.readFileSync('src/services/prompts.ts', 'utf8');

// 1. Update abstractProfileFields prompt
code = code.replace(
  "Your task is to rewrite each field as an abstract pattern that captures the underlying FUNCTION of the detail (its emotional or structural purpose), but not its surface manifestation.",
  "Your task is to rewrite each field as a NEW, CONCRETE, and GROUNDED detail that captures the underlying FUNCTION of the original (its emotional or structural purpose), but completely changes the specific surface imagery. Do NOT make it abstract; make it a tangible, physical replacement."
);

code = code.replace(
  "1. HARD LENGTH LIMIT: Each abstracted field MUST be between 3 and 8 words.",
  "1. HARD LENGTH LIMIT: Each field MUST be between 3 and 8 words."
);

code = code.replace(
  "A radial kinetic rupture into a state of unresisted descent\" (Too abstract/Forbidden words)",
  "A radial kinetic rupture into a state of unresisted descent\" (Too abstract)"
);

// 2. Update analyzeAndGenerateStudioTrack
code = code.replace(
  "Instead, use the abstract patterns provided.",
  "Instead, write a grounded, concrete story based on the provided DE-IDENTIFIED DNA."
);

code = code.replace(
  "ABSTRACTED DNA",
  "DE-IDENTIFIED DNA"
);
code = code.replace(
  "ABSTRACTED DNA",
  "DE-IDENTIFIED DNA"
);
code = code.replace(
  "ABSTRACTED DNA",
  "DE-IDENTIFIED DNA"
);
code = code.replace(
  "ABSTRACTED DNA",
  "DE-IDENTIFIED DNA"
);
code = code.replace(
  "ABSTRACTED DNA",
  "DE-IDENTIFIED DNA"
);

code = code.replace(
  "The THEME and EMOTION of these new lyrics MUST be based entirely on the abstracted patterns above.",
  "The THEME and EMOTION of these new lyrics MUST be based entirely on the de-identified DNA above. Use highly concrete, tangible nouns and physical actions. Avoid abstract poetry."
);

fs.writeFileSync('src/services/prompts.ts', code);
