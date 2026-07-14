const fs = require('fs');
let code = fs.readFileSync('src/components/AnalyzeResultView.tsx', 'utf8');

if (!code.includes("abstractionMode: 'abstract' | 'grounded';")) {
  code = code.replace(
    "onDeployToStudio: () => void;\n}",
    "onDeployToStudio: () => void;\n  abstractionMode: 'abstract' | 'grounded';\n  setAbstractionMode: (val: 'abstract' | 'grounded') => void;\n}"
  );
}

if (!code.includes("abstractionMode,")) {
  code = code.replace(
    "onDeployToStudio,\n}: AnalyzeResultViewProps)",
    "onDeployToStudio,\n  abstractionMode,\n  setAbstractionMode,\n}: AnalyzeResultViewProps)"
  );
}

fs.writeFileSync('src/components/AnalyzeResultView.tsx', code);
