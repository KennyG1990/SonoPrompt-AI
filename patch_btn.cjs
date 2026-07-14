const fs = require('fs');
let code = fs.readFileSync('src/components/AnalyzeResultView.tsx', 'utf8');

code = code.replace(
  "{isAbstracting ? <Loader2 className=\"w-2.5 h-2.5 animate-spin\" /> : 'Abstract Pass'}",
  "{isAbstracting ? <Loader2 className=\"w-2.5 h-2.5 animate-spin\" /> : (abstractionMode === 'grounded' ? 'De-Identify DNA Pass' : 'Abstract Pass')}"
);

fs.writeFileSync('src/components/AnalyzeResultView.tsx', code);
