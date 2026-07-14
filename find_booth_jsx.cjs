const fs = require('fs');
const code = fs.readFileSync('dist/assets/index-CsUHbSZP.js', 'utf8');

const target = 'booth-lyrics-container';
const idx = code.indexOf(target);
if (idx !== -1) {
  console.log(`Found ${target} at ${idx}`);
  const start = Math.max(0, idx - 12000);
  const end = Math.min(code.length, idx + 12000);
  fs.writeFileSync('extracted_booth.txt', code.slice(start, end));
  console.log('Saved 24,000 characters of context to extracted_booth.txt');
} else {
  console.log('Target not found');
}
