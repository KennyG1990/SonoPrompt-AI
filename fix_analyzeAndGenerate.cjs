const fs = require('fs');

function fix(file) {
  let code = fs.readFileSync(file, 'utf8');
  code = code.replace(
    "export async function analyzeAndGenerateStudioTrack(song: SongInput, config: AIConfig = { provider: 'gemini' }): Promise<{ title: string, prompt: string, styleTags: string, lyrics: string, analysis: string, meaning: string, visualPrompt?: string }> {",
    "export async function analyzeAndGenerateStudioTrack(song: SongInput, abstractionMode: 'abstract' | 'grounded' = 'abstract', config: AIConfig = { provider: 'gemini' }): Promise<{ title: string, prompt: string, styleTags: string, lyrics: string, analysis: string, meaning: string, visualPrompt?: string }> {"
  );
  fs.writeFileSync(file, code);
}

fix('src/services/generation.ts');
fix('src/services/prompts.ts');
