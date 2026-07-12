const fs = require('fs');

const content = fs.readFileSync('src/services/geminiService.ts', 'utf8');
const lines = content.split('\n');

const extLines = [
  'import { ai, withRetry, extractJson, safeJsonParse, getFileBase64, resolveSongMetadata, callOpenRouter } from "./api";',
  'import { SongInput, AnalysisResult, AIConfig, ExtractedProfile } from "./types";',
];

// ANALYSIS_PROMPT_CORE (356 to 406)
extLines.push(...lines.slice(355, 406));

// analyzeAudioFile (533 to 577)
extLines.push(...lines.slice(533, 577));

// detectLyricsAndAnalyzeDNA (651 to 734)
extLines.push(...lines.slice(650, 734));

// analyzeSongLink (735 to 809)
extLines.push(...lines.slice(735, 809));

fs.writeFileSync('src/services/extraction.ts', extLines.join('\n'));
