const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const inputStart = content.indexOf('{/* Input Section */}');
const mainEnd = content.indexOf('</main>');

// Remove everything between Input Section and mainEnd and replace with InputPanel and ResultPanel
const codeToReplace = content.slice(inputStart, mainEnd);
content = content.replace(codeToReplace, `
          <InputPanel />
          <ResultPanel />
        </div>
      `);

// Import InputPanel and ResultPanel
const imports = `import InputPanel from './components/InputPanel';
import ResultPanel from './components/ResultPanel';`;
content = content.replace("import StudioBooth from './components/StudioBooth';", "import StudioBooth from './components/StudioBooth';\n" + imports);

fs.writeFileSync('src/App.tsx', content);
