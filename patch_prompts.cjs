const fs = require('fs');
let code = fs.readFileSync('src/services/prompts.ts', 'utf8');

code = code.replace(
  "export async function abstractProfileFields(profile: ExtractedProfile, config: AIConfig = { provider: 'gemini' }): Promise<ExtractedProfile> {",
  "export async function abstractProfileFields(profile: ExtractedProfile, abstractionMode: 'abstract' | 'grounded' = 'abstract', config: AIConfig = { provider: 'gemini' }): Promise<ExtractedProfile> {"
);

code = code.replace(
  "Your task is to rewrite each field as an abstract pattern that captures the underlying FUNCTION of the detail (its emotional or structural purpose), but not its surface manifestation.",
  "${abstractionMode === 'grounded' ? 'Your task is to rewrite each field as a NEW, CONCRETE, and GROUNDED detail that captures the underlying FUNCTION of the original (its emotional or structural purpose), but completely changes the specific surface imagery. Do NOT make it abstract; make it a tangible, physical replacement.' : 'Your task is to rewrite each field as an abstract pattern that captures the underlying FUNCTION of the detail (its emotional or structural purpose), but not its surface manifestation.'}"
);

code = code.replace(
  "1. HARD LENGTH LIMIT: Each abstracted field MUST be between 3 and 8 words.",
  "${abstractionMode === 'grounded' ? '1. HARD LENGTH LIMIT: Each field MUST be between 3 and 8 words.' : '1. HARD LENGTH LIMIT: Each abstracted field MUST be between 3 and 8 words.'}"
);

code = code.replace(
  'A radial kinetic rupture into a state of unresisted descent" (Too abstract/Forbidden words)',
  '${abstractionMode === \'grounded\' ? \'A radial kinetic rupture into a state of unresisted descent" (Too abstract)\' : \'A radial kinetic rupture into a state of unresisted descent" (Too abstract/Forbidden words)\'}'
);

code = code.replace(
  "instrumentalPacing?: string,\n  config: AIConfig = { provider: 'gemini' }",
  "instrumentalPacing?: string,\n  abstractionMode: 'abstract' | 'grounded' = 'abstract',\n  config: AIConfig = { provider: 'gemini' }"
);

code = code.replace(
  "const abstractedProfile = await abstractProfileFields(initialAnalysis.profile, config);",
  "const abstractedProfile = await abstractProfileFields(initialAnalysis.profile, abstractionMode, config);"
);

code = code.replace(
  "Instead, use the abstract patterns provided.",
  "${abstractionMode === 'grounded' ? 'Instead, write a grounded, concrete story based on the provided DE-IDENTIFIED DNA.' : 'Instead, use the abstract patterns provided.'}"
);

code = code.replace(
  /ABSTRACTED DNA/g,
  "${abstractionMode === 'grounded' ? 'DE-IDENTIFIED DNA' : 'ABSTRACTED DNA'}"
);

code = code.replace(
  "The THEME and EMOTION of these new lyrics MUST be based entirely on the abstracted patterns above.",
  "${abstractionMode === 'grounded' ? 'The THEME and EMOTION of these new lyrics MUST be based entirely on the de-identified DNA above. Use highly concrete, tangible nouns and physical actions. Avoid abstract poetry.' : 'The THEME and EMOTION of these new lyrics MUST be based entirely on the abstracted patterns above.'}"
);

fs.writeFileSync('src/services/prompts.ts', code);
