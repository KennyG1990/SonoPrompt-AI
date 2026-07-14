const fs = require('fs');
let code = fs.readFileSync('src/hooks/useAppState.tsx', 'utf8');

code = code.replace(
  "const abstracted = await abstractProfileFields(extractedProfile, currentAIConfig);",
  "const abstracted = await abstractProfileFields(extractedProfile, abstractionMode, currentAIConfig);"
);

// Add export of abstractionMode to returned object
code = code.replace(
  "instrumentalPacing,\n    setInstrumentalPacing",
  "instrumentalPacing,\n    setInstrumentalPacing,\n    abstractionMode,\n    setAbstractionMode"
);

fs.writeFileSync('src/hooks/useAppState.tsx', code);
