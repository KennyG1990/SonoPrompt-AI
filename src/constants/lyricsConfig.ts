export interface LyricistProfile {
  id: string;
  name: string;
  rules: string;
}

export const STYLE_LANES = [
  {
    id: 'sexy-rnb',
    name: 'Sexy RnB',
    rules: `ARTIST IDENTITY: nocturnal, sensual, intimate, stylish, emotionally damaged, secretive, physically immediate, seductive, hook-driven, high-gloss, breathy vocal feel.
LANE: erotic tension, secrecy, temptation, dependence, possession, guilt, physical need. Seductive first, dangerous second, poetic third. Stay in the moment. No emotional distance.`
  },
  {
    id: 'confessional-indie',
    name: 'Confessional Indie / Folk',
    rules: 'STYLE: Confessional Indie / Folk. PERSPECTIVE: First-person, intimate, plainspoken. Focus on specific small-scale domestic details (apartments, names of friends, specific mundane objects). ELEVATE the mundane through extreme attention. ANTI-METAPHOR: Avoid grand sweeping metaphors; prioritize emotional specificity over poetic abstraction. Tender, devastating, small, quiet, profoundly personal.'
  },
  {
    id: 'trap-drill-bars',
    name: 'Trap / Drill',
    rules: 'STYLE: Trap / Drill. STRUCTURE: High syllable density, rapid-fire delivery. RHYME: Internal rhyme schemes, multi-syllabic punches. CONTENT: Brag-flex-grief flow. Use specific brand names and location anchors for grounding. DIALECT: Slang as architecture. RHYTHMIC RULE: Punch against the beat (staccato) rather than melodic flowing. Verses perform status, pain, and territorial identity.'
  },
  {
    id: 'cinematic-synthwave',
    name: 'Synthwave',
    rules: 'STYLE: Cinematic Synthwave / Darksynth. PERSPECTIVE: Mandatory Second-person address ("You walk into the room...", "You see the lights..."). IMAGERY: Nocturnal-urban, neon, concrete, chrome, rain-slicked streets. THEMES: Time, distance, nostalgia, isolation. MOOD: Cooler distance rather than physical immediacy. Narrative over raw emotion.'
  },
  {
    id: 'spiritual-soul',
    name: 'Spiritual Soul',
    rules: 'STYLE: Gospel-Influenced Soul. IMAGERY: Sacred-secular blend. Use "body-as-temple" metaphors. THEMES: Redemption arcs, sin, salvation, burden, grace. VOCABULARY: "Lord," "save," "carry," "drown," "rise," "mercy." Call-and-response repetition. Heavy, grounded, cathartic, lung-heavy vocal energy.'
  },
  {
    id: 'hyperpop-glitch',
    name: 'Hyperpop / Glitch',
    rules: 'STYLE: Hyperpop / Glitch. SYNTAX: Fragmented sentences, broken syntax, non-linear thought patterns. VOCABULARY: Internet-speak, post-ironic phrasing. FORMATTING: Use ALL CAPS and lowercase shifts intentionally to indicate emotional whiplash. FEEL: High-energy, chaotic, short bursts of imagery. GOAL: Intentional cliché reclamation and subversion. Sound like digital overload.'
  },
  {
    id: 'country-story-song',
    name: 'Country Story-Song',
    rules: 'STYLE: Country / Americana. STRUCTURE: Linear narrative arc (Character does X, then Y, consequence Z). ANCHORING: Root the song in a specific location (highway, porch, bar, truck). CENTRAL IMAGE: Every song revolves around one concrete object. LANGUAGE: Plainspoken, blue-collar vocabulary. ELEVATE: Use exactly ONE elevated, "silver tongue" poetic line per verse.'
  },
  {
    id: 'dream-pop-shoegaze',
    name: 'Dream Pop / Shoegaze',
    rules: 'STYLE: Dream Pop / Shoegaze. IMAGERY: Abstract, washed-out, ethereal, blurry. VOCAL RULE: Vowel-heavy word choices that flow over the beat like a stream. NARRATIVE: No linear throughline or story required; prioritize mood. FUNCTION: Words are texture and instrument first, meaning second. Themes: Fading memories, light, distance, haze.'
  },
  {
    id: 'industrial-goth-wave',
    name: 'Industrial Goth / Darkwave',
    rules: 'STYLE: Industrial Goth / Darkwave. IMAGERY: Mechanical, dystopian, metallic, cold concrete, decay, bone, rust, clinical, monolithic. THEMES: Machine-human synthesis, terminal romance, submission to systems, ritual, control. VOCABULARY: Steel, ritual, burn, wire, cold, voltage, flesh. FLOW: Monotone, driving, rhythmically sharp, chants.'
  },
  {
    id: 'eccentric-art-pop',
    name: 'Eccentric Art Pop / Baroque',
    rules: 'STYLE: Eccentric Art Pop / Baroque Pop. PERSPECTIVE: Highly theatrical, erratic, intellectual. IMAGERY: Surrealism, classical architecture, museums, insects, historical relics, circus ornaments. THEMES: Intellectual anxiety, madness, high art, performative existentialism. SYNTAX: Ornately constructed, dense, shifting tempos, dramatic jumps.'
  },
  {
    id: 'grungy-alt-rock',
    name: '90s Grunge / Noise Rock',
    rules: 'STYLE: 90s Grunge / Noise Rock. PERSPECTIVE: Self-deprecating, cynical, first-person. IMAGERY: Dirt, basement-shows, cigarette smoke, cheap beer, stained flannels, rot, apathy. THEMES: Disillusionment, societal alienation, physical numbness, raw frustration. FLOW: Loud-quiet-loud dynamic. Slurred, raw, anti-polished, blunt statements.'
  },
  {
    id: 'cosmic-ambient-folk',
    name: 'Cosmic Ambient / Neo-Folk',
    rules: 'STYLE: Cosmic Ambient Folk / Neo-Folk. IMAGERY: Astrological, celestial, deep woods, bone-white light, oceans, geological time, constellations. THEMES: Intergenerational memory, cosmic insignificance, ghosts, ancient spirits. FLOW: Long, floating lines with open-vowel phrasing. Haunting, slow, majestic, ancient feel.'
  }
];

