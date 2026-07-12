import { ai, withRetry, extractJson, safeJsonParse, getFileBase64, resolveSongMetadata, callOpenRouter } from "./api";
import { SongInput, AnalysisResult, AIConfig, ExtractedProfile } from "./types";
const ANALYSIS_PROMPT_CORE = `You are a Senior Musicologist and technical Analyst. Your task is to provide a HIGH-ACCURACY analysis.

CRITICAL: ACCURACY OVER CREATIVITY. You MUST use your Google Search tool to verify the specifics of the actual track provided. 

GROUNDING ENFORCEMENT:
1. Do NOT guess the genre based on the Artist Name. Provocative or experimental names (e.g., "ORGAVSM") do NOT always imply experimental genres (e.g., "Hyperpop"). 
2. If the song is R&B/Soul, characterize it as such. 
3. If you cannot find verified information for a specific point (like BPM), provide a reasoned estimate but label it as [ESTIMATED]. 

DO NOT HALLUCINATE: If the song is a niche track and you cannot find verified audio descriptions or lyrics, you MUST state: "Detailed sonic data not verified for this specific track. Analysis is based on [Artist Name]'s general style and provided metadata."

Provide a comprehensive breakdown of its musical DNA, including:
1. **Genre & Sub-genres**: Be as specific as possible.
2. **Tempo & Rhythm**: BPM (approximate), time signature, groove, and rhythmic feel.
3. **Musical Structure**: Verse/chorus progression, bridge characteristics, intro/outro, and overall arrangement.
4. **Instrumentation**: Key instruments, synthesizers, drum machines, or acoustic elements.
5. **Vocal Style**: Timbre, delivery, effects (e.g., reverb, autotune), and emotional tone.
6. **Lyric Analysis**: A deep dive into the lyrical themes, word-tone, and metaphor usage. Explain the lyrics' narrative, emotional weight, and visceral impact to someone who hasn't heard them. Focus on the raw intent behind the words.
7. **Mood & Vibe**: The overall atmosphere and emotional resonance.
8. **Production Quality**: Lo-fi, polished, wall-of-sound, intimate, etc.

DYNAMIC VARIABLE GENERATION:
For the "profile" variables below, you MUST CHOOSE FRESHLY and INTERNALLY before writing. Do NOT default to "dimly lit room" or "intimate" unless the song absolutely demands it. Avoid clichés.
1. a distinct environment (be specific: rainy highway, neon-drenched arcade, silent desert, etc.)
2. a relationship dynamic with clear tension or risk
3. one dominant emotional flavor
4. one recurring physical motif
5. one sensory palette
6. one chorus behavior

PROMPT GENERATION:
1. Provide a highly optimized **Music Generator Prompt**. Include the general sonic summary and verbatim inclusions of your chosen Environment, Sensory Palette, Physical Motif, Chorus Behavior, Vocal Persona, and Emotional Tone.
2. Provide a **Style Prompt** optimized for Suno/Udio. This must be a comma-separated list of genres, moods, and key sonic descriptors.

CRITICAL INSTRUCTION FOR JSON: The "musicalPrompt" field in the JSON object MUST ONLY contain the optimized prompt text itself. It MUST NOT include any section headers, the full 8-point analysis, or any markdown formatting. It is a raw string for copy-pasting.

CRITICAL CONSTRAINT: The COMBINED total length of the "Music Generator Prompt" and the "Style Prompt" MUST be STRICTLY less than 1000 characters. Allocate space wisely, prioritizing the Music Generator Prompt for detail and the Style Prompt for concise tags.

CRITICAL RESPONSE FORMAT:
You MUST return your response as a strict JSON object with exactly two keys:
1. "markdown": A fully formatted markdown string containing your detailed 8-point musical analysis and both generator prompts.
2. "profile": A nested JSON object containing strictly the following string keys: 
   - "vocalPersona", "emotionalTone", "relationshipDynamic", "lyricalDensity", "environment", "sensoryPalette", "physicalMotif", "chorusBehavior", "musicalPrompt", "stylePrompt", "lyricalTheme" (Strings)
   - "sonicDNA": { "energy": 0-100, "rhythmicComplexity": 0-100, "emotionalDarkness": 0-100, "vocalClarity": 0-100, "productionPolish": 0-100, "seduction": 0-100, "explicit": 0-100 }
   - "visualPrompt": A descriptive 2nd-person prompt for an image generator. If the song is sensual, intimate, or "Sexy RnB", focus on a nocturnal, high-gloss, cinematic environment with heavy shadows, rich textures (silk, leather, skin), and atmospheric lighting (deep indigo, crimson). (no artist names, just vibes).

CRITICAL JSON HYGIENE: The output MUST be a single, valid JSON object. 
- All string values (especially the 'markdown' field) MUST have internal line breaks replaced with \\n (double backslash n).
- All internal double quotes in string values MUST be escaped as \\" (double backslash quote). 
- DO NOT use raw newlines inside string values.
- DO NOT truncate the response.`;
export async function analyzeAudioFile(file: File, config: AIConfig = { provider: 'gemini' }): Promise<AnalysisResult> {
  const base64Data = await getFileBase64(file);

  try {
    const response = await withRetry(() => ai.models.generateContent({ _config: config, 
      model: "gemini-3.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: base64Data,
            },
          },
          {
            text: ANALYSIS_PROMPT_CORE + "\n\nIMPORTANT: Return ONLY the JSON object. Do not include any conversational filler before or after the JSON.",
          },
        ],
      },
      config: {
        tools: [{ googleSearch: {} }],
        generationConfig: {
          responseMimeType: "application/json",
          maxOutputTokens: 8192
        }
      },
    }));

    const jsonStr = extractJson(response.text || "{}");
    const parsed = safeJsonParse(jsonStr);
    return {
      markdown: parsed.markdown || "Analysis failed.",
      profile: parsed.profile || { vocalPersona: "", emotionalTone: "", relationshipDynamic: "", lyricalDensity: "", environment: "", sensoryPalette: "", physicalMotif: "", chorusBehavior: "", musicalPrompt: "", stylePrompt: "" }
    };
  } catch (e) {
    console.error("Critical analysis failure or Gemini error:", e);
    return { 
      markdown: `### Analysis Unavailable\n\nThe AI analysis service encountered a temporary error. Please try again soon.\n\nError details: ${e instanceof Error ? e.message : 'Unknown internal error'}`, 
      profile: { vocalPersona: "Unknown", emotionalTone: "Unknown", relationshipDynamic: "Unknown", lyricalDensity: "Unknown", environment: "Cloudy Studio", sensoryPalette: "Neutral", physicalMotif: "None", chorusBehavior: "Standard", musicalPrompt: "", stylePrompt: "" } 
    };
  }
}
export async function detectLyricsAndAnalyzeDNA(
  song: SongInput, 
  config: AIConfig = { provider: 'gemini' }
): Promise<{ lyrics: string; lyricalDNA: string }> {
  const parts: any[] = [];
  let songIdentifier = "";
  
  if (song.type === 'link') {
    const meta = await resolveSongMetadata(song.link);
    songIdentifier = `the song at this link: "${song.link}" ${meta}`;
  } else {
    songIdentifier = `the uploaded audio file named "${song.file.name}"`;
    const base64Data = await getFileBase64(song.file);
    parts.push({
      inlineData: {
        mimeType: song.file.type,
        data: base64Data,
      },
    });
  }

  const promptText = `Analyze the lyrics and creative DNA of ${songIdentifier}.

CRITICAL INSTRUCTIONS:
1. SEARCH & DETECT: Use your Google Search tool to find and retrieve the exact, authentic, original lyrics of this song. Double check names, verses, choruses.
   - If an uploaded file is provided, try to identify the song from its filename or from listening to the audio if possible. If you can figure out the song, fetch its official lyrics. Otherwise, transcribe the lyrics from the audio file.
2. LYRICAL DNA DECRYPTION: Generate an expert-level, thorough creative DNA analysis of those lyrics. Detail:
   - **Rhyme Scheme & Metrics**: Describe the rhyme structure (e.g., slant rhymes, multi-syllabic rhymes) and lyrical meter.
   - **Thematic Core & Motifs**: Examine the deeper themes, physical motifs, and sensory signals running through the lyrics.
   - **Emotional Undercurrents**: Break down the emotional arc, vocal delivery mood, and relationship dynamic.
   - **Compositional Highlights & Genius**: Explain what makes the lyrical structure unique, clever, or impactful (e.g. clever wordplay, double entendres).
3. JSON FORMAT REQUIREMENT:
   You MUST return a JSON object with exactly two top-level string fields:
   - "lyrics": The detected, formatted lyrics of the song with paragraph breaks and section labels (e.g., [Verse 1], [Chorus]).
   - "lyricalDNA": A markdown string containing the detailed "Creative DNA" analysis of the detected lyrics.

Ensure the returned format is raw JSON only. Do not wrap in markdown or prefix/suffix with any conversational filler.`;

  parts.push({ text: promptText });

  if (config.provider === 'openrouter') {
    const responseText = await callOpenRouter(promptText, config, 'analysis');
    try {
      const jsonStr = extractJson(responseText || "{}");
      const parsed = safeJsonParse(jsonStr);
      return {
        lyrics: parsed.lyrics || "Lyrics could not be retrieved.",
        lyricalDNA: parsed.lyricalDNA || "Lyrical DNA analysis failed."
      };
    } catch (e) {
      console.error("Failed to parse OpenRouter lyrical DNA response", e);
      return {
        lyrics: "Could not retrieve lyrics.",
        lyricalDNA: responseText || "Analysis failed."
      };
    }
  }

  const response = await withRetry(() => ai.models.generateContent({ _config: config, 
    model: "gemini-3.5-flash",
    contents: { parts },
    config: {
      tools: [
        { googleSearch: {} },
      ],
    },
  }));

  const text = response.text || "{}";
  try {
    const jsonStr = extractJson(text);
    const parsed = safeJsonParse(jsonStr);
    return {
      lyrics: parsed.lyrics || "Lyrics could not be retrieved.",
      lyricalDNA: parsed.lyricalDNA || "Lyrical DNA analysis failed."
    };
  } catch (e) {
    console.error("Failed to parse lyrical DNA response", e);
    return {
      lyrics: "Could not retrieve lyrics natively.",
      lyricalDNA: text || "Analysis failed."
    };
  }
}
export async function analyzeSongLink(linkOrName: string, config: AIConfig = { provider: 'gemini' }): Promise<AnalysisResult> {
  const isUrl = linkOrName.includes('http');
  const metadataAddition = isUrl ? await resolveSongMetadata(linkOrName) : "";
  let prompt = `Analyze the song at this link or with this name: "${linkOrName}".
  ${metadataAddition}
  
CRITICAL INSTRUCTION: If a URL (like a YouTube or Spotify link) is provided, use the SYSTEM METADATA RESOLUTION tag if present to identify the song. Base your analysis completely on the real-world song identified. DO NOT guess or hallucinate the song based purely on the URL string.

` + ANALYSIS_PROMPT_CORE;

  // No longer attempting to fetch actual audio for links as it triggers bot detection and 429s.
  // Gemini will rely on Search Grounding and metadata resolution instead.
  let audioData: { data: string, mimeType: string } | null = null;
  
  if (isUrl) {
    prompt = `CONTEXT FOR ASSISTANT: You are analyzing the song: "${linkOrName}" (${metadataAddition}).
    
You MUST use your internal training data and your Google Search tool to identify the specific instrumentation, tempo, lyrics, and production nuances of this exact track. Provide a high-fidelity analysis that isn't generic.\n\n` + prompt;
  }

  if (config.provider === 'openrouter') {
    const text = await callOpenRouter(prompt, config, 'analysis');
    try {
      const jsonStr = extractJson(text || "{}");
      const parsed = safeJsonParse(jsonStr);
      return {
        markdown: parsed.markdown || "Analysis failed.",
        profile: parsed.profile || { vocalPersona: "", emotionalTone: "", relationshipDynamic: "", lyricalDensity: "", environment: "", sensoryPalette: "", physicalMotif: "", chorusBehavior: "", musicalPrompt: "", stylePrompt: "" }
      };
    } catch (e) {
      console.error("OpenRouter parse failed", e);
      return { markdown: text || "Failed to parse analysis.", profile: { vocalPersona: "", emotionalTone: "", relationshipDynamic: "", lyricalDensity: "", environment: "", sensoryPalette: "", physicalMotif: "", chorusBehavior: "", musicalPrompt: "", stylePrompt: "" } };
    }
  }

  const contentsData: any[] = [];
  if (audioData) {
    contentsData.push({
      inlineData: {
        data: audioData.data,
        mimeType: audioData.mimeType,
      }
    });
  }
  contentsData.push(prompt + "\n\nIMPORTANT: Return ONLY the JSON object. Do not include any conversational filler before or after the JSON.");

  try {
    const response = await withRetry(() => ai.models.generateContent({ _config: config, 
      model: "gemini-3.5-flash",
      contents: contentsData,
      config: {
        tools: [{ googleSearch: {} }],
        generationConfig: {
          responseMimeType: "application/json",
          maxOutputTokens: 8192
        }
      },
      }));

    const jsonStr = extractJson(response.text || "{}");
    const parsed = safeJsonParse(jsonStr);
    return {
      markdown: parsed.markdown || "Analysis failed.",
      profile: parsed.profile || { vocalPersona: "", emotionalTone: "", relationshipDynamic: "", lyricalDensity: "", environment: "", sensoryPalette: "", physicalMotif: "", chorusBehavior: "", musicalPrompt: "", stylePrompt: "" }
    };
  } catch (e) {
    console.error("Failed to analyze song link or Gemini error:", e);
    return { 
      markdown: `### Link Analysis Unavailable\n\nFailed to retrieve metadata for "${linkOrName}". This can happen with age-restricted or private links.\n\nError: ${e instanceof Error ? e.message : 'Transient service failure'}`, 
      profile: { vocalPersona: "Unknown", emotionalTone: "Unknown", relationshipDynamic: "Unknown", lyricalDensity: "Unknown", environment: "Digitized Void", sensoryPalette: "Grayscale", physicalMotif: "Lost Signals", chorusBehavior: "Faded", musicalPrompt: "", stylePrompt: "" } 
    };
  }
}
