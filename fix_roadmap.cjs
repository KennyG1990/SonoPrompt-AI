const fs = require('fs');
let content = fs.readFileSync('ROADMAP.md', 'utf8');

content = content.replace(/4\. \*\*\[Medium\] Backend Stability:\*\* Improve error handling for the YouTube download endpoints in `server\.ts` \(currently reliant on fragile scraping libraries\)\./, '4. **✅ [Medium] Backend Stability:** Improved error handling for the YouTube download endpoints in `server.ts` by collecting and logging errors from all attempts.');

fs.writeFileSync('ROADMAP.md', content);
