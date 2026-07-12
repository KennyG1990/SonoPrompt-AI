const fs = require('fs');

const content = fs.readFileSync('src/services/geminiService.ts', 'utf8');
const lines = content.split('\n');

const genLines = [
  'import { ai, withRetry, extractJson, safeJsonParse, callOpenRouter, getFileBase64, resolveSongMetadata } from "./api";',
  'import { SongInput, AIConfig, ExtractedProfile, LyricSegment, LyricsGenerationResult } from "./types";',
];

// generateLyrics (900 to 1079)
genLines.push(...lines.slice(900, 1079));

// analyzeAndGenerateStudioTrack (1080 to 1256)
genLines.push(...lines.slice(1079, 1256));

// rewriteLyricSegment (1257 to 1372)
genLines.push(...lines.slice(1256, 1372));

// ghostwriteNextLine (1373 to 1425)
genLines.push(...lines.slice(1372, 1425));

// suggestSongTitle (1426 to 1488)
genLines.push(...lines.slice(1425, 1488));

// translateLyrics (1489 to 1521)
genLines.push(...lines.slice(1488, 1521));

// generateMoodVisual (1522 to 1567)
genLines.push(...lines.slice(1521, 1567));

fs.writeFileSync('src/services/generation.ts', genLines.join('\n'));
