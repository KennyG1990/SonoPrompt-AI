import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { 
  Sparkles, 
  Copy, 
  Check, 
  Loader2, 
  Wand2, 
  Edit3, 
  RefreshCw, 
  Music, 
  FileText, 
  Library, 
  Activity, 
  Monitor, 
  GitCompare,
  Wand,
  Sliders,
  ChevronRight,
  Download,
  Share2
} from 'lucide-react';
import MetricGrid from './MetricGrid';
import SonicRadarChart from './SonicRadarChart';
import WaveformVisualizer from './WaveformVisualizer';
import StudioKnob from './StudioKnob';
import StyleSandbox from './StyleSandbox';
import { ExtractedProfile, LyricSegment, SonicDNA } from '../services/geminiService';

const countLineSyllables = (text: string): number => {
  const words = text.trim().split(/\s+/);
  if (words.length === 0 || (words.length === 1 && words[0] === "")) return 0;
  return words.reduce((acc, word) => {
    let cleaned = word.toLowerCase().replace(/[^a-z]/g, '');
    if (cleaned.length === 0) return acc;
    if (cleaned.length <= 3) return acc + 1;
    cleaned = cleaned.replace(/(?:es|ed|e)$/, '');
    cleaned = cleaned.replace(/^y/, '');
    const vowels = cleaned.match(/[aeiouy]{1,2}/g);
    return acc + (vowels ? vowels.length : 1);
  }, 0);
};

interface AnalyzeResultViewProps {
  result: string | null;
  extractedProfile: ExtractedProfile | null;
  copiedId: string | null;
  generatedLyrics: LyricSegment[] | null;
  lyricsExcerpt: string | null;
  songTitle: string | null;
  moodVisualUrl: string | null;
  isGeneratingMoodVisual: boolean;
  isDetectingLyrics: boolean;
  detectedLyrics: string | null;
  lyricalDNADecryption: string | null;
  lyricsPrompt: string | null;
  isGeneratingRewrite: boolean;
  rewritingSegmentIndex: number | null;
  editingSegmentIndex: number | null;
  rewriteInstruction: string;
  rewriteOptions: string[] | null;
  segmentEditValue: string;
  isGeneratingTitle: boolean;
  isGhostwriting: boolean;
  isBoothMode: boolean;

  handleCopy: (text: string, id: string) => void;
  handleReset: () => void;
  handleGenerateVisual: () => void;
  handleDetectLyricalDNA: () => void;
  handleRegenerateSegment: (index: number) => void;
  setRewritingSegmentIndex: (index: number | null) => void;
  setRewriteOptions: (options: string[] | null) => void;
  setRewriteInstruction: (instruction: string) => void;
  handleRewriteSegment: (index: number) => void;
  commitRewriteOption: (index: number, option: string) => void;
  setEditingSegmentIndex: (index: number | null) => void;
  setSegmentEditValue: (value: string) => void;
  setGeneratedLyrics: (lyrics: LyricSegment[]) => void;
  setIsBoothMode: (booth: boolean) => void;
  handleSuggestTitle: () => void;
  handleGhostwriteLine: (index: number) => void;
  isAbstracting: boolean;
  handleAbstractDNA: () => void;
  updateProfileField: (key: keyof ExtractedProfile, value: string) => void;
  updateSonicDNA?: (dna: SonicDNA) => void;
  injectVocalTags: boolean;
  setInjectVocalTags: (val: boolean) => void;
  rhymeComplexity: string;
  setRhymeComplexity: (val: string) => void;
  emotionalArc: string;
  setEmotionalArc: (val: string) => void;
  instrumentalPacing: string;
  setInstrumentalPacing: (val: string) => void;

  onDeployToStudio: () => void;
  abstractionMode: 'abstract' | 'grounded';
  setAbstractionMode: (val: 'abstract' | 'grounded') => void;
  abstractionLevel: number;
  setAbstractionLevel: (val: number) => void;
}

