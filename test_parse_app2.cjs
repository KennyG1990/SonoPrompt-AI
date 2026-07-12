const fs = require('fs');
const content = fs.readFileSync('src/App.tsx', 'utf8');

const resultStart = content.indexOf('{/* Result Section */}');
const mainEnd = content.indexOf('</main>');

console.log(content.slice(resultStart, resultStart + 300));
console.log('-----');
console.log(content.slice(mainEnd - 200, mainEnd));
