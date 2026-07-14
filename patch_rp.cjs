const fs = require('fs');
let code = fs.readFileSync('src/components/ResultPanel.tsx', 'utf8');

code = code.replace(
  "instrumentalPacing, setInstrumentalPacing, abstractionMode, setAbstractionMode\n  } = state;",
  "instrumentalPacing, setInstrumentalPacing, abstractionMode, setAbstractionMode, abstractionLevel, setAbstractionLevel\n  } = state;"
);

code = code.replace(
  "abstractionMode={abstractionMode}\n                      setAbstractionMode={setAbstractionMode}",
  "abstractionMode={abstractionMode}\n                      setAbstractionMode={setAbstractionMode}\n                      abstractionLevel={abstractionLevel}\n                      setAbstractionLevel={setAbstractionLevel}"
);

fs.writeFileSync('src/components/ResultPanel.tsx', code);
