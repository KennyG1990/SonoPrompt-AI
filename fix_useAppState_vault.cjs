const fs = require('fs');
let code = fs.readFileSync('src/hooks/useAppState.tsx', 'utf8');

// 1. Add import
code = code.replace("import { useAIConfig } from './useAIConfig';", "import { useAIConfig } from './useAIConfig';\nimport { useProjectVault } from './useProjectVault';");

// 2. Destructure inside hook
code = code.replace("const aiConfigState = useAIConfig();", "const aiConfigState = useAIConfig();\n  const vaultState = useProjectVault();\n  const { dawProjects, setDawProjects, activeProjectId, setActiveProjectId, saveProjectName, setSaveProjectName, isProjectDrawerOpen, setIsProjectDrawerOpen } = vaultState;");

// 3. Remove state declarations
code = code.replace(/const \[dawProjects, setDawProjects\] = useState<any\[\]>\(\[\]\);\n/g, '');
code = code.replace(/const \[activeProjectId, setActiveProjectId\] = useState<string \| null>\(null\);\n/g, '');
code = code.replace(/const \[saveProjectName, setSaveProjectName\] = useState\(''\);\n/g, '');
code = code.replace(/const \[isProjectDrawerOpen, setIsProjectDrawerOpen\] = useState\(false\);\n/g, '');

// 4. Remove localStorage load logic
code = code.replace(/const savedProjects = localStorage\.getItem\('daw-projects'\);[\s\S]*?console\.error\('Failed to load projects', e\);\n\s+\}\n\s+\}\n/g, '');

// 5. Remove localStorage save logic
code = code.replace(/useEffect\(\(\) => \{\n\s+localStorage\.setItem\('daw-projects', JSON\.stringify\(dawProjects\)\);\n\s+\}, \[dawProjects\]\);\n/g, '');

fs.writeFileSync('src/hooks/useAppState.tsx', code);
