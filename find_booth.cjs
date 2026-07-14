const fs = require('fs');
const code = fs.readFileSync('dist/assets/index-CsUHbSZP.js', 'utf8');

// Let's search for keywords that would appear in the StudioBooth component
// and print the surrounding characters.
const keywords = ['isBoothMode', 'StudioBooth', 'booth-beat-indicator', 'booth-lyrics-container'];

for (const kw of keywords) {
  let idx = 0;
  while ((idx = code.indexOf(kw, idx)) !== -1) {
    console.log(`=== FOUND KEYWORD: ${kw} at index ${idx} ===`);
    const start = Math.max(0, idx - 1000);
    const end = Math.min(code.length, idx + 2000);
    console.log(code.slice(start, end));
    console.log('\n----------------------------------------\n');
    idx += kw.length;
  }
}
