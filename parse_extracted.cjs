const fs = require('fs');
const text = fs.readFileSync('extracted_booth.txt', 'utf8');

// The booth-lyrics-container is at index 12000 in extracted_booth.txt.
// Let's print out lines of code in a range of 8000 characters around it, formatted slightly.
const target = 'booth-lyrics-container';
const idx = text.indexOf(target);
console.log('Target found at local index:', idx);

const snippet = text.slice(idx - 6000, idx + 8000);
fs.writeFileSync('snippet_booth.txt', snippet);
console.log('Saved snippet to snippet_booth.txt');
