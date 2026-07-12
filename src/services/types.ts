export type SongInput = { type: 'file'; file: File } | { type: 'link'; link: string };

export interface SonicDNA {
  energy: number;
  rhythmicComplexity: number;
  emotionalDarkness: number;
  vocalClarity: number;
  productionPolish: number;
  seduction?: number;
  explicit?: number;
}

export interface ExtractedProfile {
  vocalPersona: string;
  emotionalTone: string;
  relationshipDynamic: string;
  lyricalDensity: string;
  environment?: string;
  sensoryPalette?: string;
  physicalMotif?: string;
  chorusBehavior?: string;
  sonicDNA?: SonicDNA;
  visualPrompt?: string;
  musicalPrompt?: string; // Long version (1000 chars)
  stylePrompt?: string;   // Short version (< 200 chars)
  lyricalTheme?: string;  // Detailed lyrical analysis/poem summary
}

export interface AnalysisResult {
  markdown: string;
  profile: ExtractedProfile;
}

export interface AIConfig {
  provider: 'gemini' | 'openrouter';
  geminiKey?: string;
  openRouterKey?: string;
  openRouterModel?: string; // Legacy fallback
  openRouterAnalysisModel?: string;
  openRouterCreativeModel?: string;
}

export type LyricSegment = {
  label: string;
  text: string;
  explanation?: string;
  transition?: string;
};

export interface LyricsGenerationResult {
  segments: LyricSegment[];
  prompt: string;
  excerpt?: string;
}
