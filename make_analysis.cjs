const fs = require('fs');

const content = fs.readFileSync('src/services/geminiService.ts', 'utf8');
const lines = content.split('\n');

const anaLines = [
  'import { ai, withRetry, extractJson, safeJsonParse, getFileBase64, resolveSongMetadata, callOpenRouter } from "./api";',
  'import { SongInput, AIConfig, ExtractedProfile } from "./types";',
];

// compareSongs (578 to 650)
anaLines.push(...lines.slice(578, 650));

// abstractProfileFields (810 to 887)
anaLines.push(...lines.slice(810, 887));

fs.writeFileSync('src/services/analysis.ts', anaLines.join('\n'));
