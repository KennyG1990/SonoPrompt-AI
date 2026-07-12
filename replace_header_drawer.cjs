const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const headerStart = content.indexOf('{/* Header */}');
const headerEnd = content.indexOf('</header>');

if (headerStart !== -1 && headerEnd !== -1) {
  content = content.slice(0, headerStart) + `<Header onReset={handleReset} onOpenVault={() => setIsProjectDrawerOpen(true)} onOpenSettings={() => setIsSettingsOpen(true)} />\n` + content.slice(headerEnd + '</header>'.length);
}

fs.writeFileSync('src/App.tsx', content);
