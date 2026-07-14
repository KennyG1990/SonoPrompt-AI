import { ai, withRetry, extractJson, safeJsonParse, getFileBase64, resolveSongMetadata, callOpenRouter } from "./api";
import { SongInput, AIConfig, ExtractedProfile } from "./types";
export async function compareSongs(song1: SongInput, song2: SongInput, config: AIConfig = { provider: 'gemini' }): Promise<string> {
  const parts: any[] = [];
  
  let promptText = `You are an expert musicologist and AI music prompt engineer. Compare these two songs:\n\n`;

  let hasFile = false;

  if (song1.type === 'link') {
    const meta1 = await resolveSongMetadata(song1.link);
    promptText += `Song 1 (Target): "${song1.link}" ${meta1}\n`;
  } else {
    hasFile = true;
    promptText += `Song 1 (Target): [Audio File Provided]\n`;
    const base64Data = await getFileBase64(song1.file);
    parts.push({
      inlineData: {
        mimeType: song1.file.type,
        data: base64Data,
      },
    });
  }

  if (song2.type === 'link') {
    const meta2 = await resolveSongMetadata(song2.link);
    promptText += `Song 2 (Current): "${song2.link}" ${meta2}\n\n`;
  } else {
    hasFile = true;
    promptText += `Song 2 (Current): [Audio File Provided]\n\n`;
    const base64Data = await getFileBase64(song2.file);
    parts.push({
      inlineData: {
        mimeType: song2.file.type,
        data: base64Data,
      },
    });
  }

  promptText += `CRITICAL INSTRUCTION: If a URL (like a YouTube or Spotify link) is provided for either song, use the SYSTEM METADATA RESOLUTION tag if present to identify the song. Base your analysis completely on the real-world song identified. DO NOT guess or hallucinate the song based purely on the URL string.

Provide a detailed comparison of their musical DNA, focusing on what is missing or different in Song 2 compared to Song 1. Include:
1. **Genre & Vibe Differences**: How do the core genres and overall moods differ?
2. **Tempo & Rhythm Variations**: Are there differences in BPM, groove, or rhythmic feel?
3. **Musical Structure**: How do the song structures (verse/chorus progression, bridge, intro/outro) compare?
4. **Instrumentation Gaps**: What key instruments, synths, or production elements are present in Song 1 but missing or different in Song 2?
5. **Vocal & Melodic Contrasts**: How do the vocal styles, delivery, and melodic structures compare?
6. **Production & Mix**: How does the production quality (e.g., lo-fi vs. polished, spatial width) differ?

Finally, provide a highly optimized **"Delta" Music Generator Prompt** (for tools like Suno or Udio). This prompt should describe exactly what needs to be *added* or *changed* in Song 2 to make it sound like it belongs on the same album as Song 1.`;

  if (config.provider === 'openrouter' && !hasFile) {
    return await callOpenRouter(promptText, config, 'analysis');
  }

  if (hasFile && config.provider === 'openrouter') {
    console.warn("OpenRouter currently lacks audio passing through our proxy. Falling back to native Gemini to analyze the physical file.");
  }

  parts.push({ text: promptText });

  const response = await withRetry(() => ai.models.generateContent({ _config: config, 
    model: "gemini-3.5-flash",
    contents: { parts },
    config: {
      tools: [
        { googleSearch: {} },
      ],
    },
  }));

  return response.text || "No comparison generated.";
}
/**
 * Abstraction Pass: Rewrites concrete DNA fields as abstract patterns.
 */
