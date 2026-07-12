const fs = require('fs');
let content = fs.readFileSync('src/main.tsx', 'utf8');

const importStr = "import { AppProvider } from './hooks/useAppState';\n";

if (!content.includes('AppProvider')) {
  content = content.replace("import App from './App.tsx';", importStr + "import App from './App.tsx';");
  content = content.replace("<App />", "<AppProvider>\n      <App />\n    </AppProvider>");
}

fs.writeFileSync('src/main.tsx', content);