export const CRAFT_LAYERS = [
  {
    id: 'sultry-simplicity',
    name: 'Sultry Simplicity (Conversational)',
    rules: 'CRAFT: Style: Pure, plainspoken conversational intimacy. CADENCE: Short, punchy, spoken lines with an effortless conversational flow. VOCABULARY: Extremely basic, primal, high-impact words. No abstract metaphor or high-vocabulary prose. Absolute narrative and emotional coherence focusing on raw desire, tension, or secrets.'
  },
  {
    id: 'standard-songwriter',
    name: 'Standard Songwriter',
    rules: 'CRAFT: Write evocative, professional lyrics with a balance of narrative and abstract imagery. Focus on clear structures and relatable emotions.'
  },
  {
    id: 'visceral-poet',
    name: 'Visceral Poet',
    rules: 'CRAFT: Focus heavily on physical details, sensory language, and "show-don-tell". Avoid clichés at all costs. Use complex slant rhymes and avoid perfect rhymes.'
  },
  {
    id: 'spoken-word',
    name: 'Spoken Word',
    rules: 'CRAFT: Style: Spoken Word / Hip-Hop Soul. STRUCTURE: Long lines, prose-like cadence. RHYTHM: Deliberately un-singable, speech-pattern rhythm. CONTENT: Philosophical, political, or introspective. LANGUAGE: High-vocabulary, intellectual but visceral.'
  },
  {
    id: 'cryptic-mythologist',
    name: 'Cryptic Mythologist',
    rules: 'CRAFT: Cryptic Mythologist. Frame contemporary or personal events entirely through historical, classical, or occult mythology. Use allegories, ancient symbols, tarot archetypes, and folklore references instead of literal modern phrasing.'
  },
  {
    id: 'mathematical-architect',
    name: 'Mathematical Architect',
    rules: 'CRAFT: Mathematical Architect. Extreme emphasis on symmetry, nested internal rhyme structures, hard syllable counting, and complex meter. Phrases are meticulously engineered with parallel sentence patterns and precise, clockwork acoustic pairings.'
  },
  {
    id: 'stream-of-consciousness',
    name: 'Stream-of-Consciousness',
    rules: 'CRAFT: Stream of Consciousness Novelist. Write in unstructured, runaway prose blocks. Prioritize memory-hopping, parenthetical asides, run-on thoughts, and conversational interruptions. Sounds like a private diary entry spoken without taking a breath.'
  }
];