export async function abstractProfileFields(profile: ExtractedProfile, abstractionMode: 'abstract' | 'grounded' = 'abstract', config: AIConfig = { provider: 'gemini' }): Promise<ExtractedProfile> {
  const prompt = `You are an expert musicologist and creative director. 
You are given concrete details extracted from a reference song's Creative DNA.
${abstractionMode === 'grounded' ? 'Your task is to rewrite each field as a NEW, CONCRETE, and GROUNDED detail that captures the underlying FUNCTION of the original (its emotional or structural purpose), but completely changes the specific surface imagery. Do NOT make it abstract; make it a tangible, physical replacement.' : 'Your task is to rewrite each field as an abstract pattern that captures the underlying FUNCTION of the detail (its emotional or structural purpose), but not its surface manifestation.'}

STRICT CONSTRAINTS:
${abstractionMode === 'grounded' ? '1. HARD LENGTH LIMIT: Each field MUST be between 3 and 8 words.' : '1. HARD LENGTH LIMIT: Each abstracted field MUST be between 3 and 8 words.'}
2. PLAIN STRUCTURAL ENGLISH: Use the register of a producer giving direction. Avoid poetic, flowery, or pseudo-technical jargon.
3. FORBIDDEN VOCABULARY: Do NOT use these words: shimmering, crystalline, synthetic, luminescent, liminal, kinetic, entropic, refracted, conductive, particulate, gravitational, hardened, decelerated, vertical, radial, viscous, ethereal, pulse, resonance, frequency.
4. NO LEAKS: The output must NOT reference any specific common noun, proper noun, location, or object from the original (e.g., no "cars", "streets", "coffee", "jackets").
5. FIVE-SONG TEST: For each field, verify that a skilled lyricist could write five DIFFERENT songs from that field using totally different surface imagery. If it's too specific, rewrite it shorter.
6. REGISTER CHECK: If it sounds like poetry, science fiction, or a physics textbook, it is WRONG. Keep it as plain as a work order.

EXAMPLES:
- Vocal Persona:
  - WRONG: "A processed, crystalline suspension of air pushed through synthetic vulnerability" (Too ornate/Forbidden words)
  - CORRECT: "Close-mic breathy delivery with low-fidelity distortion" (7 words)
- Physical Motif:
  - WRONG: "The entropic drift of a fading particulate ghost into the void" (Too poetic/Forbidden words)
  - CORRECT: "Metal surfaces catching and reflecting sharp light" (7 words)
- Environment:
  - WRONG: "Luminescence in shortest wavelengths refracted through fluid conductivity" (Too technical/Forbidden words)
  - CORRECT: "Enclosed sterile room with cold metallic surfaces" (7 words)
- Chorus Behavior:
  - WRONG: "${abstractionMode === 'grounded' ? 'A radial kinetic rupture into a state of unresisted descent" (Too abstract)' : 'A radial kinetic rupture into a state of unresisted descent" (Too abstract/Forbidden words)'}
  - CORRECT: "Brief high-energy explosion of rhythmic vocal stabs" (7 words)

INPUT DNA:
${JSON.stringify({
  vocalPersona: profile.vocalPersona,
  emotionalTone: profile.emotionalTone,
  relationshipDynamic: profile.relationshipDynamic,
  lyricalDensity: profile.lyricalDensity,
  environment: profile.environment,
  sensoryPalette: profile.sensoryPalette,
  physicalMotif: profile.physicalMotif,
  chorusBehavior: profile.chorusBehavior,
  lyricalTheme: profile.lyricalTheme
}, null, 2)}

SELF-CHECK BEFORE OUTPUT:
- Word count: 3-8 words per field?
- No forbidden words?
- No original nouns?
- Functional producer-style tone?

Return ONLY the JSON object with the same keys as the input.`;

  if (config.provider === 'openrouter') {
    const text = await callOpenRouter(prompt, config, 'analysis');
    try {
      const jsonStr = extractJson(text || "{}");
      const parsed = safeJsonParse(jsonStr);
      return { ...profile, ...parsed };
    } catch (e) {
      console.error("OpenRouter abstraction failed", e);
      return profile;
    }
  }

  try {
    const response = await withRetry(() => ai.models.generateContent({ _config: config, 
      model: "gemini-3.5-flash",
      contents: { parts: [{ text: prompt }] },
    }));

    const jsonStr = extractJson(response.text || "{}");
    const parsed = safeJsonParse(jsonStr);
    return { ...profile, ...parsed };
  } catch (e) {
    console.error("Gemini abstraction parse failed", e);
    return profile;
  }
}
