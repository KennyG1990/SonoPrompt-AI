const fs = require('fs');
let code = fs.readFileSync('src/components/ResultPanel.tsx', 'utf8');

code = code.replace(
  "instrumentalPacing, setInstrumentalPacing\n  } = state;",
  "instrumentalPacing, setInstrumentalPacing, abstractionMode, setAbstractionMode\n  } = state;"
);

code = code.replace(
  "instrumentalPacing={instrumentalPacing}\n                      setInstrumentalPacing={setInstrumentalPacing}",
  "instrumentalPacing={instrumentalPacing}\n                      setInstrumentalPacing={setInstrumentalPacing}\n                      abstractionMode={abstractionMode}\n                      setAbstractionMode={setAbstractionMode}"
);

fs.writeFileSync('src/components/ResultPanel.tsx', code);
