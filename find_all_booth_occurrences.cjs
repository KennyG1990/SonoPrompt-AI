const fs = require('fs');
const code = fs.readFileSync('extracted_booth.txt', 'utf8');

const keywords = ['booth-beat-indicator', 'booth-lyrics-scroller', 'booth-lyrics-container', 'isBoothMode'];
for (const kw of keywords) {
  let idx = 0;
  let count = 0;
  while ((idx = code.indexOf(kw, idx)) !== -1) {
    count++;
    console.log(`Keyword "${kw}" found at index:`, idx);
    console.log(code.slice(Math.max(0, idx - 200), Math.min(code.length, idx + 400)));
    console.log('-----------------------------\n');
    idx += kw.length;
  }
}
