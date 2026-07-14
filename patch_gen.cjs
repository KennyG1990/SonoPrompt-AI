const fs = require('fs');

function replaceAll(file) {
  let code = fs.readFileSync(file, 'utf8');

  // Update generateLyrics signature
  code = code.replace(
    "abstractionMode: 'abstract' | 'grounded' = 'abstract',\n  config: AIConfig = { provider: 'gemini' }",
    "abstractionMode: 'abstract' | 'grounded' = 'abstract',\n  abstractionLevel: number = 10,\n  config: AIConfig = { provider: 'gemini' }"
  );

  // Update analyzeAndGenerateStudioTrack signature
  code = code.replace(
    "export async function analyzeAndGenerateStudioTrack(song: SongInput, abstractionMode: 'abstract' | 'grounded' = 'abstract', config: AIConfig = { provider: 'gemini' }): Promise",
    "export async function analyzeAndGenerateStudioTrack(song: SongInput, abstractionMode: 'abstract' | 'grounded' = 'abstract', abstractionLevel: number = 10, config: AIConfig = { provider: 'gemini' }): Promise"
  );

  // Update ABSTRACTION LIMIT
  code = code.replace(
    "ABSTRACTION LIMIT: Keep abstraction below 10%.",
    "ABSTRACTION LIMIT: Keep abstraction below ${abstractionLevel}%."
  );

  code = code.replace(
    "Keep abstraction below 10%.",
    "Keep abstraction below ${abstractionLevel}%."
  );
  
  fs.writeFileSync(file, code);
}

replaceAll('src/services/generation.ts');
replaceAll('src/services/prompts.ts');
