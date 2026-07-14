const fs = require('fs');
const code = fs.readFileSync('dist/assets/index-CsUHbSZP.js', 'utf8');

// The function EF() starts around index 769151.
// Let's search for "us" or look for definitions of variables of functions before it.
const start = Math.max(0, 769151 - 6000);
const end = Math.min(code.length, 769151 + 3000);
fs.writeFileSync('vicinity_EF.txt', code.slice(start, end));
console.log('Saved vicinity of EF to vicinity_EF.txt');
