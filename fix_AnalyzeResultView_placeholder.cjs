const fs = require('fs');
let code = fs.readFileSync('src/components/AnalyzeResultView.tsx', 'utf8');

code = code.replace(
  "placeholder=\"How should I rewrite? (e.g. 'Make it more abstract', 'Add slant rhymes')\"",
  "placeholder=\"How should I rewrite? (e.g. 'Make it more grounded', 'Add slant rhymes')\""
);

fs.writeFileSync('src/components/AnalyzeResultView.tsx', code);
