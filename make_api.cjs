const fs = require('fs');

const content = fs.readFileSync('src/services/geminiService.ts', 'utf8');
const lines = content.split('\n');

const apiLines = [
  'import { GoogleGenAI, Type } from "@google/genai";',
  'import { AIConfig } from "./types";',
];

// Add lines 4 to 212
apiLines.push(...lines.slice(3, 212));

// Add callOpenRouter (lines 255 to 301)
apiLines.push(...lines.slice(254, 301));
apiLines.push('export { callOpenRouter };');

// Add getFileBase64 and resolveSongMetadata (lines 302 to 354)
apiLines.push(...lines.slice(302, 354));
apiLines.push('export { getFileBase64, resolveSongMetadata };');

// Add extractJson, sanitizeJson, safeJsonParse (lines 408 to 531)
apiLines.push(...lines.slice(407, 531));
apiLines.push('export { ai, withRetry, extractJson, sanitizeJson, safeJsonParse };');

fs.writeFileSync('src/services/api.ts', apiLines.join('\n'));
