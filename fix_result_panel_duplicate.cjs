const fs = require('fs');
let content = fs.readFileSync('src/components/ResultPanel.tsx', 'utf8');

content = content.replace(/activeTab,\s*isAnalyzing,\s*generatedLyrics,\s*result,\s*activeTab,\s*isAnalyzing,\s*generatedLyrics,\s*result,/, 'activeTab, isAnalyzing, generatedLyrics, result,');

fs.writeFileSync('src/components/ResultPanel.tsx', content);
