echo 'import { ai, withRetry, extractJson, safeJsonParse, getFileBase64, resolveSongMetadata, callOpenRouter } from "./api";' > src/services/extraction.ts
echo 'import { SongInput, AnalysisResult, AIConfig, ExtractedProfile } from "./types";' >> src/services/extraction.ts
sed -n '356,406p' src/services/geminiService.ts >> src/services/extraction.ts
sed -n '536,577p' src/services/geminiService.ts >> src/services/extraction.ts
sed -n '651,734p' src/services/geminiService.ts >> src/services/extraction.ts
sed -n '736,808p' src/services/geminiService.ts >> src/services/extraction.ts
