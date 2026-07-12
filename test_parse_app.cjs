const fs = require('fs');
const content = fs.readFileSync('src/App.tsx', 'utf8');

const inputStart = content.indexOf('{/* Input Section */}');
const resultStart = content.indexOf('{/* Result Section */}');
const mainEnd = content.indexOf('</main>');

console.log({
  inputStart,
  resultStart,
  mainEnd
});
