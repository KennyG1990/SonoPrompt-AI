const fs = require('fs');
let code = fs.readFileSync('src/hooks/useAppState.tsx', 'utf8');

code = code.replace(
  "const [abstractionMode, setAbstractionMode] = useState<'abstract' | 'grounded'>('abstract');",
  "const [abstractionMode, setAbstractionMode] = useState<'abstract' | 'grounded'>('abstract');\n  const [abstractionLevel, setAbstractionLevel] = useState(10);"
);

code = code.replace(
  "instrumentalPacing,\n      abstractionMode\n    }));",
  "instrumentalPacing,\n      abstractionMode,\n      abstractionLevel\n    }));"
);

code = code.replace(
  "instrumentalPacing, abstractionMode]);",
  "instrumentalPacing, abstractionMode, abstractionLevel]);"
);

code = code.replace(
  "instrumentalPacing,\n          abstractionMode,\n          currentAIConfig\n        );",
  "instrumentalPacing,\n          abstractionMode,\n          abstractionLevel,\n          currentAIConfig\n        );"
);

code = code.replace(
  "abstractionMode,\n    setAbstractionMode,",
  "abstractionMode,\n    setAbstractionMode,\n    abstractionLevel,\n    setAbstractionLevel,"
);

fs.writeFileSync('src/hooks/useAppState.tsx', code);