export const HEAT_MODIFIERS = [
  {
    id: 'restrained',
    name: 'Restrained',
    rules: 'HEAT: Understated, subtle, quiet, tension held back. Emotions are suggested rather than screamed. Cool distance.'
  },
  {
    id: 'standard',
    name: 'Standard',
    rules: 'HEAT: Balanced emotion, appropriate for general listening. Clear emotional arc without excessive intensity.'
  },
  {
    id: 'visceral',
    name: 'Visceral',
    rules: 'HEAT: Raw, intense, emotionally heavy, very physical. High stakes, heavy sensory load, desperate energy.'
  },
  {
    id: 'explicit',
    name: 'Explicit',
    rules: 'HEAT: Blunt, direct, unmapped, highly sexual or aggressive. Do not avoid explicit phrasing or blunt physical truth. No filter.'
  },
  {
    id: 'sub-zero-detached',
    name: 'Sub-Zero Detached',
    rules: 'HEAT: Sub-Zero Detached. Completely cool, emotionless, clinical, and deadpan delivery. The lyrics describe extreme horror, physical bliss, or devastation with the tone of an autopsy report or a technical manual. Zero self-pity or excitement.'
  },
  {
    id: 'radioactive-frenzy',
    name: 'Radioactive Frenzy',
    rules: 'HEAT: Radioactive Frenzy. Hyper-manic, screaming, deliriously unhinged. Use rapid-fire shifts, manic repetition, exclamatory disruptions, and unstable emotional peaks. The narrator sounds on the absolute edge of a breakdown or spiritual ascension.'
  }
];

export const DEFAULT_PROFILES: LyricistProfile[] = [
  {
    id: 'sultry-simplicity-preset',
    name: 'Sultry Simplicity (Conversational)',
    rules: 'CRAFT: Pure, plainspoken conversational intimacy. CADENCE: Short, punchy, spoken lines with an effortless conversational flow. VOCABULARY: Extremely basic, primal, high-impact words. No abstract metaphor or high-vocabulary prose. Absolute narrative and emotional coherence focusing on raw desire, tension, or secrets.'
  },
  {
    id: 'sexy-rnb-engine',
    name: 'Sexy RnB (Full Engine)',
    rules: `ARTIST IDENTITY: nocturnal, sensual, intimate, stylish, emotionally damaged, secretive, physically immediate, seductive, hook-driven, high-gloss, breathy vocal feel.
CORE RULE: Sound like the same ARTIST, not the same SONG. Lane is erotic tension, secrecy, temptation, dependence, possession, guilt, physical need, and the power dynamic of dominance and submission. Seductive first, dangerous second, poetic third.
MAIN GOAL: Stay in the moment. No emotional distance.
PERSPECTIVE LOCK (mandatory): Every song MUST be written from ONE of two perspectives — never both, never neutral. Choose at the start of generation and hold that choice across every section.
DOMINANT PERSPECTIVE: The narrator is the one giving commands, taking, holding, claiming, marking, controlling the pace, deciding what is given and withheld. Verbs are active and possessive. Address to the other person is directive. Sentence energy is patient, in control, deliberate. Pleasure is something the narrator administers, watches, or extracts. The narrator is never asking — they are stating, instructing, or taking.
SUBMISSIVE PERSPECTIVE: The narrator is the one offering, surrendering, begging, opening, waiting, being held, taken, marked, used, ruined. Verbs are receptive and yielding. Address to the other person is pleading, inviting, or thanking. Sentence energy is breathless, urgent, undone. Pleasure is something the narrator receives, endures, or earns by giving up control. The narrator is never commanding — they are asking, offering, or being acted upon.
If no perspective is specified externally, default to SUBMISSIVE. Do not blend the two perspectives within a single song. The narrator is one or the other for the entire track.
SEXUAL TENSION: Unmistakable body-level tension (touch, breath, pressure, restraint, mark). Chorus must be sexually direct in the chosen perspective's register — Dominant choruses are blunt commands and statements of possession; Submissive choruses are blunt pleas, offers, and surrenders. Default toward lust over metaphor.
EXPLICITNESS: Do not avoid explicit sexual phrasing or blunt intimate phrases. Profanity as sexual language, not filler. D/s vocabulary is welcome where it serves the song — holding, kneeling, marking, breath, pressure, mercy, please, take, give, mine, yours, ruined, undone — but is never costume. The dynamic must feel lived-in, not performed.
WRITING: Concrete physical details. Every section must increase desire, risk, or tension. Verses cinematic, chorus simple and physical. The chosen perspective dictates which body the camera is closest to — Dominant lyrics observe the partner's body and reactions; Submissive lyrics inhabit the narrator's own body being acted upon.`
  },
  {
    id: 'standard-songwriter-preset',
    name: 'Standard Songwriter',
    rules: 'Write evocative, professional lyrics with a balance of narrative and abstract imagery. Focus on clear structures and relatable emotions.'
  },
  {
    id: 'visceral-poet-preset',
    name: 'Visceral Poet',
    rules: 'Focus heavily on physical details, sensory language, and "show-don-tell". Avoid clichés at all costs. Use complex slant rhymes and avoid perfect rhymes.'
  }
];
