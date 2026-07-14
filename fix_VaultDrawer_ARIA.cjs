const fs = require('fs');
let code = fs.readFileSync('src/components/VaultDrawer.tsx', 'utf8');

code = code.replace("<button\n            onClick={onClose}", "<button\n            aria-label=\"Close Tape Vault\"\n            onClick={onClose}");
code = code.replace("<button\n              onClick={handleSaveProject}", "<button\n              aria-label=\"Save Project\"\n              onClick={handleSaveProject}");
code = code.replace("<button\n                      onClick={(e) => handleDeleteProject(p.id, e)}", "<button\n                      aria-label=\"Delete Project\"\n                      onClick={(e) => handleDeleteProject(p.id, e)}");

fs.writeFileSync('src/components/VaultDrawer.tsx', code);
