const fs = require('fs');
const code = fs.readFileSync('snippet_booth.txt', 'utf8');

console.log('Snippet length:', code.length);

// Let's search for some characteristic strings from the booth UI:
const terms = ['isBoothMode', 'AnimatePresence', 'Mic', 'vocalAudioUrl', 'vocalStream', 'customVocalTime', 'tap-tempo', 'boothBpm'];
for (const term of terms) {
  let pos = 0;
  const indices = [];
  while ((pos = code.indexOf(term, pos)) !== -1) {
    indices.push(pos);
    pos += term.length;
  }
  console.log(`Term "${term}" found at indices:`, indices);
}
