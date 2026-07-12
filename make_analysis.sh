echo 'import { ai, withRetry, extractJson, safeJsonParse, getFileBase64, resolveSongMetadata, callOpenRouter } from "./api";' > src/services/analysis.ts
echo 'import { SongInput, AIConfig, ExtractedProfile } from "./types";' >> src/services/analysis.ts
sed -n '579,649p' src/services/geminiService.ts >> src/services/analysis.ts
sed -n '810,886p' src/services/geminiService.ts >> src/services/analysis.ts
