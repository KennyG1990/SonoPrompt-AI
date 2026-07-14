const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(
  "abstractionMode,\n    setAbstractionMode,",
  "abstractionMode,\n    setAbstractionMode,\n    abstractionLevel,\n    setAbstractionLevel,"
);

code = code.replace(
  "abstractionMode={abstractionMode}\n              setAbstractionMode={setAbstractionMode}",
  "abstractionMode={abstractionMode}\n              setAbstractionMode={setAbstractionMode}\n              abstractionLevel={abstractionLevel}\n              setAbstractionLevel={setAbstractionLevel}"
);

fs.writeFileSync('src/App.tsx', code);
