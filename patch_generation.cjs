const fs = require('fs');
let code = fs.readFileSync('src/services/generation.ts', 'utf8');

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

fs.writeFileSync('src/services/generation.ts', code);
