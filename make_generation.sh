echo 'import { ai, withRetry, extractJson, safeJsonParse, callOpenRouter, getFileBase64, resolveSongMetadata } from "./api";' > src/services/generation.ts
echo 'import { SongInput, AIConfig, AnalysisResult, ExtractedProfile, LyricSegment, LyricsGenerationResult } from "./types";' >> src/services/generation.ts
echo 'import { analyzeAudioFile, analyzeSongLink } from "./extraction";' >> src/services/generation.ts
echo 'import { abstractProfileFields } from "./analysis";' >> src/services/generation.ts
sed -n '901,1079p' src/services/geminiService.ts >> src/services/generation.ts
sed -n '1080,1256p' src/services/geminiService.ts >> src/services/generation.ts
sed -n '1257,1372p' src/services/geminiService.ts >> src/services/generation.ts
sed -n '1373,1425p' src/services/geminiService.ts >> src/services/generation.ts
sed -n '1426,1488p' src/services/geminiService.ts >> src/services/generation.ts
sed -n '1489,1521p' src/services/geminiService.ts >> src/services/generation.ts
sed -n '1522,1567p' src/services/geminiService.ts >> src/services/generation.ts
