const fs = require('fs');
let str = fs.readFileSync('src/components/ResultPanel.tsx', 'utf8');

// I need to properly close the div.
str = str.replace(/(\s*)<\/>(\s*)\);(\s*)}$/, '$1  </div>$1</>$2);$3}');
fs.writeFileSync('src/components/ResultPanel.tsx', str);
