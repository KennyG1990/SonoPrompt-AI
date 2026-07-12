const fs = require('fs');

// Fix InputPanel
let inputContent = fs.readFileSync('src/components/InputPanel.tsx', 'utf8');
inputContent = inputContent.replace(
  "import { STYLE_LANES, CRAFT_LAYERS, HEAT_MODIFIERS } from '../services/geminiService';",
  "import { STYLE_LANES, CRAFT_LAYERS, HEAT_MODIFIERS } from '../constants/lyricsConfig';"
);
fs.writeFileSync('src/components/InputPanel.tsx', inputContent);

// Fix ResultPanel
// We sliced up to mainEnd, which was the closing tags of the grid container.
// Let's just manually fix ResultPanel.tsx by wrapping it properly.

let resultStr = fs.readFileSync('src/components/ResultPanel.tsx', 'utf8');

// Ensure that it's just the div and no unmatched </div>
resultStr = resultStr.replace(/<\/div>\s*$/, '');
resultStr = resultStr.replace(/<\/div>\s*$/, '');

const lines = resultStr.split('\\n');
console.log("Last lines of ResultPanel:");
console.log(lines.slice(-15).join('\\n'));
