import React from 'react';
import { Activity, Check, Music, Star, Flame, Waves } from 'lucide-react';

interface MetricGridProps {
  lyricsText: string;
}

export default function MetricGrid({ lyricsText }: MetricGridProps) {
  // Advanced phonetic syllable counting heuristic for English lyrics
  const countSyllables = (word: string) => {
    word = word.toLowerCase().trim().replace(/[^a-z]/g, '');
    if (!word) return 0;
    
    // Exact dictionary override for extremely common lyric terms
    const dict: Record<string, number> = {
      'yeah': 1, 'baby': 2, 'love': 1, 'tease': 1, 'scars': 1, 'scent': 1,
      'body': 2, 'lies': 1, 'eyes': 1, 'mind': 1, 'tied': 1, 'liar': 2,
      'the': 1, 'pre-chorus': 0, 'chorus': 0, 'verse': 0, 'intro': 0, 'outro': 0,
      'bridge': 0, 'solo': 0, 'beautiful': 3, 'please': 1, 'teasing': 2,
      'flinch': 1, 'reflection': 3, 'throat': 1, 'instability': 5, 'expose': 2,
      'permission': 3, 'carpet': 2, 'nothing': 2, 'every': 2, 'everyone': 3,
      'everything': 3, 'finger': 2, 'lingers': 2, 'linger': 2, 'pretend': 2,
    };
    if (dict[word] !== undefined) return dict[word];

    if (word.length <= 3) return 1;
    
    // Remove silent 'e' at the end of words (but preserve 'le' or 'ee')
    if (word.endsWith('e')) {
      if (!word.endsWith('le') && !word.endsWith('ee')) {
        word = word.slice(0, -1);
      }
    }
    
    // Remove past tense/plural suffixes that don't add syllables
    word = word.replace(/(?:[^laeiouy]es|[^cdglmnrt]ed)$/, '');
    
    // Count vowel clusters
    const vowelClusters = word.match(/[aeiouy]{1,3}/g);
    if (!vowelClusters) return 1;
    
    let count = vowelClusters.length;
    
    // Suffix/infix modifications for compound vowel sounds
    if (word.includes('ia') || word.includes('io') || word.includes('eo') || (word.includes('oa') && !word.includes('throat'))) {
      count += 1;
    }
    if (word.includes('ua') || word.includes('uo')) {
      count += 1;
    }
    
    return Math.max(1, count);
  };

  const countLineSyllables = (line: string) => {
    if (line.trim().startsWith('[') && line.trim().endsWith(']')) {
      return 0;
    }
    return line.split(/\s+/).reduce((acc, word) => acc + countSyllables(word), 0);
  };

  // Extract phonetic "rime" signature of a word for rhyme group matching
  const getRhymeSignature = (word: string) => {
    word = word.toLowerCase().trim().replace(/[^a-z]/g, '');
    if (!word || word.length < 2) return '';

    // Hardcoded exact rhyme-group overrides for high fidelity pop/R&B matching
    const customGroups = [
      { keys: ['stay', 'day', 'play', 'away', 'say', 'grey', 'gray'], sig: 'R_AY' },
      { keys: ['me', 'be', 'see', 'free', 'knee', 'knees', 'key', 'tease', 'please', 'breathe', 'it'], sig: 'R_EE' },
      { keys: ['eyes', 'lies', 'tied', 'mind', 'dice', 'find', 'liar', 'time', 'mine'], sig: 'R_AI' },
      { keys: ['linger', 'finger', 'ginger'], sig: 'R_INGER' },
      { keys: ['love', 'dove', 'glove', 'above', 'enough', 'touch'], sig: 'R_UV' },
      { keys: ['high', 'sky', 'fly', 'why', 'try', 'by', 'my'], sig: 'R_AI' },
      { keys: ['glow', 'show', 'know', 'go', 'low', 'no', 'slow'], sig: 'R_OH' },
      { keys: ['night', 'light', 'tight', 'fight', 'sight', 'white'], sig: 'R_ITE' }
    ];

    for (const group of customGroups) {
      if (group.keys.some(k => word === k || word.endsWith(k))) {
        return group.sig;
      }
    }

    // Capture the last vowel cluster and everything following it
    const vowelMatch = word.match(/[aeiouy]+[^aeiouy]*$/);
    if (vowelMatch) {
      return vowelMatch[0];
    }
    return word.slice(-2);
  };

  const linesRaw = lyricsText.split('\n');
  const lines: {
    index: number;
    text: string;
    isSectionLabel: boolean;
    syllableCount: number;
    rhymeLabel?: string;
  }[] = [];

  let currentSectionRhymes: Record<string, string> = {};
  let currentSectionLetterIdx = 0;
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  linesRaw.forEach((lineText, i) => {
    const isSectionLabel = lineText.trim().startsWith('[') && lineText.trim().endsWith(']');
    
    if (isSectionLabel) {
      // Reset rhyme matching scheme for each new section
      currentSectionRhymes = {};
      currentSectionLetterIdx = 0;
      lines.push({
        index: i + 1,
        text: lineText,
        isSectionLabel,
        syllableCount: 0
      });
    } else {
      const trimmed = lineText.trim();
      const syllableCount = countLineSyllables(lineText);
      
      let rhymeLabel: string | undefined;
      if (trimmed) {
        const words = trimmed.split(/\s+/);
        const lastWord = words[words.length - 1];
        const signature = getRhymeSignature(lastWord);
        
        if (signature) {
          if (currentSectionRhymes[signature]) {
            rhymeLabel = currentSectionRhymes[signature];
          } else {
            const letter = alphabet[currentSectionLetterIdx % alphabet.length];
            currentSectionRhymes[signature] = letter;
            rhymeLabel = letter;
            currentSectionLetterIdx++;
          }
        }
      }

      lines.push({
        index: i + 1,
        text: lineText,
        isSectionLabel: false,
        syllableCount,
        rhymeLabel
      });
    }
  });

  const activeLines = lines.filter(l => l.text.trim() && !l.isSectionLabel);
  const totalSyllables = activeLines.reduce((acc, l) => acc + l.syllableCount, 0);
  const averageSyllables = activeLines.length ? Math.round(totalSyllables / activeLines.length) : 0;

  // Real-time rhyme scheme cohesion and assonance metrics
  let totalMatches = 0;
  const uniqueSignatures = new Set<string>();
  let wordCountForAssonance = 0;
  let brightCount = 0; // A, E, Ay, Ee sounds
  let nocturnalCount = 0; // O, U, Ow sounds
  let sharpCount = 0; // I, Y, Ai sounds

  activeLines.forEach(l => {
    const words = l.text.trim().toLowerCase().split(/\s+/);
    if (words.length > 0) {
      const lastWord = words[words.length - 1];
      const sig = getRhymeSignature(lastWord);
      if (sig) {
        uniqueSignatures.add(sig);
      }
      
      // Compute global assonance vowel distribution
      words.forEach(w => {
        wordCountForAssonance++;
        if (w.match(/[ae]y|[ae]e|ee|ea|ai/)) brightCount++;
        else if (w.match(/o[ou]|ow|ou|u/)) nocturnalCount++;
        else if (w.match(/i|y/)) sharpCount++;
      });
    }
  });

  if (activeLines.length > 0 && uniqueSignatures.size > 0) {
    totalMatches = Math.round((1 - (uniqueSignatures.size / activeLines.length)) * 100);
  }

  const isConsistent = activeLines.length > 1 && (() => {
    const variance = activeLines.reduce((acc, l) => acc + Math.pow(l.syllableCount - averageSyllables, 2), 0) / activeLines.length;
    return variance < 8.5; // symmetrical / tight metric bounds
  })();

  // Sound character calculation
  const totalVowels = brightCount + nocturnalCount + sharpCount || 1;
  const brightPct = Math.round((brightCount / totalVowels) * 100);
  const nocturnalPct = Math.round((nocturnalCount / totalVowels) * 100);
  const sharpPct = Math.round((sharpCount / totalVowels) * 100);

  // Rhyme scheme color maps
  const RHYME_CLASSES: Record<string, { bg: string, text: string, border: string }> = {
    'A': { bg: 'bg-indigo-500/10 hover:bg-indigo-500/20', text: 'text-indigo-400', border: 'border-indigo-500/30' },
    'B': { bg: 'bg-emerald-500/10 hover:bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30' },
    'C': { bg: 'bg-rose-500/10 hover:bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/30' },
    'D': { bg: 'bg-amber-500/10 hover:bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30' },
    'E': { bg: 'bg-purple-500/10 hover:bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/30' },
    'F': { bg: 'bg-cyan-500/10 hover:bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/30' },
    'G': { bg: 'bg-pink-500/10 hover:bg-pink-500/20', text: 'text-pink-400', border: 'border-pink-500/30' },
  };

  const getRhymeStyle = (label: string) => {
    return RHYME_CLASSES[label] || { bg: 'bg-zinc-850', text: 'text-zinc-500', border: 'border-zinc-800' };
  };

  return (
    <div className="bg-zinc-950/60 border border-zinc-900 rounded-[32px] p-6 space-y-6 shadow-inner select-text" id="metric-grid-container">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-400 animate-pulse" />
          <div>
            <h4 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Lyrical Phonetical & Meter Analysis</h4>
            <p className="text-[9px] text-zinc-500 uppercase tracking-widest mt-0.5">Real-Time Syllabic Densities & Rhyme Pattern Recognition</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="text-right">
            <span className="block text-[8px] font-bold text-zinc-500 uppercase tracking-wider">Average syllables</span>
            <span className="text-xs font-black text-white font-mono">{averageSyllables || '--'}</span>
          </div>
          <div className="text-right border-l border-zinc-800 pl-4">
            <span className="block text-[8px] font-bold text-zinc-500 uppercase tracking-wider font-mono">Rhyme Density</span>
            <span className="text-xs font-black text-indigo-400 font-mono">{totalMatches}%</span>
          </div>
          <div className="text-right border-l border-zinc-800 pl-4">
            <span className="block text-[8px] font-bold text-zinc-500 uppercase tracking-wider">Cadence status</span>
            <span className={`text-[9px] font-black uppercase tracking-wider ${isConsistent ? 'text-green-400' : 'text-amber-400'}`}>
              {activeLines.length < 2 ? 'Calibrating...' : isConsistent ? 'Symmetric (Pure)' : 'Fluid / Dynamic'}
            </span>
          </div>
        </div>
      </div>

      {/* Vowel Assonance Palette (Sound Palette Chart) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-zinc-950/80 border border-zinc-900/60 rounded-2xl">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[8px] font-bold uppercase tracking-wider text-zinc-400">
            <span className="flex items-center gap-1"><Star className="w-2.5 h-2.5 text-yellow-400" /> Bright Vowels (A, E)</span>
            <span className="font-mono text-zinc-500">{brightPct}%</span>
          </div>
          <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
            <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${brightPct}%` }} />
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[8px] font-bold uppercase tracking-wider text-zinc-400">
            <span className="flex items-center gap-1"><Flame className="w-2.5 h-2.5 text-rose-500" /> Nocturnal Vowels (O, U)</span>
            <span className="font-mono text-zinc-500">{nocturnalPct}%</span>
          </div>
          <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
            <div className="h-full bg-rose-500 rounded-full" style={{ width: `${nocturnalPct}%` }} />
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[8px] font-bold uppercase tracking-wider text-zinc-400">
            <span className="flex items-center gap-1"><Waves className="w-2.5 h-2.5 text-indigo-400" /> Sharp Vowels (I, Y)</span>
            <span className="font-mono text-zinc-500">{sharpPct}%</span>
          </div>
          <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-400 rounded-full" style={{ width: `${sharpPct}%` }} />
          </div>
        </div>
      </div>

      {/* The Lines List Grid */}
      <div className="max-h-[240px] overflow-y-auto rounded-2xl border border-zinc-900/60 custom-scrollbar pr-1 divide-y divide-zinc-950">
        {lines.map((line, i) => {
          if (!line.text.trim()) {
            return (
              <div key={i} className="py-1 px-4 text-[9px] text-zinc-800 italic" id={`empty-line-${i}`}>
                (Blank break spacing)
              </div>
            );
          }

          if (line.isSectionLabel) {
            return (
              <div key={i} className="py-2.5 px-4 bg-zinc-950/40 text-[9px] font-black text-indigo-400 uppercase tracking-widest flex items-center justify-between" id={`section-label-${i}`}>
                <span>{line.text}</span>
                <span className="text-[7.5px] font-mono text-zinc-600">RHYME SCHEME RESET</span>
              </div>
            );
          }

          const relativeDiff = averageSyllables ? line.syllableCount - averageSyllables : 0;
          const isOutlier = Math.abs(relativeDiff) > 4;
          const rStyle = line.rhymeLabel ? getRhymeStyle(line.rhymeLabel) : null;

          return (
            <div key={i} className="py-2.5 px-4 hover:bg-zinc-900/30 flex items-center justify-between gap-4 transition-all" id={`metric-line-${line.index}`}>
              <div className="flex items-center gap-3 overflow-hidden min-w-0">
                <span className="text-[8px] font-mono text-zinc-600 font-bold shrink-0">{line.index}</span>
                
                {/* Colored Rhyme scheme tag */}
                {line.rhymeLabel && rStyle ? (
                  <span className={`w-4 h-4 rounded-full border text-[8.5px] font-black font-mono flex items-center justify-center shrink-0 ${rStyle.bg} ${rStyle.text} ${rStyle.border}`} title={`Rhyme match group ${line.rhymeLabel}`}>
                    {line.rhymeLabel}
                  </span>
                ) : (
                  <div className="w-4 shrink-0" />
                )}

                <p className="text-xs text-zinc-300 font-medium truncate leading-relaxed select-text">{line.text}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {/* Visual meter bar */}
                <div className="w-16 h-1.5 bg-zinc-900 rounded-full overflow-hidden flex">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${
                      isOutlier ? 'bg-amber-500' : 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]'
                    }`}
                    style={{ width: `${Math.min(100, (line.syllableCount / 20) * 100)}%` }}
                  />
                </div>
                
                {/* Badge count */}
                <span className={`w-8 text-center text-[10px] font-black font-mono rounded px-1.5 py-0.5 ${
                  isOutlier 
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/10' 
                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                }`}>
                  {line.syllableCount}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 bg-zinc-950/20 border border-white/[0.01] rounded-2xl text-[9px] text-zinc-500 leading-relaxed font-sans flex items-start gap-2 select-text">
        <Check className="w-4 h-4 text-green-500/80 shrink-0 mt-0.5" />
        <span>
          <strong>Real-Time Auditory Analysis:</strong> End-word sound clustering uses phonetics matching. Symmetrical syllable flows (Symmetric status) create the highest level of natural flow and listener resonance for vocal production, while skewed lines add dynamic acoustic interest.
        </span>
      </div>
    </div>
  );
}
