const fs = require('fs');
let code = fs.readFileSync('src/services/analysis.ts', 'utf8');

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

fs.writeFileSync('src/services/analysis.ts', code);
