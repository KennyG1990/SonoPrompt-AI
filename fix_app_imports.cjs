const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

// The original import might have had lots of things. We'll just replace the whole import block with what's needed.
content = content.replace(/import { Music, Mic2.*? from 'lucide-react';/, "import { Sparkles, GitCompare, LayoutDashboard, Radio } from 'lucide-react';");

fs.writeFileSync('src/App.tsx', content);
