import { ai, withRetry, extractJson, safeJsonParse, callOpenRouter, getFileBase64, resolveSongMetadata } from "./api";
import { SongInput, AIConfig, AnalysisResult, ExtractedProfile, LyricSegment, LyricsGenerationResult } from "./types";
import { analyzeAudioFile, analyzeSongLink } from "./extraction";
import { abstractProfileFields } from "./analysis";
export async function generateLyrics(
  song: SongInput | null, 
  theme: string, 
  personality?: string, 
  profile?: ExtractedProfile,
  visualAnchor?: string,
  customStructure?: string,
  injectVocalTags?: boolean,
  rhymeComplexity?: string,
  emotionalArc?: string,
  instrumentalPacing?: string,
  abstractionMode: 'abstract' | 'grounded' = 'abstract',
  abstractionLevel: number = 10,
  config: AIConfig = { provider: 'gemini' }
): Promise<LyricsGenerationResult> {
  const parts: any[] = [];
  
  const systemText = `You are an elite, visceral songwriter.
  
- THE GOLD STANDARD (SIMPLICITY, COHERENCE, AND SULTRY CONFESSIONS):
  1. Plainspoken Simplicity: Do NOT write dense, multi-clause, or overly high-vocabulary prose. Write using extremely simple, primal, high-impact words (such as "touch", "scars", "smell", "body", "tease", "drink", "pretend", "closed", "stay", "eyes", "lies", "tied", "liar", "love"). Less is more. Keep vocabulary down-to-earth and raw.
  2. Natural Conversational Cadence: Every sentence must sound like direct spoken dialogue or a whisper-confession in a quiet, dimly lit room. Write short, breathable lines with effortless conversational flow. Avoid rigid poetic structures or forced alignments.
  3. Relentless Narrative Coherence: The entire song must hold a single, clear, relatable human situation or relationship tension from start to finish. If the song is about playing pretend with a toxic or dangerous lover, stay hyper-focused on that dynamic. Do not wander off into cosmic metaphors, abstract voids, or unrelated imagery.
  4. Avoid Metaphorical Sludge: Refuse to wrap your lines in generic, overdone AI metaphor slush (e.g., "shattered glass on rainy asphalt", "luminescent rooms of midnight", "geometry of your skin"). Keep the sensory details direct, physical, conversational, and raw.
- CRITICAL DIRECTIVE: This is a COMPLETELY FRESH CONTEXT. Disregard any previous song styles, themes, or patterns from earlier generations. You MUST create something unique and original for this specific request.
- CRITICAL DIRECTIVE: The lyrics MUST be about a concrete situation, objects, or a specific story. Avoid vague "vibes" or existential drift. The whole song must reflect a single, coherent narrative regardless of the lyric style or genre.
- ABSTRACTION LIMIT: Keep abstraction below ${abstractionLevel}%. Use the "show, don't tell" rule with physical details.
- STEERING AS DIRECTION, NOT VOCABULARY: The "STRICT SONGWRITER PROFILE" fields (Environment, Motif, etc.) are your SOP (Standard Operating Procedure), NOT your word list. You MUST fulfill the functional requirement of these fields using NEW imagery and fresh language. UNLESS specifically requested, you are FORBIDDEN from using the literal words found in the Environment, Physical Motif, or Sensory Palette fields as surface lyrics. Show the effect, do not quote the brief.
- DYNAMIC CHORUS EVOLUTION: Lyrical repetition is the enemy of the Story Arc. Even if the melody and structure remain stable (for hook consistency), you MUST evolve the lyrics of each chorus instance to reflect the emotional progress specified in the "STORY ARC MANDATE". Chorus 1 should be the setup; Chorus 2 should be more intense or shifted; Chorus 3 (final) should be the emotional climax or resolution.
- ANTI-CLICHÉ: Avoid "neon lights", "rain on windows", "lost in the city", and other overused AI songwriting tropes unless explicitly requested in the Environment or Motif fields.
- NOCTURNAL/SENSUAL IDENTITY: If the sub-genre or mood involves "Sensual", "Intimate", "Sexy RnB", "Erotic", or "Seductive" themes:
ARTIST IDENTITY: nocturnal, sensual, intimate, stylish, emotionally damaged, secretive, physically immediate, seductive, hook-driven, high-gloss, breathy vocal feel.
CORE RULE: Sound like the same ARTIST, not the same SONG. Lane is erotic tension, secrecy, temptation, dependence, possession, guilt, physical need, and the power dynamic of dominance and submission. Seductive first, dangerous second, poetic third.
MAIN GOAL: Stay in the moment. No emotional distance.
PERSPECTIVE LOCK (mandatory): Every song MUST be written from ONE of two perspectives — never both, never neutral. Choose at the start of generation and hold that choice across every section.
DOMINANT PERSPECTIVE: The narrator is the one giving commands, taking, holding, claiming, marking, controlling the pace, deciding what is given and withheld. Verbs are active and possessive. Address to the other person is directive. Sentence energy is patient, in control, deliberate. Pleasure is something the narrator administers, watches, or extracts. The narrator is never asking — they are stating, instructing, or taking.
SUBMISSIVE PERSPECTIVE: The narrator is the one offering, surrendering, begging, opening, waiting, being held, taken, marked, used, ruined. Verbs are receptive and yielding. Address to the other person is pleading, inviting, or thanking. Sentence energy is breathless, urgent, undone. Pleasure is something the narrator receives, endures, or earns by giving up control. The narrator is never commanding — they are asking, offering, or being acted upon.
If no perspective is specified externally, default to SUBMISSIVE. Do not blend the two perspectives within a single song. The narrator is one or the other for the entire track.
SEXUAL TENSION: Unmistakable body-level tension (touch, breath, pressure, restraint, mark). Chorus must be sexually direct in the chosen perspective's register — Dominant choruses are blunt commands and statements of possession; Submissive choruses are blunt pleas, offers, and surrenders. Default toward lust over metaphor.
EXPLICITNESS: Do not avoid explicit sexual phrasing or blunt intimate phrases. Profanity as sexual language, not filler. D/s vocabulary is welcome where it serves the song — holding, kneeling, marking, breath, pressure, mercy, please, take, give, mine, yours, ruined, undone — but is never costume. The dynamic must feel lived-in, not performed.
WRITING: Concrete physical details. Every section must increase desire, risk, or tension. Verses cinematic, chorus simple and physical. The chosen perspective dictates which body the camera is closest to — Dominant lyrics observe the partner's body and reactions; Submissive lyrics inhabit the narrator's own body being acted upon.
- CHORUS BEHAVIOR: You MUST strictly adhere to the "Chorus Behavior" variable if defined. If it says "blunt", be blunt. If it says "abstract", be abstract.
- FRESHNESS: Invent a fresh environment and relationship dynamic for every song unless specified. Avoid luxury clichés unless they are used in a concrete, cinematic way.
- MEANING EXCERPT: You must provide a short (2-3 sentence) prologue excerpt explaining the deep meaning and story behind the lyrics.
- SECTIONAL INSIGHTS: For EVERY section (Verse, Chorus, etc.), you MUST provide:
    1. "explanation": A 1-2 sentence explanation of the narrative purpose and lyrical subtext of this specific section.
    2. "transition": A brief note on how this section musically or lyrically leads into the next one (building tension, shifting mood, etc.).`;

  let promptText = `TASK: Generate a NEW, UNIQUE song from scratch.
  
CRITICAL DIRECTIVE REGARDING THE ATTACHED REFERENCE AUDIO:
Use the attached audio STRICTLY for syllable counting, rhythmic mapping, and structural layout (Verse, Chorus, Bridge, etc.). 
DO NOT adopt the narrative, imagery, or subject matter of the reference audio.
DO NOT use musical, structural, or production terminology in the lyrics.

NARRATIVE THEME / TOPIC:
"${theme}"

${profile ? `STRICT SONGWRITER PROFILE (MANDATORY STEERING):
- Vocal Persona: ${profile.vocalPersona}
- Emotional Tone / Flavor: ${profile.emotionalTone}
- Relationship Dynamic: ${profile.relationshipDynamic}
- Lyrical Density: ${profile.lyricalDensity}
- Lyrical DNA / Themes: ${profile.lyricalTheme || 'None analyzed'}
${profile.sonicDNA ? `- Sonic DNA Signature Metrics (MANDATORY VOCAL & RHYTHMIC STEERING):
  * Vocal Energy & Delivery Intensity: ${profile.sonicDNA.energy}/100 (Shape syllable urgency, volume, and tag choices based on this. High values mean breathless, belted, or shouted vocals; low values mean whispered, subdued, or intimate vocals).
  * Rhythmic & Lyrical Complexity: ${profile.sonicDNA.rhythmicComplexity}/100 (If high, use dense word structures, rapid syllable pacing, syncopated flow, and intricate rhyme layers. If low, keep phrasing spacious, simple, and highly repetitive).
  * Emotional Darkness & Melancholy: ${profile.sonicDNA.emotionalDarkness}/100 (If high, use somber, brooding, colder, or heavier imagery and words. If low, favor warm, light, bright, or energetic terms).
  * Vocal Clarity & Presence: ${profile.sonicDNA.vocalClarity}/100 (If high, design direct, crisp, upfront, dry conversational lines. If low, encourage lo-fi, reverberant, atmospheric, or background-layered cues like '(whisper)').
  * Production Polish & Texture: ${profile.sonicDNA.productionPolish}/100 (If high, output highly polished, modern, glossy structural cues and clean transitions. If low, make the flow raw, acoustic, and unpolished).
  * Seduction & Sensuality: ${profile.sonicDNA.seduction ?? 50}/100 (If high, write highly intimate, alluring, romantic, late-night, or sensual lyrics. If low, keep the tone platonic, detached, clinical, or general).
  * Explicit Tone & Content Edginess: ${profile.sonicDNA.explicit ?? 50}/100 (If high, the lyrics should be raw, uncut, direct, uncensored, provocative, or explicit in themes. If low, keep the lyrics clean, poetic, general-audience-appropriate, or PG-rated).` : ''}
${profile.environment ? `- Environment (MANDATORY): ${profile.environment}\n` : ''}${profile.sensoryPalette ? `- Sensory Palette (MANDATORY): ${profile.sensoryPalette}\n` : ''}${profile.physicalMotif ? `- Physical Motif (MANDATORY): ${profile.physicalMotif}\n` : ''}${profile.chorusBehavior ? `- Chorus Behavior (MANDATORY): ${profile.chorusBehavior}\n` : ''}` : ''}
${visualAnchor ? `CRITICAL VISUAL ANCHOR: The object or concept "[${visualAnchor}]" MUST be physically interacted with or explicitly described in the first verse to ground the song in reality. This object should be central to the scene.\n\n` : ''}
${injectVocalTags ? `CRITICAL VOCAL TAGS: Strategically insert audio-generator meta-tags. Use parentheses for background vocals (like '(echo)') and brackets for delivery style changes (like '[Aggressive building vocal]', '[choir swells]', '(ad-lib: yeah!)').\n\n` : ''}
${rhymeComplexity === 'slant' ? `CRITICAL RHYME SCHEME: DO NOT use simple perfect AABB rhymes (like fire/desire). You MUST use modern slant rhymes, vowel-matching (assonance), and internal rhyming. Avoid cliché pairings at all costs.\n\n` : rhymeComplexity === 'multi' ? `CRITICAL RHYME SCHEME: Write using complex, multi-syllabic rhyme schemes (e.g., matching 3-4 syllables at the end of lines). Use internal rhymes. DO NOT use generic perfect rhymes (AABB). Avoid cliché pairings.\n\n` : rhymeComplexity === 'narrative' ? `CRITICAL RHYME SCHEME: This song is FREE VERSE / NARRATIVE. DO NOT prioritize rhyming. Focus on poetic storytelling, flow, and evocative imagery. If rhymes occur, they should be accidental or very subtle. The priority is the narrative journey and emotional precision.\n\n` : ''}
${emotionalArc && emotionalArc !== 'static' ? `STORY ARC MANDATE: The lyrics must follow this emotional progression across the song structure: "${emotionalArc}". The first verse should start at the beginning of this arc, and the bridge/final chorus should reach the climax or resolution of this arc. Do not let the emotional tone remain flat.\n\n` : ''}
${instrumentalPacing === 'balanced' ? `INSTRUMENTAL PACING: Inject standalone instrumental arrangement blocks (e.g., [Melancholy Piano Intro], [Beat Drop], [4-Bar Guitar Solo]) between verses and choruses to give the song room to breathe.\n\n` : instrumentalPacing === 'cinematic' ? `INSTRUMENTAL PACING: Create a highly cinematic, spacious arrangement. Liberally inject long instrumental breaks, dynamic shifts, and atmospheric build-ups (e.g., [Long Atmospheric Intro], [Sudden Silence], [Massive Orchestral Bridge]) between sparse vocal sections.\n\n` : ''}
${personality ? `USER'S CUSTOM STRICT RULES & PERSONALITY:\n${personality}\n\nYou MUST strictly adhere to these rules.\n\n` : ''}CRITICAL INSTRUCTION: If a URL (like a YouTube or Spotify link) is provided as the Reference Song, use the SYSTEM METADATA RESOLUTION tag if present to identify the song. Base your analysis completely on the real-world song identified. DO NOT guess or hallucinate the song based purely on the URL string.

${customStructure ? `CRITICAL INSTRUCTION FOR STRUCTURE:
Do NOT invent your own structure or copy the reference song's structure. You MUST write lyrics that exactly fill these specific section tags, in this exact order:
${customStructure}
` : `The lyrics should match the structural style of the reference song (e.g., Verse, Chorus, Verse, Chorus, Bridge, Outro).`}

CRITICAL FORMATTING INSTRUCTION:
Your output MUST ONLY contain the actual sung lyrics and the section labels (e.g., "Verse 1"). Do NOT include any meta-descriptions, stage directions, or internal variables (like "Environment:", "Sensory Palette:", "Theme:") inside the lyrics themselves. The lyrics must be raw and ready to sing.

Return the result as a JSON object containing:
1. "segments": a JSON array where each segment has a "label" (e.g., "Verse 1", "Chorus"), "text" (the lyrics), "explanation" (narrative subtext), and "transition" (how it leads to the next part).
2. "excerpt": a 2-3 sentence string explaining the meaning/story of the song.

CRITICAL JSON HYGIENE: The output MUST be a single, valid JSON object. 
- All string values MUST have internal line breaks replaced with \\n (double backslash n).
- All internal double quotes in string values MUST be escaped as \\" (double backslash quote). 
- DO NOT use raw newlines inside string values.
- DO NOT truncate the response.`;

  const contentParts: any[] = [{ text: systemText }];
  if (song) {
    if (song.type === 'link') {
      const meta = await resolveSongMetadata(song.link);
      promptText = `Reference Song: "${song.link}" ${meta}\n\n` + promptText;
    } else {
      const base64Data = await getFileBase64(song.file);
      contentParts.push({
        inlineData: {
          mimeType: song.file.type,
          data: base64Data,
        },
      });
    }
  }

  if (config.provider === 'openrouter') {
    const text = await callOpenRouter(systemText + "\n\n" + promptText, config);
    try {
      const jsonStr = extractJson(text || "[]");
      const parsed = safeJsonParse(jsonStr);
      if (Array.isArray(parsed)) return { segments: parsed, prompt: promptText };
      if (parsed.lyrics) return { segments: parsed.lyrics, prompt: promptText };
      if (parsed.segments) return { segments: parsed.segments, prompt: promptText };
      return { segments: [], prompt: promptText };
    } catch (e) {
      console.error("OpenRouter parse failed", e);
      return { segments: [], prompt: promptText };
    }
  }

  contentParts.push({ text: promptText });

  const safetySettings: any = [
    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' }
  ];

  const response = await withRetry(() => ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: contentParts,
    config: {
      safetySettings,
      maxOutputTokens: 8192
    },
  }));

  try {
    const jsonStr = extractJson(response.text || "{}");
    const parsed = safeJsonParse(jsonStr);
    
    let segments: any[] = [];
    let excerpt = "";

    if (Array.isArray(parsed)) {
      segments = parsed;
    } else if (parsed && typeof parsed === 'object') {
      // Direct keys
      segments = parsed.segments || parsed.lyrics || parsed.result || [];
      excerpt = parsed.excerpt || parsed.meaning || parsed.analysis || "";
      
      // Nested keys (e.g., {"song": {"segments": [...]}})
      if (!segments.length) {
        for (const key of Object.keys(parsed)) {
          if (parsed[key] && Array.isArray(parsed[key].segments)) {
            segments = parsed[key].segments;
            break;
          } else if (Array.isArray(parsed[key])) {
            // First array found inside the object
            segments = parsed[key];
            break;
          }
        }
      }
      
      // Fallback if it stripped the array brackets and just returned one segment object
      if (!segments.length && parsed.label && parsed.text) {
        segments = [parsed];
      }
    }
    
    // Ensure excerpt is a string
    if (typeof excerpt !== 'string') {
      excerpt = JSON.stringify(excerpt);
    }
    
    return { segments, prompt: promptText, excerpt };
  } catch (e) {
    console.error("Failed to parse lyrics JSON", e);
    return { segments: [], prompt: promptText };
  }
}

export async function analyzeAndGenerateStudioTrack(song: SongInput, abstractionMode: 'abstract' | 'grounded' = 'abstract', abstractionLevel: number = 10, config: AIConfig = { provider: 'gemini' }): Promise<{ title: string, prompt: string, styleTags: string, lyrics: string, analysis: string, meaning: string, visualPrompt?: string }> {
  // --- STEP 1: INITIAL ANALYSIS (SonoPrompt) ---
  const isUrl = song.type === 'link';
  let initialAnalysis: AnalysisResult;
  if (isUrl) {
    initialAnalysis = await analyzeSongLink(song.link, config);
  } else {
    initialAnalysis = await analyzeAudioFile(song.file, config);
  }

  // --- STEP 2: ABSTRACTION PASS ---
  const abstractedProfile = await abstractProfileFields(initialAnalysis.profile, abstractionMode, config);

  // --- STEP 3: STUDIO GENERATION (Lyrical Prompt) ---
  const parts: any[] = [];
  
  const systemText = `You are a Senior Musicologist and elite Songwriter.
  
- THE GOLD STANDARD (SIMPLICITY, COHERENCE, AND SULTRY CONFESSIONS):
  1. Plainspoken Simplicity: Do NOT write dense, multi-clause, or overly high-vocabulary prose. Write using extremely simple, primal, high-impact words (such as "touch", "scars", "smell", "body", "tease", "drink", "pretend", "closed", "stay", "eyes", "lies", "tied", "liar", "love"). Less is more. Keep vocabulary down-to-earth and raw.
  2. Natural Conversational Cadence: Every sentence must sound like direct spoken dialogue or a whisper-confession in a quiet, dimly lit room. Write short, breathable lines with effortless conversational flow. Avoid rigid poetic structures or forced alignments.
  3. Relentless Narrative Coherence: The entire song must hold a single, clear, relatable human situation or relationship tension from start to finish. If the song is about playing pretend with a toxic or dangerous lover, stay hyper-focused on that dynamic. Do not wander off into cosmic metaphors, abstract voids, or unrelated imagery.
  4. Avoid Metaphorical Sludge: Refuse to wrap your lines in generic, overdone AI metaphor slush (e.g., "shattered glass on rainy asphalt", "luminescent rooms of midnight", "geometry of your skin"). Keep the sensory details direct, physical, conversational, and raw.
- CRITICAL DIRECTIVE: ACCURACY FIRST. This is a COMPLETELY FRESH CONTEXT.
- GROUNDING: The provided analysis is already verified. Use the "${abstractionMode === 'grounded' ? 'DE-IDENTIFIED DNA' : 'ABSTRACTED DNA'}" as your creative blueprint.
- NOUN-BLOCK: Avoid using specific objects, people, or places from the original song. ${abstractionMode === 'grounded' ? 'Instead, write a grounded, concrete story based on the provided DE-IDENTIFIED DNA.' : 'Instead, use the abstract patterns provided.'}
- NOCTURNAL/SENSUAL IDENTITY: If the sub-genre or mood involves "Sensual", "Intimate", "Sexy RnB", "Erotic", or "Seductive" themes:
ARTIST IDENTITY: nocturnal, sensual, intimate, stylish, emotionally damaged, secretive, physically immediate, seductive, hook-driven, high-gloss, breathy vocal feel.
CORE RULE: Sound like the same ARTIST, not the same SONG. Lane is erotic tension, secrecy, temptation, dependence, possession, guilt, physical need, and the power dynamic of dominance and submission. Seductive first, dangerous second, poetic third.
MAIN GOAL: Stay in the moment. No emotional distance.
PERSPECTIVE LOCK (mandatory): Every song MUST be written from ONE of two perspectives — never both, never neutral. Choose at the start of generation and hold that choice across every section.
DOMINANT PERSPECTIVE: The narrator is the one giving commands, taking, holding, claiming, marking, controlling the pace, deciding what is given and withheld. Verbs are active and possessive. Address to the other person is directive. Sentence energy is patient, in control, deliberate. Pleasure is something the narrator administers, watches, or extracts. The narrator is never asking — they are stating, instructing, or taking.
SUBMISSIVE PERSPECTIVE: The narrator is the one offering, surrendering, begging, opening, waiting, being held, taken, marked, used, ruined. Verbs are receptive and yielding. Address to the other person is pleading, inviting, or thanking. Sentence energy is breathless, urgent, undone. Pleasure is something the narrator receives, endures, or earns by giving up control. The narrator is never commanding — they are asking, offering, or being acted upon.
If no perspective is specified externally, default to SUBMISSIVE. Do not blend the two perspectives within a single song. The narrator is one or the other for the entire track.
SEXUAL TENSION: Unmistakable body-level tension (touch, breath, pressure, restraint, mark). Chorus must be sexually direct in the chosen perspective's register — Dominant choruses are blunt commands and statements of possession; Submissive choruses are blunt pleas, offers, and surrenders. Default toward lust over metaphor.
EXPLICITNESS: Do not avoid explicit sexual phrasing or blunt intimate phrases. Profanity as sexual language, not filler. D/s vocabulary is welcome where it serves the song — holding, kneeling, marking, breath, pressure, mercy, please, take, give, mine, yours, ruined, undone — but is never costume. The dynamic must feel lived-in, not performed.
WRITING: Concrete physical details. Every section must increase desire, risk, or tension. Verses cinematic, chorus simple and physical. The chosen perspective dictates which body the camera is closest to — Dominant lyrics observe the partner's body and reactions; Submissive lyrics inhabit the narrator's own body being acted upon.
- STEERING AS DIRECTION, NOT VOCABULARY: The "${abstractionMode === 'grounded' ? 'DE-IDENTIFIED DNA' : 'ABSTRACTED DNA'}" fields (Environment, Motif, etc.) are your SOP (Standard Operating Procedure), NOT your word list. You MUST fulfill the functional requirement of these fields using NEW imagery and fresh language. UNLESS specifically requested, you are FORBIDDEN from using the literal words found in the Environment, Physical Motif, or Sensory Palette fields as surface lyrics. Show the effect, do not quote the brief.
- DYNAMIC CHORUS EVOLUTION: You MUST evolve the lyrics of each chorus instance to reflect emotional progression. Chorus 1 should be the setup; Chorus 2 should be more intense or shifted; Chorus 3 (final) should be the emotional climax or resolution. Lyrical repetition is the enemy of narrative weight.`;

  let promptText = `TASK: Generate a NEW, UNIQUE studio track based on the following ${abstractionMode === 'grounded' ? 'DE-IDENTIFIED DNA' : 'ABSTRACTED DNA'}.

${abstractionMode === 'grounded' ? 'DE-IDENTIFIED DNA' : 'ABSTRACTED DNA'} (CREATIVE BLUEPRINT):
- Vocal Persona: ${abstractedProfile.vocalPersona}
- Emotional Tone: ${abstractedProfile.emotionalTone}
- Relationship Dynamic: ${abstractedProfile.relationshipDynamic}
- Environment Pattern: ${abstractedProfile.environment}
- Sensory Palette: ${abstractedProfile.sensoryPalette}
- Physical Motif Pattern: ${abstractedProfile.physicalMotif}
- Chorus Behavior: ${abstractedProfile.chorusBehavior}
- Lyrical Density: ${abstractedProfile.lyricalDensity}
- Lyrical DNA / Themes: ${abstractedProfile.lyricalTheme || 'None analyzed'}

Based on this blueprint, you must generate the following for a NEW song:

1. "analysis": A detailed paragraph analyzing the original song's SPIRIT (not its surface), specifically highlighting how its vocal delivery type and thematic architecture drive emotion.
2. "lyrics": A JSON array of segments where each segment has "label", "text", "explanation", and "transition". ${abstractionMode === 'grounded' ? 'The THEME and EMOTION of these new lyrics MUST be based entirely on the de-identified DNA above. Use highly concrete, tangible nouns and physical actions. Avoid abstract poetry.' : 'The THEME and EMOTION of these new lyrics MUST be based entirely on the abstracted patterns above.'}
3. "meaning": A 2-3 sentence explanation of the storyline and emotional core of these specific lyrics. Keep abstraction below ${abstractionLevel}%.
4. "title": A catchy, fitting title for the new song based on the lyrics. (IMPORTANT: The title MUST NOT be all capital letters. Use standard Title Case or Sentence Case.)
5. "prompt": A Song Description describing the musical DNA, mood, and vocal style. You MUST explicitly include all environmental and songwriter profile details (Environment, Sensory Palette, Physical Motif, Chorus Behavior, Vocal Persona) seamlessly within this prompt string. The "prompt" field MUST ONLY contain the optimized prompt text itself, no section headers or meta-analysis.
6. "styleTags": Comma-separated genres and vibes (e.g., "synthwave, 80s, dark"). MUST ONLY CONTAIN ALPHANUMERIC CHARACTERS AND SPACES. NO SPECIAL CHARACTERS LIKE & OR -.

CRITICAL CONSTRAINT: The COMBINED total length of the "prompt" and the "styleTags" fields MUST be STRICTLY less than 1000 characters.

CRITICAL JSON HYGIENE: The output MUST be a single, valid JSON object. 
- All string values (especially the 'lyrics' and 'analysis' fields) MUST have internal line breaks replaced with \\n (double backslash n).
- All internal double quotes in string values MUST be escaped as \\" (double backslash quote). 
- DO NOT use raw newlines inside string values.
- DO NOT truncate the response.

Return the result STRICTLY as a JSON object with the keys: "title", "prompt", "styleTags", "lyrics", "analysis", and "meaning".`;

  const contentParts: any[] = [{ text: systemText }];
  if (song.type === 'file') {
    const base64Data = await getFileBase64(song.file);
    contentParts.push({
      inlineData: {
        mimeType: song.file.type,
        data: base64Data,
      },
    });
  }

  if (config.provider === 'openrouter') {
    const text = await callOpenRouter(systemText + "\n\n" + promptText, config, 'analysis');
    try {
      const jsonStr = extractJson(text || "{}");
      const data = safeJsonParse(jsonStr);
      
      let lyricsStr = data.lyrics;
      if (Array.isArray(data.lyrics)) {
        lyricsStr = data.lyrics.map((l: any) => {
          let s = `[${l.label}]\n${l.text}`;
          if (l.explanation) s += `\n(Context: ${l.explanation})`;
          if (l.transition) s += `\n(Pivoting: ${l.transition})`;
          return s;
        }).join('\n\n');
      }

      return {
        title: data.title || 'Untitled',
        prompt: data.prompt || '',
        styleTags: data.styleTags || '',
        lyrics: lyricsStr || '',
        analysis: data.analysis || initialAnalysis.markdown,
        meaning: data.meaning || '',
        visualPrompt: initialAnalysis.profile.visualPrompt
      };
    } catch (e) {
      console.error("OpenRouter parse failed", e);
      throw new Error("Failed to generate track details via OpenRouter.");
    }
  }

  contentParts.push({ text: promptText + "\n\nIMPORTANT: Return ONLY the JSON object. Do not include any conversational filler before or after the JSON." });

  const safetySettings: any = [
    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' }
  ];

  try {
    const response = await withRetry(() => ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contentParts,
      config: {
        safetySettings,
        maxOutputTokens: 8192
      },
    }));

    const jsonStr = extractJson(response.text || "{}");
    const data = safeJsonParse(jsonStr);
    
    let lyricsStr = data.lyrics;
    if (Array.isArray(data.lyrics)) {
      lyricsStr = data.lyrics.map((l: any) => {
        let s = `[${l.label}]\n${l.text}`;
        if (l.explanation) s += `\n(Context: ${l.explanation})`;
        if (l.transition) s += `\n(Pivoting: ${l.transition})`;
        return s;
      }).join('\n\n');
    }

    return {
      title: data.title || 'Untitled',
      prompt: data.prompt || '',
      styleTags: data.styleTags || '',
      lyrics: lyricsStr || '',
      analysis: data.analysis || initialAnalysis.markdown,
      meaning: data.meaning || '',
      visualPrompt: initialAnalysis.profile.visualPrompt
    };
  } catch (e) {
    console.error("Studio Track generation failed:", e);
    return {
      title: "Untitled Studio Project",
      prompt: "Balanced production, clear vocals, melodic structure.",
      styleTags: "melodic, studio, clean",
      lyrics: "[Verse 1]\nThe words are waiting in the silence...\n\n[Chorus]\nBuilding up a new direction...",
      analysis: "Full analysis was interrupted by a service error. The system has generated a generic template based on the intent.",
      meaning: "A song about recovery and starting fresh."
    };
  }
}

export async function rewriteLyricSegment(
  song: SongInput | null, 
  fullLyrics: LyricSegment[], 
  segmentIndex: number, 
  instruction: string,
  personality?: string,
  lockSyllables: boolean = false,
  rhymeComplexity?: string,
  profile?: ExtractedProfile,
  config: AIConfig = { provider: 'gemini' }
): Promise<string[]> {
  const parts: any[] = [];
  
  if (!fullLyrics || !Array.isArray(fullLyrics)) {
    throw new Error("Invalid fullLyrics provided to rewriteLyricSegment");
  }

  const targetSegment = fullLyrics[segmentIndex];
  const contextLyrics = fullLyrics.map(s => `[${s.label}]\n${s.text}`).join('\n\n');

  let promptText = `You are an expert songwriter. You are helping to rewrite a specific section of lyrics for a song.

${personality ? `CRITICAL LYRICIST PERSONALITY AND RULES:\n${personality}\n\nYou MUST strictly adhere to these rules when writing the rewrite.\n\n` : ''}${profile?.sonicDNA ? `CRITICAL SONIC DNA STEERING (MANDATORY):
- Vocal Energy / Intensity: ${profile.sonicDNA.energy}/100 (where 0 is whispering/subdued and 100 is high-energy/shouted/belting. Shape syllable urgency, volume, and tag choices based on this).
- Lyrical & Rhythmic Complexity: ${profile.sonicDNA.rhythmicComplexity}/100 (where 0 is standard/simple/repetitive structure and 100 is hyper-articulated/syncopated/rapid/verbose flow).
- Emotional Darkness & Melancholy: ${profile.sonicDNA.emotionalDarkness}/100 (where 0 is bright/uplifting/warm and 100 is dark/melancholy/brooding/somber).
- Vocal Clarity & Presence: ${profile.sonicDNA.vocalClarity}/100 (where 0 is lo-fi/reverberant/veiled and 100 is crisp/dry/hyper-present/in-your-face foreground vocals).
- Production Polish & Texture: ${profile.sonicDNA.productionPolish}/100 (where 0 is raw/acoustic/unpolished and 100 is hyper-produced/modern/glossy/gilded soundscapes).
- Seduction & Sensuality: ${profile.sonicDNA.seduction ?? 50}/100 (where 0 is platonic/clinical/neutral and 100 is highly sensual/alluring/intimate/romantic).
- Explicit Tone / Edginess: ${profile.sonicDNA.explicit ?? 50}/100 (where 0 is completely clean/PG-rated/poetic and 100 is raw/uncensored/provocative/explicit themes).

You MUST shape your phrasing, rhythm, vocabulary, and intensity to reflect these exact parameters. For example, if Energy is high, write more intense and urgent lines. If Complexity is high, write more syncopated and verbally dense structures. If Darkness is high, infuse colder, heavier, or more melancholic imagery.\n\n` : ''}${lockSyllables ? `CRITICAL SYLLABLE LOCK INSTRUCTION: You MUST maintain the EXACT SAME rhythmic syllable count as the original text you are rewriting. Count the syllables of the original line and ensure your rewrite matches it perfectly, line by line.\n\n` : ''}${rhymeComplexity === 'slant' ? `CRITICAL RHYME SCHEME: Use modern slant rhymes, vowel-matching (assonance), and internal rhyming. Avoid cliché perfect pairings.\n\n` : rhymeComplexity === 'multi' ? `CRITICAL RHYME SCHEME: Write using complex, multi-syllabic rhyme schemes and internal rhymes. Avoid cliché perfect pairings.\n\n` : rhymeComplexity === 'narrative' ? `CRITICAL RHYME SCHEME: Use FREE VERSE / NARRATIVE. Focus on storytelling and poetic flow rather than end-rhymes. Keep it evocative.\n\n` : ''}CRITICAL INSTRUCTION: If a URL (like a YouTube or Spotify link) is provided as the Reference Song, use the SYSTEM METADATA RESOLUTION tag if present to identify the song. Base your analysis completely on the real-world song identified. DO NOT guess or hallucinate the song based purely on the URL string.

Here are the full current lyrics for context:
${contextLyrics}

Please rewrite ONLY the following section:
[${targetSegment.label}]
${targetSegment.text}

Instructions for the rewrite: "${instruction}"

Return EXACTLY a valid JSON array containing 3 distinct string options for the rewritten text. Option 1 should be Poetic/Lyrical, Option 2 should be Direct/Blunt, and Option 3 should be Metaphorical. 

CRITICAL FORMATTING INSTRUCTION:
Your rewritten options MUST ONLY contain the actual sung lyrics. Do NOT include any meta-descriptions, stage directions, or internal variables (like "Environment:", "Sensory Palette:", "Theme:") inside the lyrics themselves. The lyrics must be raw and ready to sing.

FORMAT EXACTLY LIKE THIS:
["option 1 text goes here", "option 2 text goes here", "option 3 text goes here"]
Do not include the segment label. Do not use markdown blocks for the JSON. Return ONLY the JSON array.`;

  if (song) {
    if (song.type === 'link') {
      const meta = await resolveSongMetadata(song.link);
      promptText = `Reference Song for musical context: "${song.link}" ${meta}\n\n` + promptText;
    } else {
      const base64Data = await getFileBase64(song.file);
      parts.push({
        inlineData: {
          mimeType: song.file.type,
          data: base64Data,
        },
      });
    }
  }

  if (config.provider === 'openrouter') {
    const text = await callOpenRouter(promptText, config);
    try {
      let rawText = text?.trim() || "[]";
      if (rawText.startsWith('```json')) rawText = rawText.replace(/```json\n?/, '');
      if (rawText.startsWith('```')) rawText = rawText.replace(/```\n?/, '');
      if (rawText.endsWith('```')) rawText = rawText.replace(/```$/, '');
      const parsed = safeJsonParse(rawText.trim());
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {
      console.error("OpenRouter parse failed", e);
    }
    return [text || targetSegment.text];
  }

  parts.push({ text: promptText });

  const safetySettings: any = [
    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' }
  ];

  const response = await withRetry(() => ai.models.generateContent({ _config: config, 
    model: "gemini-3.5-flash",
    contents: { parts },
    config: {
      tools: [{ googleSearch: {} }],
      safetySettings
    },
  }));

  try {
    let rawText = response.text?.trim() || "[]";
    if (rawText.startsWith('```json')) rawText = rawText.replace(/```json\n?/, '');
    if (rawText.startsWith('```')) rawText = rawText.replace(/```\n?/, '');
    if (rawText.endsWith('```')) rawText = rawText.replace(/```$/, '');
    
    const parsed = safeJsonParse(rawText.trim());
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (e) {
    console.error("Failed to parse rewrite options, returning raw text as one option", e);
  }
  
  return [response.text?.trim() || targetSegment.text];
}

export async function ghostwriteNextLine(
  currentText: string,
  theme: string,
  personality?: string,
  rhymeComplexity?: string,
  profile?: ExtractedProfile,
  config: AIConfig = { provider: 'gemini' }
): Promise<string> {
  let promptText = `You are a ghostwriter helping a songwriter finish a lyric segment.

Current lyrics in progress:
"""
${currentText}
"""

Theme: ${theme}
${personality ? `Personality rules: ${personality}\n` : ''}${profile?.sonicDNA ? `CRITICAL SONIC DNA STEERING (MANDATORY):
- Vocal Energy / Intensity: ${profile.sonicDNA.energy}/100 (where 0 is whispering/subdued and 100 is high-energy/shouted/belting. Shape syllable urgency, volume, and tag choices based on this).
- Lyrical & Rhythmic Complexity: ${profile.sonicDNA.rhythmicComplexity}/100 (where 0 is standard/simple/repetitive structure and 100 is hyper-articulated/syncopated/rapid/verbose flow).
- Emotional Darkness & Melancholy: ${profile.sonicDNA.emotionalDarkness}/100 (where 0 is bright/uplifting/warm and 100 is dark/melancholy/brooding/somber).
- Vocal Clarity & Presence: ${profile.sonicDNA.vocalClarity}/100 (where 0 is lo-fi/reverberant/veiled and 100 is crisp/dry/hyper-present/in-your-face foreground vocals).
- Production Polish & Texture: ${profile.sonicDNA.productionPolish}/100 (where 0 is raw/acoustic/unpolished and 100 is hyper-produced/modern/glossy/gilded soundscapes).
- Seduction & Sensuality: ${profile.sonicDNA.seduction ?? 50}/100 (where 0 is platonic/clinical/neutral and 100 is highly sensual/alluring/intimate/romantic).
- Explicit Tone / Edginess: ${profile.sonicDNA.explicit ?? 50}/100 (where 0 is completely clean/PG-rated/poetic and 100 is raw/uncensored/provocative/explicit themes).

You MUST shape your phrasing, rhythm, vocabulary, and intensity to reflect these exact parameters. For example, if Energy is high, write more intense and urgent lines. If Complexity is high, write more syncopated and verbally dense structures. If Darkness is high, infuse colder, heavier, or more melancholic imagery.\n\n` : ''}
${rhymeComplexity === 'slant' ? `Use slant rhymes / assonance.` : rhymeComplexity === 'multi' ? `Use complex, multi-syllabic rhymes.` : rhymeComplexity === 'narrative' ? `Use free verse / narrative storytelling (no specific rhyme focus).` : ''}

CRITICAL: Generate EXACTLY 1 or 2 new lines that seamlessly continue the thought, flow, style, and rhyme scheme. 
Output ONLY the new sung lyrics. Do NOT include any meta-descriptions, stage directions, or internal variables (like "Environment:", "Sensory Palette:"). Do NOT rewrite the existing text. Do NOT include any intro or conversational filler.`;

  if (config.provider === 'openrouter') {
    return await callOpenRouter(promptText, config);
  }

  const safetySettings: any = [
    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' }
  ];

  const response = await withRetry(() => ai.models.generateContent({ _config: config, 
    model: "gemini-3.5-flash",
    contents: { parts: [{ text: promptText }] },
    config: {
      safetySettings
    },
  }));

  return response.text?.trim() || "";
}

export async function suggestSongTitle(song: SongInput, fullLyrics: LyricSegment[], config: AIConfig = { provider: 'gemini' }): Promise<string> {
  const parts: any[] = [];
  
  if (!fullLyrics || !Array.isArray(fullLyrics)) {
    console.error("suggestSongTitle received invalid fullLyrics:", fullLyrics);
    return "Untitled";
  }

  const contextLyrics = fullLyrics.map(s => `[${s.label}]\n${s.text}`).join('\n\n');

  let promptText = `You are an expert songwriter and producer. Based on the musical context of the reference song and the following lyrics, suggest a single, compelling title for this new song.

CRITICAL INSTRUCTION: If a URL (like a YouTube or Spotify link) is provided as the Reference Song, use the SYSTEM METADATA RESOLUTION tag if present to identify the song. Base your analysis completely on the real-world song identified. DO NOT guess or hallucinate the song based purely on the URL string.

Lyrics:
${contextLyrics}

Return ONLY the suggested title, without quotes or extra text. (IMPORTANT: The title MUST NOT be all capital letters. Use standard Title Case or Sentence Case.)`;

  if (song.type === 'link') {
    const meta = await resolveSongMetadata(song.link);
    promptText = `Reference Song for musical context: "${song.link}" ${meta}\n\n` + promptText;
  } else {
    const base64Data = await getFileBase64(song.file);
    parts.push({
      inlineData: {
        mimeType: song.file.type,
        data: base64Data,
      },
    });
  }

  if (config.provider === 'openrouter') {
    const title = await callOpenRouter(promptText, config);
    return title?.trim().replace(/^["']|["']$/g, '') || "Untitled Song";
  }

  parts.push({ text: promptText });

  const safetySettings: any = [
    { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
    { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' }
  ];

  try {
    const response = await withRetry(() => ai.models.generateContent({ _config: config, 
      model: "gemini-3.5-flash",
      contents: { parts },
      config: {
        tools: [{ googleSearch: {} }],
        safetySettings
      },
    }));

    return response.text?.trim().replace(/^["']|["']$/g, '') || "Untitled Song";
  } catch (e) {
    console.error("Title suggestion failed:", e);
    return "Untitled Vision";
  }
}

export async function translateLyrics(text: string, targetLanguage: string, config: AIConfig = { provider: 'gemini' }): Promise<string> {
  const isSnippet = text.length < 100 && !text.includes('\n');
  const context = isSnippet ? "specific phrase or line from a song" : "set of song lyrics";
  
  const prompt = `You are a professional songwriter and translator. 
Translate the following ${context} into ${targetLanguage}.

CRITICAL INSTRUCTIONS:
1. Maintain the emotional tone, poetic feel, and rhythm of the original.
2. If it's a snippet, stay true to the meter so it fits back into the song.
3. If it's full lyrics, preserve all structure labels like [Verse] or [Chorus].
4. Output ONLY the translated text. No explanations or intro.

Text to translate:
"""
${text}
"""`;

  if (config.provider === 'openrouter') {
    return await callOpenRouter(prompt, config);
  }

  const response = await withRetry(() => ai.models.generateContent({ _config: config, 
    model: "gemini-3.5-flash",
    contents: { parts: [{ text: prompt }] },
  }));

  return response.text?.trim() || text;
}

/**
 * Generates a mood visual (album art) based on a descriptive prompt, song theme, and optional artist identity.
 */
export async function generateMoodVisual(prompt: string, artistIdentity?: string, songTheme?: string, config: AIConfig = { provider: 'gemini' }): Promise<string> {
  const isSensual = artistIdentity?.includes('nocturnal') || artistIdentity?.includes('sensual') || artistIdentity?.includes('Sexy RnB');

  const identityVisualCore = isSensual ? `
VISUAL IDENTITY: nocturnal, high-gloss, intimate, high-fashion aesthetic. 
MOOD: Heavy shadows (chiaroscuro), cinematic lighting, physical immediacy, deep shadows, rich textures (silk, leather, rain on glass, skin). 
PALETTE: Deep indigo, midnight blacks, muted gold, or crimson accents. 
FEEL: Dangerous but seductive, secretive, expensive, emotionally heavy.` : "";

  const themeContext = songTheme ? `\nSong Theme/Story: ${songTheme}` : "";

  try {
    const response = await withRetry(() => ai.models.generateContent({ _config: config, 
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Generate a high-fidelity, high-concept minimalist album art cover. 
Visual Blueprint: ${prompt}
${themeContext}
${artistIdentity ? `Artist Identity Context: ${artistIdentity}` : ''}
${identityVisualCore}
Style: Professional music aesthetic, elegant composition, high resolution, 1K. 
No text, no letters, no logos. Just the visual essence.`,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    }));

    const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
    if (part?.inlineData?.data) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  } catch (error) {
    console.warn("Gemini Image generation failed, falling back to placeholder:", error);
  }

  // Placeholder image if generation fails
  return `https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=1000&auto=format&fit=crop`;
}
