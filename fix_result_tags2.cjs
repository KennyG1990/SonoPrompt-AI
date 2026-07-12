const fs = require('fs');
let str = fs.readFileSync('src/components/ResultPanel.tsx', 'utf8');

str = str.replace("    </>", "          </div>\n    </>");
fs.writeFileSync('src/components/ResultPanel.tsx', str);