export default function AnalyzeResultView({
  result,
  extractedProfile,
  copiedId,
  generatedLyrics,
  lyricsExcerpt,
  songTitle,
  moodVisualUrl,
  isGeneratingMoodVisual,
  isDetectingLyrics,
  detectedLyrics,
  lyricalDNADecryption,
  lyricsPrompt,
  isGeneratingRewrite,
  rewritingSegmentIndex,
  editingSegmentIndex,
  rewriteInstruction,
  rewriteOptions,
  segmentEditValue,
  isGeneratingTitle,
  isGhostwriting,
  isBoothMode,

  handleCopy,
  handleReset,
  handleGenerateVisual,
  handleDetectLyricalDNA,
  handleRegenerateSegment,
  setRewritingSegmentIndex,
  setRewriteOptions,
  setRewriteInstruction,
  handleRewriteSegment,
  commitRewriteOption,
  setEditingSegmentIndex,
  setSegmentEditValue,
  setGeneratedLyrics,
  setIsBoothMode,
  handleSuggestTitle,
  handleGhostwriteLine,
  isAbstracting,
  handleAbstractDNA,
  updateProfileField,
  updateSonicDNA,
  injectVocalTags,
  setInjectVocalTags,
  rhymeComplexity,
  setRhymeComplexity,
  emotionalArc,
  setEmotionalArc,
  instrumentalPacing,
  setInstrumentalPacing,

  onDeployToStudio,
  abstractionMode,
  setAbstractionMode,
  abstractionLevel,
  setAbstractionLevel,
}: AnalyzeResultViewProps) {
  const [workspaceTab, setWorkspaceTab] = useState<'lyrics' | 'report'>('report');

  useEffect(() => {
    if (generatedLyrics) {
      setWorkspaceTab('lyrics');
    } else {
      setWorkspaceTab('report');
    }
  }, [generatedLyrics]);

  const getSunoInjectedLabel = (label: string) => {
    if (!injectVocalTags) return label;
    const lowerLabel = label.toLowerCase();
    if (lowerLabel.includes('chorus')) return '[Build] ' + label;
    if (lowerLabel.includes('bridge')) return '[Beat Drop] ' + label;
    if (lowerLabel.includes('intro')) return '[Acapella] ' + label;
    if (lowerLabel.includes('outro') || lowerLabel.includes('end')) return '[Fade Out] ' + label;
    if (lowerLabel.includes('solo') || lowerLabel.includes('instrumental')) return '[Instrumental Solo] ' + label;
    return label;
  };

  const getFormattedSunoLyrics = () => {
    if (!generatedLyrics) return '';
    const lyricsText = generatedLyrics.map(s => {
      let label = `[${s.label}]`;
      if (injectVocalTags) {
         const lowerLabel = s.label.toLowerCase();
         if (lowerLabel.includes('chorus')) {
           label = `[Build]\n[Chorus]`;
         } else if (lowerLabel.includes('bridge')) {
           label = `[Beat Drop]\n[Bridge]`;
         } else if (lowerLabel.includes('intro')) {
           label = `[Intro]\n[Acapella]`;
         } else if (lowerLabel.includes('outro') || lowerLabel.includes('end')) {
           label = `[Outro]\n[Fade Out]`;
         } else if (lowerLabel.includes('solo') || lowerLabel.includes('instrumental')) {
           label = `[Instrumental Solo]\n${label}`;
         }
      }
      return `${label}\n${s.text}`;
    }).join('\n\n');

    const title = songTitle ? `Title: ${songTitle}` : 'Title: Untitled';
    const style = extractedProfile?.stylePrompt || extractedProfile?.musicalPrompt ? `Style Prompt: ${extractedProfile.stylePrompt || extractedProfile.musicalPrompt}` : '';
    
    return [title, style, '', lyricsText].filter(Boolean).join('\n');
  };

  const downloadTextLyrics = () => {
    if (!generatedLyrics) return;
    const title = songTitle || "Untitled Song";
    let text = `# ${title}\n`;
    if (extractedProfile) {
      text += `\n## Acoustic Profile\n`;
      text += `- **Artist Persona**: ${extractedProfile.vocalPersona || 'N/A'}\n`;
      text += `- **Emotional Tone**: ${extractedProfile.emotionalTone || 'N/A'}\n`;
      text += `- **Atmosphere**: ${extractedProfile.environment || 'N/A'}\n`;
      text += `- **Thematic Focus**: ${extractedProfile.lyricalTheme || 'N/A'}\n\n`;
    }
    text += `## Lead Vocal Score\n\n`;
    generatedLyrics.forEach((seg) => {
      text += `[${seg.label}]\n${seg.text}\n`;
      if (seg.explanation) {
        text += `*Coaching cue: ${seg.explanation}*\n`;
      }
      text += `\n`;
    });

    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_lyrics.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadJsonProfile = () => {
    if (!extractedProfile) return;
    const title = songTitle || "Untitled";
    const profileData = {
      songTitle: title,
      profile: extractedProfile,
      lyricsPrompt,
    };
    const blob = new Blob([JSON.stringify(profileData, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_profile.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500" id="analyze-result-container">
      {/* DAW Header Panel */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 bg-zinc-900/40 border border-zinc-800/60 p-4 rounded-xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-sm">
             {generatedLyrics ? <FileText className="w-5 h-5" /> : <Library className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-lg font-black text-white tracking-tight">
              {generatedLyrics ? 'STUDIO WORKSPACE' : 'SONIC ANALYSIS'}
            </h2>
            <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono">SIGNAL: {songTitle || 'EXTERNAL'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onDeployToStudio}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(99,102,241,0.2)] flex items-center gap-1.5 active:scale-95 cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" /> Deploy Style
          </button>
          <button 
            onClick={handleReset} 
            className="px-4 py-2 bg-zinc-950 hover:bg-zinc-900 text-zinc-500 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-widest border border-zinc-900 transition-all active:scale-95 cursor-pointer"
          >
            Reset Session
          </button>
        </div>
      </div>

      {!extractedProfile ? (
        /* Full width for Compare Mode / Analysis when no profile exists */
        <div className="space-y-6">
          {result && (
            <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-3xl p-6 md:p-8 glass-card relative group shadow-2xl">
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleCopy(result, 'report')}
                  className="p-2 bg-zinc-950 border border-zinc-900 rounded-lg text-zinc-500 hover:text-indigo-400 transition-all shadow-md cursor-pointer"
                >
                  {copiedId === 'report' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <div className="prose prose-invert prose-indigo max-w-none prose-p:leading-relaxed prose-headings:text-white prose-sm text-zinc-300 font-sans select-text">
                 <ReactMarkdown>{result}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Unified Side-Dockable Grid Layout (Fix B) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SIDEBAR: Acoustic Engine Monitor & Steerable Control Panel (Racks) */}
          <div className="lg:col-span-5 space-y-6 bg-zinc-950/30 border border-zinc-900 p-5 rounded-3xl h-fit shadow-xl">
            
            {/* 1. Waveform Signal Monitor */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest font-mono">Signal Tension Waveform</h3>
              </div>
              <WaveformVisualizer
                fileName={songTitle || "MASTER REFERENCE TENSION WAVEFORM"}
                themeColor="emerald"
              />
            </div>

            {/* 2. Sonic Signature Radar Chart */}
            {extractedProfile.sonicDNA && (
              <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-2xl p-4 glass-card">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-5 h-5 rounded bg-orange-500/10 flex items-center justify-center text-orange-400 border border-orange-500/20">
                    <Activity className="w-3 h-3" />
                  </div>
                  <h3 className="text-[9px] font-black text-zinc-300 uppercase tracking-widest">Sonic DNA Signature</h3>
                </div>
                <div className="aspect-square flex items-center justify-center max-w-[220px] mx-auto w-full">
                  <SonicRadarChart data={extractedProfile.sonicDNA} onChange={updateSonicDNA} />
                </div>
              </div>
            )}

            {/* 3. Studio Steering Controls (DAW Hardware Racks) */}
            <div className="space-y-4 border-t border-zinc-900/80 pt-4">
              <div className="flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                <h3 className="text-[10px] font-black text-white uppercase tracking-widest">Creative Steering Dock</h3>
              </div>

              {/* Racks A, B, C: Studio Knobs Grid */}
              <div className="grid grid-cols-5 gap-2 bg-zinc-950/20 p-2 border border-zinc-900 rounded-2xl">
                <StudioKnob
                  label="Rhyme"
                  value={rhymeComplexity}
                  onChange={setRhymeComplexity}
                  options={[
                    { value: 'default', label: 'Natural' },
                    { value: 'slant', label: 'Slant' },
                    { value: 'multi', label: 'Complex' },
                    { value: 'narrative', label: 'Free' }
                  ]}
                  color="indigo"
                />
                <StudioKnob
                  label="Curve"
                  value={emotionalArc}
                  onChange={setEmotionalArc}
                  options={[
                    { value: 'static', label: 'Static' },
                    { value: 'upward', label: 'Upward' },
                    { value: 'downward', label: 'Downward' },
                    { value: 'waves', label: 'Oscillate' },
                    { value: 'climax', label: 'Climax' }
                  ]}
                  color="amber"
                />
                <StudioKnob
                  label="Pacing"
                  value={instrumentalPacing}
                  onChange={setInstrumentalPacing}
                  options={[
                    { value: 'default', label: 'Standard' },
                    { value: 'balanced', label: 'Balanced' },
                    { value: 'cinematic', label: 'Spacious' }
                  ]}
                  color="emerald"
                />
                <StudioKnob
                  label="Mode"
                  value={abstractionMode}
                  onChange={(val) => setAbstractionMode(val as 'abstract' | 'grounded')}
                  options={[
                    { value: 'abstract', label: 'Abstract' },
                    { value: 'grounded', label: 'Grounded' }
                  ]}
                  color="rose"
                />
                <div className="flex flex-col gap-1.5 p-2 rounded-xl bg-zinc-900 border border-zinc-800">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-wider">
                    Abstraction ({abstractionLevel}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={abstractionLevel}
                    onChange={(e) => setAbstractionLevel(parseInt(e.target.value))}
                    className="w-full accent-rose-500"
                  />
                </div>

              </div>

              {/* Rack D: Vocal Metadata Tags toggle */}
              <div className="space-y-1.5">
                <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest block pl-0.5">Suno / Udio Vocal Tags</span>
                <button
                  type="button"
                  onClick={() => setInjectVocalTags(!injectVocalTags)}
                  className={`w-full py-2.5 px-3 rounded-xl text-[9px] font-mono font-black transition-all border cursor-pointer ${
                    injectVocalTags 
                      ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30 shadow-[0_0_10px_rgba(99,102,241,0.15)]' 
                      : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700'
                  }`}
                >
                  {injectVocalTags ? '• VOCAL_TAGS_ACTIVE' : '• VOCAL_TAGS_BYPASS'}
                </button>
              </div>

              {/* Rack E: Artist Vocal Profile Metadata */}
              <div className="space-y-3 border-t border-zinc-900/80 pt-3">
                <div className="flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5 text-orange-400" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400 font-mono">Artist Persona</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <span className="text-[8px] text-zinc-500 uppercase font-black tracking-widest">Persona</span>
                    <input 
                      type="text" 
                      value={extractedProfile.vocalPersona} 
                      onChange={(e) => updateProfileField('vocalPersona', e.target.value)} 
                      className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] text-zinc-500 uppercase font-black tracking-widest">Tone</span>
                    <input 
                      type="text" 
                      value={extractedProfile.emotionalTone} 
                      onChange={(e) => updateProfileField('emotionalTone', e.target.value)} 
                      className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                    />
                  </div>
                </div>
              </div>

              {/* Rack F: Atmospheric Dynamics */}
              <div className="space-y-3 border-t border-zinc-900/80 pt-3">
                <div className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400 font-mono">Atmospheric Blueprint</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <span className="text-[8px] text-zinc-500 uppercase font-black tracking-widest">Atmosphere</span>
                    <input 
                      type="text" 
                      value={extractedProfile.environment || ''} 
                      onChange={(e) => updateProfileField('environment', e.target.value)} 
                      className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] text-zinc-500 uppercase font-black tracking-widest">Sensory</span>
                    <input 
                      type="text" 
                      value={extractedProfile.sensoryPalette || ''} 
                      onChange={(e) => updateProfileField('sensoryPalette', e.target.value)} 
                      className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] text-zinc-500 uppercase font-black tracking-widest">Physical Motif</span>
                    <input 
                      type="text" 
                      value={extractedProfile.physicalMotif || ''} 
                      onChange={(e) => updateProfileField('physicalMotif', e.target.value)} 
                      className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] text-zinc-500 uppercase font-black tracking-widest">Chorus Style</span>
                    <input 
                      type="text" 
                      value={extractedProfile.chorusBehavior || ''} 
                      onChange={(e) => updateProfileField('chorusBehavior', e.target.value)} 
                      className="w-full bg-zinc-950 border border-zinc-900 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                    />
                  </div>
                </div>
              </div>

              {/* Rack G: Narrative & Theme */}
              <div className="space-y-2 border-t border-zinc-900/80 pt-3">
                <div className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-teal-400" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400 font-mono">Thematic Core Focus</span>
                </div>
                <textarea
                  value={extractedProfile.lyricalTheme || ''}
                  onChange={(e) => updateProfileField('lyricalTheme', e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-900 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 min-h-[70px] font-medium leading-relaxed resize-none font-sans font-bold"
                />
              </div>

              {/* Rack H: Suno/Udio Custom Prompt Generators */}
              {(extractedProfile.musicalPrompt || extractedProfile.stylePrompt) && (
                <div className="space-y-3 border-t border-zinc-900/80 pt-3 bg-zinc-900/10 p-3 rounded-2xl border border-zinc-800/20">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400 font-mono">AI Custom Prompts</span>
                    <button
                      type="button"
                      onClick={handleAbstractDNA}
                      disabled={isAbstracting}
                      className="text-[8px] font-black uppercase text-indigo-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {isAbstracting ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : (abstractionMode === 'grounded' ? 'De-Identify DNA Pass' : 'Abstract Pass')}
                    </button>
                  </div>
                  {extractedProfile.musicalPrompt && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[7.5px] font-bold text-zinc-500 uppercase tracking-widest">Musical DNA Prompt</span>
                        <button onClick={() => handleCopy(extractedProfile.musicalPrompt || '', 'music-gen')} className="text-zinc-600 hover:text-white text-[8px] font-bold uppercase transition-colors">
                          {copiedId === 'music-gen' ? '✓ Copied' : 'Copy'}
                        </button>
                      </div>
                      <div className="p-2.5 bg-zinc-950 rounded-lg border border-zinc-900 max-h-[80px] overflow-y-auto">
                        <p className="text-[10px] text-zinc-500 font-mono leading-relaxed">{extractedProfile.musicalPrompt}</p>
                      </div>
                    </div>
                  )}
                  {extractedProfile.stylePrompt !== undefined && (
                    <StyleSandbox
                      stylePrompt={extractedProfile.stylePrompt || ''}
                      onChange={(val) => updateProfileField('stylePrompt', val)}
                    />
                  )}
                </div>
              )}

              {/* Master Lyrical Blueprint Prompt */}
              {lyricsPrompt && (
                <div className="bg-zinc-900/10 p-3 rounded-2xl border border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500">Master Prompt Blueprint</span>
                    <button
                      onClick={() => handleCopy(lyricsPrompt, 'master-lyrics-prompt')}
                      className="text-[8px] font-bold uppercase text-zinc-400 hover:text-white"
                    >
                      {copiedId === 'master-lyrics-prompt' ? '✓ Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="p-2.5 bg-zinc-950/60 border border-zinc-900/60 rounded-xl text-[9px] font-mono text-zinc-500 text-left max-h-[80px] overflow-y-auto custom-scrollbar select-text leading-relaxed">
                    {lyricsPrompt}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: The Main Project Workspace Canvas */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Workspace Column Header - Active Canvas Tabs */}
            <div className="flex items-center justify-between border-b border-zinc-900 pb-2.5">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setWorkspaceTab('lyrics')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border cursor-pointer ${
                    workspaceTab === 'lyrics'
                      ? 'bg-zinc-900 border-zinc-800 text-indigo-400 shadow-sm'
                      : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/20'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  Lead Vocal Score
                </button>
                <button
                  onClick={() => setWorkspaceTab('report')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border cursor-pointer ${
                    workspaceTab === 'report'
                      ? 'bg-zinc-900 border-zinc-800 text-indigo-400 shadow-sm'
                      : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/20'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  Acoustic DNA Report
                </button>
              </div>

              <div className="text-[8px] font-mono font-black text-zinc-600 uppercase tracking-widest hidden md:block">
                ACTIVE WORKSPACE CANVAS
              </div>
            </div>

            {/* Render selected canvas */}
            <AnimatePresence mode="wait">
              {workspaceTab === 'lyrics' ? (
                <motion.div
                  key="lyrics-canvas"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* Lyric Workspace Contents */}
                  {!generatedLyrics ? (
                    /* Decrypt Master Lyrical DNA button */
                    <div className="bg-zinc-900/20 border border-dashed border-zinc-800/80 rounded-2xl p-8 text-center max-w-2xl mx-auto space-y-4">
                      <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 mx-auto border border-indigo-500/20 shadow-sm">
                        <Sparkles className="w-6 h-6 animate-pulse" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-xs font-black text-white uppercase tracking-wider">Decrypt Lyrical DNA & Transcripts</h3>
                        <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
                          Extract original lyrics, identify phonetic rhyme schemes, line structures, and deconstruct vocal delivery directly from the master audio reference.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleDetectLyricalDNA}
                        disabled={isDetectingLyrics}
                        className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-2 mx-auto shadow-lg shadow-indigo-500/10 active:scale-95 cursor-pointer"
                      >
                        <Wand className="w-3.5 h-3.5" /> Decrypt Master Lyrical DNA
                      </button>
                    </div>
                  ) : (
                    /* Generated Lyric Blocks (Preserving full score features) */
                    <div className="space-y-6">
                      {/* Title Bar & Synergy Banner */}
                      <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-xl p-5 glass-card flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                            <Music className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-[8px] text-indigo-500 uppercase tracking-widest font-black font-mono">Lead Vocal Score</p>
                            <div className="flex items-center gap-2">
                              <h3 className="text-xl font-black text-white uppercase tracking-tight">{songTitle || "UNTITLED MASTER"}</h3>
                              <button 
                                onClick={handleSuggestTitle}
                                disabled={isGeneratingTitle}
                                className="p-1 text-zinc-500 hover:text-white transition-colors cursor-pointer"
                                title="Suggest New Title"
                              >
                                <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingTitle ? 'animate-spin' : ''}`} />
                              </button>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => setIsBoothMode(true)}
                            className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                            title="Open Immersive Vocal Recording Booth"
                          >
                            <Library className="w-3.5 h-3.5 text-indigo-400" /> Booth Mode
                          </button>
                          
                          <button
                            onClick={downloadTextLyrics}
                            className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                            title="Export Song Sheet as Markdown (.md)"
                          >
                            <Download className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> Song Sheet
                          </button>

                          <button
                            onClick={downloadJsonProfile}
                            className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                            title="Export Style Profile as JSON"
                          >
                            <Share2 className="w-3.5 h-3.5 text-amber-400" /> Export Profile
                          </button>

                          <button 
                            onClick={() => {
                              const lyricsText = getFormattedSunoLyrics();
                              handleCopy(lyricsText, 'lyrics-all');
                            }}
                            className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-lg text-zinc-500 hover:text-white transition-all shadow-md cursor-pointer"
                            title="Copy Full Master Track for Suno (Title, Style, Lyrics)"
                          >
                            {copiedId === 'lyrics-all' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Syllable Matrix Grid */}
                      <div className="bg-zinc-900/10 rounded-xl p-1">
                        <MetricGrid lyricsText={generatedLyrics.map(s => `[${s.label}]\n${s.text}`).join('\n\n')} />
                      </div>

                      {/* Lyrics Segments */}
                      <div className="space-y-4">
                        {generatedLyrics.map((segment, index) => (
                          <div key={index} className="bg-zinc-950/40 border border-zinc-900 rounded-xl overflow-hidden group hover:border-indigo-500/30 transition-all duration-300 p-5 space-y-4 relative">
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest font-mono group-hover:text-indigo-400 transition-colors">{getSunoInjectedLabel(segment.label)}</span>
                              {/* Touch viewports: opacity-60 to keep them discoverable, group-hover on desktop */}
                              <div className="flex gap-1.5 opacity-60 hover:opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                                <button 
                                  onClick={() => handleRegenerateSegment(index)} 
                                  className="p-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-500 hover:text-indigo-400 transition-all cursor-pointer"
                                  title="Regenerate Section (Context Aware)"
                                >
                                  <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingRewrite && rewritingSegmentIndex === index ? 'animate-spin text-indigo-400' : ''}`} />
                                </button>
                                <button 
                                  onClick={() => { setRewritingSegmentIndex(index); setRewriteOptions(null); setRewriteInstruction(''); }} 
                                  className="p-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-500 hover:text-indigo-400 transition-all cursor-pointer"
                                  title="Custom Rewrite"
                                >
                                  <Wand2 className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => { setEditingSegmentIndex(index); setSegmentEditValue(segment.text); }} 
                                  className="p-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-500 hover:text-white transition-all cursor-pointer"
                                  title="Manual Edit"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Rewrite form */}
                            {rewritingSegmentIndex === index ? (
                              <div className="space-y-3 p-3 bg-zinc-900/60 rounded-lg border border-zinc-800/80">
                                <div className="relative">
                                  <input
                                    type="text"
                                    value={rewriteInstruction}
                                    onChange={(e) => setRewriteInstruction(e.target.value)}
                                    placeholder="How should I rewrite? (e.g. 'Make it more abstract', 'Add slant rhymes')"
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder:text-zinc-700"
                                    onKeyDown={(e) => e.key === 'Enter' && handleRewriteSegment(index)}
                                  />
                                  <button
                                    onClick={() => handleRewriteSegment(index)}
                                    disabled={isGeneratingRewrite || !rewriteInstruction.trim()}
                                    className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-indigo-600 font-black text-[9px] uppercase tracking-wider text-white rounded-md hover:bg-indigo-500 transition-all disabled:opacity-50 cursor-pointer"
                                  >
                                    {isGeneratingRewrite ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'REWRITE'}
                                  </button>
                                </div>

                                {rewriteOptions && (
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                                    {rewriteOptions.map((option, i) => (
                                      <button
                                        key={i}
                                        onClick={() => commitRewriteOption(index, option)}
                                        className="text-left p-3 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-lg transition-all group/opt relative cursor-pointer"
                                      >
                                        <p className="text-[11px] font-bold text-zinc-300 italic">"{option}"</p>
                                        <span className="text-[8px] font-mono text-indigo-400 uppercase mt-2 block opacity-0 group-hover/opt:opacity-100 transition-opacity">Option {i + 1} - Select</span>
                                      </button>
                                    ))}
                                  </div>
                                )}

                                <div className="flex justify-end pt-1">
                                  <button 
                                    onClick={() => { setRewritingSegmentIndex(null); setRewriteOptions(null); setRewriteInstruction(''); }} 
                                    className="text-[9px] font-black uppercase tracking-widest text-zinc-600 hover:text-white cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : editingSegmentIndex === index ? (
                              <div className="space-y-4 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-900/80 animate-in slide-in-from-bottom duration-300">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                  {/* Left input area */}
                                  <div className="md:col-span-8 space-y-1.5 font-sans text-left">
                                    <label className="text-[8px] font-black uppercase tracking-widest text-zinc-500 font-mono pl-0.5">Live Lyrical Score Canvas</label>
                                    <textarea
                                      value={segmentEditValue}
                                      onChange={(e) => setSegmentEditValue(e.target.value)}
                                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 min-h-[160px] font-mono leading-relaxed resize-y"
                                      placeholder="Write your lyrics here..."
                                    />
                                  </div>

                                  {/* Right Real-time Meter Analysis */}
                                  <div className="md:col-span-4 bg-zinc-900/10 border border-zinc-900 p-3.5 rounded-xl flex flex-col justify-between text-left">
                                    <div className="space-y-3">
                                      <div className="flex items-center justify-between">
                                        <span className="text-[8px] font-black uppercase tracking-widest text-indigo-400 font-mono">Meter HUD (Live)</span>
                                        <span className="text-[7px] font-mono text-zinc-600 bg-zinc-950 px-1.5 py-0.5 rounded">Analysis</span>
                                      </div>
                                      <div className="space-y-2 max-h-[120px] overflow-y-auto custom-scrollbar pr-1">
                                        {segmentEditValue.split('\n').map((line, lIdx) => {
                                          if (line.trim().length === 0) return null;
                                          const sylCount = countLineSyllables(line);
                                          let barColor = "bg-zinc-700";
                                          if (sylCount > 0 && sylCount <= 6) barColor = "bg-teal-500/80";
                                          else if (sylCount > 6 && sylCount <= 12) barColor = "bg-indigo-500/80";
                                          else if (sylCount > 12) barColor = "bg-amber-500/80";

                                          return (
                                            <div key={lIdx} className="flex items-center justify-between gap-2 text-[10px]">
                                              <span className="text-zinc-400 font-mono truncate max-w-[120px]">{line}</span>
                                              <div className="flex items-center gap-1.5 shrink-0">
                                                <div className="w-12 bg-zinc-950 h-1 rounded-full overflow-hidden">
                                                  <div className={`h-full ${barColor} transition-all duration-300`} style={{ width: `${Math.min(100, (sylCount / 16) * 100)}%` }} />
                                                </div>
                                                <span className="text-[8px] font-mono font-black text-zinc-400 w-3 text-right">{sylCount}</span>
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                    <div className="border-t border-zinc-900/60 pt-2 text-[8px] text-zinc-500 leading-normal font-sans">
                                      <span className="font-bold text-zinc-400 uppercase tracking-wide block mb-0.5">Rhythmic Balance</span>
                                      Target matching syllable structures between successive lines to construct clean, intuitive hooks and verses.
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-col sm:flex-row justify-between items-center gap-2 pt-2 border-t border-zinc-900">
                                  <div className="flex items-center gap-2">
                                    <button 
                                      onClick={() => handleGhostwriteLine(index)}
                                      disabled={isGhostwriting}
                                      className="px-4 py-1.5 bg-zinc-900 border border-zinc-800 text-indigo-400 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer disabled:opacity-50"
                                    >
                                      {isGhostwriting ? (
                                        <>
                                          <Loader2 className="w-3 h-3 animate-spin text-indigo-400" /> Writing...
                                        </>
                                      ) : (
                                        <>
                                          <Sparkles className="w-3 h-3 text-indigo-400 animate-pulse" /> Ghostwrite Assist
                                        </>
                                      )}
                                    </button>
                                  </div>
                                  
                                  <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                    <button 
                                      onClick={() => setEditingSegmentIndex(null)} 
                                      className="px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-zinc-500 hover:text-white cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                    <button 
                                      onClick={() => {
                                        const newLyrics = [...generatedLyrics];
                                        newLyrics[index].text = segmentEditValue;
                                        setGeneratedLyrics(newLyrics);
                                        setEditingSegmentIndex(null);
                                      }}
                                      className="px-4 py-1.5 bg-white text-black rounded-lg text-[9px] font-black uppercase tracking-widest transition-all hover:bg-zinc-200 cursor-pointer"
                                    >
                                      Save Update
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                <p className="text-sm md:text-base font-bold text-white leading-relaxed whitespace-pre-wrap select-text font-sans">
                                  {segment.text}
                                </p>
                                {(segment.explanation || segment.transition) && (
                                  <div className="pt-3 border-t border-zinc-900 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {segment.explanation && (
                                      <div className="space-y-1">
                                        <div className="flex items-center gap-1.5">
                                          <div className="w-1 h-1 rounded-full bg-indigo-500 shadow-md" />
                                          <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500">Narrative Intention</span>
                                        </div>
                                        <p className="text-[11px] text-zinc-400 leading-relaxed font-light italic">"{segment.explanation}"</p>
                                      </div>
                                    )}
                                    {segment.transition && (
                                      <div className="space-y-1">
                                        <div className="flex items-center gap-1.5">
                                          <div className="w-1 h-1 rounded-full bg-emerald-500 shadow-md" />
                                          <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500">Acoustic Shift</span>
                                        </div>
                                        <p className="text-[11px] text-zinc-400 leading-relaxed font-light font-mono">{segment.transition}</p>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Copy Payload button */}
                      <button
                        onClick={() => {
                          const text = getFormattedSunoLyrics();
                          handleCopy(text, 'master-lyrics-data');
                        }}
                        className="w-full py-4 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-[0.99] cursor-pointer"
                      >
                         {copiedId === 'master-lyrics-data' ? '✓ COPIED SUNO SCORE TO CLIPBOARD' : 'COPY SUNO MASTER (TITLE, STYLE, LYRICS)'}
                      </button>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="report-canvas"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {/* Comprehensive Report */}
                  {result && (
                    <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-xl p-6 glass-card relative group shadow-2xl">
                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleCopy(result, 'report')}
                          className="p-2 bg-zinc-950 border border-zinc-900 rounded-lg text-zinc-500 hover:text-indigo-400 transition-all shadow-md cursor-pointer"
                        >
                          {copiedId === 'report' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                      <div className="prose prose-invert prose-indigo max-w-none prose-p:leading-relaxed prose-headings:text-white prose-sm text-zinc-300 font-sans select-text">
                         <ReactMarkdown>{result}</ReactMarkdown>
                      </div>
                    </div>
                  )}

                  {/* Visual cover DNA */}
                  <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-2xl p-6 glass-card">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
                        <Monitor className="w-4 h-4" />
                      </div>
                      <h3 className="text-[10px] font-black text-zinc-300 uppercase tracking-widest">Visual DNA Cover Art</h3>
                    </div>
                    
                    <div className="flex-1 flex flex-col justify-center min-h-[220px]">
                      {!moodVisualUrl ? (
                        <div className="flex-1 bg-zinc-950/20 border-2 border-dashed border-zinc-900/80 rounded-xl flex flex-col items-center justify-center p-6 text-center group/art">
                          <p className="text-[11px] text-zinc-500 mb-4 italic leading-relaxed px-4">"{extractedProfile.visualPrompt || 'Dynamic Cover art prompt based on aesthetic context.'}"</p>
                          <button
                            onClick={handleGenerateVisual}
                            disabled={isGeneratingMoodVisual}
                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-black uppercase tracking-widest rounded-lg transition-all shadow-md disabled:opacity-50 active:scale-95 flex items-center gap-2 cursor-pointer"
                          >
                            {isGeneratingMoodVisual ? <><Loader2 className="w-3 h-3 animate-spin" /> RENDERING</> : <><Sparkles className="w-3 h-3" /> GENERATE COVER</>}
                          </button>
                        </div>
                      ) : (
                        <div className="relative group aspect-square rounded-xl overflow-hidden border border-zinc-800/80 max-w-[280px] mx-auto w-full shadow-lg">
                          <img src={moodVisualUrl} alt="Cover Visual" className="w-full h-full object-cover grayscale-[0.1] transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-zinc-950/85 opacity-0 group-hover:opacity-100 transition-all duration-350 flex flex-col items-center justify-center p-4 text-center backdrop-blur-sm">
                            <button
                              onClick={() => handleCopy(moodVisualUrl, 'moodImg')}
                              className="bg-white text-black px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all shadow-md active:scale-95 cursor-pointer"
                            >
                              Copy Visual Link
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
