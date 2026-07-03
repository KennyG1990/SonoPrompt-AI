import { useState } from 'react';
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
  ChevronRight
} from 'lucide-react';
import MetricGrid from './MetricGrid';
import SonicRadarChart from './SonicRadarChart';
import WaveformVisualizer from './WaveformVisualizer';
import { ExtractedProfile, LyricSegment } from '../services/geminiService';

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
  handleGhostwriteLine: () => void;
  isAbstracting: boolean;
  handleAbstractDNA: () => void;
  updateProfileField: (key: keyof ExtractedProfile, value: string) => void;
  injectVocalTags: boolean;
  setInjectVocalTags: (val: boolean) => void;
  rhymeComplexity: string;
  setRhymeComplexity: (val: string) => void;
  emotionalArc: string;
  setEmotionalArc: (val: string) => void;
  instrumentalPacing: string;
  setInstrumentalPacing: (val: string) => void;

  onDeployToStudio: () => void;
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
  isAbstracting,
  handleAbstractDNA,
  updateProfileField,
  injectVocalTags,
  setInjectVocalTags,
  rhymeComplexity,
  setRhymeComplexity,
  emotionalArc,
  setEmotionalArc,
  instrumentalPacing,
  setInstrumentalPacing,

  onDeployToStudio,
}: AnalyzeResultViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'lyrics' | 'blueprints'>('dashboard');

  return (
    <div className="space-y-6 animate-in fade-in duration-500" id="analyze-result-container">
      {/* DAW Header Panel */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 bg-zinc-900/40 border border-zinc-800/60 p-4 rounded-xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-sm">
             {generatedLyrics && !result ? <FileText className="w-5 h-5" /> : <Library className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-lg font-black text-white tracking-tight">
              {generatedLyrics && !result ? 'LYRIC OPS' : generatedLyrics && result ? 'STUDIO DUMP' : 'SONIC REPORT'}
            </h2>
            <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono">SIGNAL: {songTitle || 'EXTERNAL'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onDeployToStudio}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(99,102,241,0.2)] flex items-center gap-1.5 active:scale-95"
          >
            <Wand2 className="w-3.5 h-3.5" /> Deploy Style
          </button>
          <button 
            onClick={handleReset} 
            className="px-4 py-2 bg-zinc-950 hover:bg-zinc-900 text-zinc-500 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-widest border border-zinc-900 transition-all active:scale-95"
          >
            Reset Session
          </button>
        </div>
      </div>

      {/* Sub Tab Navigation (DAW Strip) */}
      <div className="flex flex-wrap items-center border-b border-zinc-800/80 pb-1.5 gap-1.5 px-1">
        <button
          onClick={() => setActiveSubTab('dashboard')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border ${
            activeSubTab === 'dashboard'
              ? 'bg-zinc-900 border-zinc-800 text-indigo-400 shadow-sm'
              : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/20'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          Dashboard Overview
        </button>
        <button
          onClick={() => setActiveSubTab('lyrics')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border ${
            activeSubTab === 'lyrics'
              ? 'bg-zinc-900 border-zinc-800 text-indigo-400 shadow-sm'
              : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/20'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Lyrics & DNA
        </button>
        <button
          onClick={() => setActiveSubTab('blueprints')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all border ${
            activeSubTab === 'blueprints'
              ? 'bg-zinc-900 border-zinc-800 text-indigo-400 shadow-sm'
              : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/20'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          Studio Blueprints
        </button>
      </div>

      {/* Sub-tab content panes */}
      <div className="space-y-6">
        <AnimatePresence mode="wait">
          {/* 1. DASHBOARD OVERVIEW SUB-TAB */}
          {activeSubTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Waveform Visualizer Monitor */}
              <WaveformVisualizer
                fileName={songTitle || "MASTER REFERENCE TENSION WAVEFORM"}
                themeColor="emerald"
              />

              {/* Overall Analysis Text Report */}
              {result && (
                <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-xl p-6 glass-card relative group">
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleCopy(result, 'report')}
                      className="p-2 bg-zinc-950 border border-zinc-900 rounded-lg text-zinc-500 hover:text-indigo-400 transition-all shadow-md"
                    >
                      {copiedId === 'report' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="prose prose-invert prose-indigo max-w-none prose-p:leading-relaxed prose-headings:text-white prose-sm text-zinc-300 font-sans select-text">
                     <ReactMarkdown>{result}</ReactMarkdown>
                  </div>
                </div>
              )}

              {/* Sonic DNA & Visual DNA Grids */}
              {extractedProfile?.sonicDNA && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Radar Chart */}
                  <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-xl p-5 glass-card flex flex-col justify-between">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-400 border border-orange-500/20">
                        <Activity className="w-4 h-4" />
                      </div>
                      <h3 className="text-[10px] font-black text-zinc-300 uppercase tracking-widest">Sonic Signature</h3>
                    </div>
                    <div className="aspect-square flex items-center justify-center max-w-[280px] mx-auto w-full">
                      <SonicRadarChart data={extractedProfile.sonicDNA} />
                    </div>
                  </div>

                  {/* Visual DNA generation */}
                  <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-xl p-5 glass-card flex flex-col justify-between">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
                        <Monitor className="w-4 h-4" />
                      </div>
                      <h3 className="text-[10px] font-black text-zinc-300 uppercase tracking-widest">Visual DNA Art</h3>
                    </div>
                    
                    <div className="flex-1 flex flex-col justify-center min-h-[220px]">
                      {!moodVisualUrl ? (
                        <div className="flex-1 bg-zinc-950/20 border-2 border-dashed border-zinc-900/80 rounded-xl flex flex-col items-center justify-center p-6 text-center group/art">
                          <p className="text-[11px] text-zinc-500 mb-4 italic leading-relaxed px-4">"{extractedProfile.visualPrompt || 'Dynamic Cover art prompt based on aesthetic context.'}"</p>
                          <button
                            onClick={handleGenerateVisual}
                            disabled={isGeneratingMoodVisual}
                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-black uppercase tracking-widest rounded-lg transition-all shadow-md disabled:opacity-50 active:scale-95 flex items-center gap-2"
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
                              className="bg-white text-black px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all shadow-md active:scale-95"
                            >
                              Copy Visual Link
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* 2. LYRICS & DNA SUB-TAB */}
          {activeSubTab === 'lyrics' && (
            <motion.div
              key="lyrics"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Lyrical Decryption Segment */}
              {(isDetectingLyrics || detectedLyrics || lyricalDNADecryption) ? (
                <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-xl p-5 glass-card space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-800/60 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-[10px] font-black text-white uppercase tracking-wider">Decrypted Lyrical DNA</h3>
                        <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-mono">Reference Transcription & Rhyme Breakdown</p>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      {detectedLyrics && (
                        <button
                          onClick={() => handleCopy(detectedLyrics, 'original-lyrics')}
                          className="px-3 py-1.5 bg-zinc-950 border border-zinc-900 rounded-lg text-zinc-500 hover:text-white transition-all text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5"
                        >
                          {copiedId === 'original-lyrics' ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                          Lyrics
                        </button>
                      )}
                      {lyricalDNADecryption && (
                        <button
                          onClick={() => handleCopy(lyricalDNADecryption, 'lyrical-dna')}
                          className="px-3 py-1.5 bg-zinc-950 border border-zinc-900 rounded-lg text-zinc-500 hover:text-white transition-all text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5"
                        >
                          {copiedId === 'lyrical-dna' ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                          DNA Report
                        </button>
                      )}
                    </div>
                  </div>

                  {isDetectingLyrics ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
                      <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                      <div>
                        <p className="text-xs font-bold text-zinc-300 uppercase tracking-widest animate-pulse">DECRYPTING LYRICAL DNA...</p>
                        <p className="text-[10px] text-zinc-500 max-w-sm mx-auto mt-1 leading-relaxed">Cross-referencing databases to analyze exact structures and rhyme complexes.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Identified Transcript */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 pl-1">
                          <Music className="w-3.5 h-3.5 text-indigo-400" />
                          <h4 className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Identified Transcript</h4>
                        </div>
                        <div className="p-4 bg-zinc-950/60 border border-zinc-900/60 rounded-xl max-h-[350px] overflow-y-auto custom-scrollbar">
                          <p className="text-[12px] text-zinc-400 leading-relaxed font-serif whitespace-pre-line select-text">
                            {detectedLyrics || "No lyrics detected."}
                          </p>
                        </div>
                      </div>

                      {/* Creative DNA Decryption */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 pl-1">
                          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                          <h4 className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Creative DNA</h4>
                        </div>
                        <div className="p-4 bg-zinc-950/60 border border-zinc-900/60 rounded-xl max-h-[350px] overflow-y-auto custom-scrollbar prose prose-invert prose-indigo prose-sm text-zinc-300 select-text leading-relaxed">
                          <ReactMarkdown>{lyricalDNADecryption || "Waiting for decryption..."}</ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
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
              )}

              {/* Generated Lyrics Blocks */}
              {generatedLyrics && (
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
                            className="p-1 text-zinc-500 hover:text-white transition-colors"
                            title="Suggest New Title"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingTitle ? 'animate-spin' : ''}`} />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsBoothMode(true)}
                        className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5"
                      >
                        <Library className="w-3.5 h-3.5 text-indigo-400" /> Booth Mode
                      </button>
                      <button 
                        onClick={() => handleCopy(songTitle || 'UNTITLED MASTER', 'title')}
                        className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-lg text-zinc-500 hover:text-white transition-all shadow-md"
                      >
                        {copiedId === 'title' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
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
                          <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest font-mono group-hover:text-indigo-400 transition-colors">{segment.label}</span>
                          <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => handleRegenerateSegment(index)} 
                              className="p-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-500 hover:text-indigo-400 transition-all"
                              title="Regenerate Section (Context Aware)"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingRewrite && rewritingSegmentIndex === index ? 'animate-spin text-indigo-400' : ''}`} />
                            </button>
                            <button 
                              onClick={() => { setRewritingSegmentIndex(index); setRewriteOptions(null); setRewriteInstruction(''); }} 
                              className="p-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-500 hover:text-indigo-400 transition-all"
                              title="Custom Rewrite"
                            >
                              <Wand2 className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => { setEditingSegmentIndex(index); setSegmentEditValue(segment.text); }} 
                              className="p-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-500 hover:text-white transition-all"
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
                                className="w-full bg-zinc-950 border border-zinc-850 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder:text-zinc-700"
                                onKeyDown={(e) => e.key === 'Enter' && handleRewriteSegment(index)}
                              />
                              <button
                                onClick={() => handleRewriteSegment(index)}
                                disabled={isGeneratingRewrite || !rewriteInstruction.trim()}
                                className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-indigo-600 font-black text-[9px] uppercase tracking-wider text-white rounded-md hover:bg-indigo-500 transition-all disabled:opacity-50"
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
                                    className="text-left p-3 bg-zinc-950 hover:bg-zinc-850 border border-zinc-850 rounded-lg transition-all group/opt relative"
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
                                className="text-[9px] font-black uppercase tracking-widest text-zinc-600 hover:text-white"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : editingSegmentIndex === index ? (
                          <div className="space-y-3">
                            <textarea
                              value={segmentEditValue}
                              onChange={(e) => setSegmentEditValue(e.target.value)}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 min-h-[120px] font-mono"
                            />
                            <div className="flex justify-end gap-2">
                               <button onClick={() => setEditingSegmentIndex(null)} className="px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-zinc-600 hover:text-white">Cancel</button>
                               <button 
                                  onClick={() => {
                                    const newLyrics = [...generatedLyrics];
                                    newLyrics[index].text = segmentEditValue;
                                    setGeneratedLyrics(newLyrics);
                                    setEditingSegmentIndex(null);
                                  }}
                                  className="px-4 py-1.5 bg-white text-black rounded-lg text-[9px] font-black uppercase tracking-widest transition-all hover:bg-zinc-200"
                               >
                                  Save Update
                               </button>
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
                                    <p className="text-[11px] text-zinc-400 leading-relaxed font-light font-mono text-[10px]">{segment.transition}</p>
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
                      const text = generatedLyrics.map(s => `[${s.label}]\n${s.text}`).join('\n\n');
                      handleCopy(text, 'master-lyrics-data');
                    }}
                    className="w-full py-4 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-[0.99]"
                  >
                     {copiedId === 'master-lyrics-data' ? '✓ COPIED SCORE TO CLIPBOARD' : 'COPY MASTER LYRICS DATA'}
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* 3. STUDIO BLUEPRINTS SUB-TAB */}
          {activeSubTab === 'blueprints' && (
            <motion.div
              key="blueprints"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Steerable Configuration Parameters Panel */}
              {extractedProfile && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="bento-blueprints-dashboard">
                  {/* Bento Cell 1: Steerable Targets & Controls */}
                  <div className="md:col-span-8 bg-zinc-900/20 border border-zinc-800/40 rounded-3xl p-6 glass-card space-y-4 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                        <Sliders className="w-4 h-4 text-indigo-400" />
                        1. Creative Control Panel
                      </h3>
                      <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono mt-0.5">Adjust rhyme schemes, progression curves and generation rules</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Rhyme Complexity</label>
                        <select 
                          value={rhymeComplexity} 
                          onChange={(e) => setRhymeComplexity(e.target.value)}
                          className="w-full bg-zinc-950 text-indigo-400 border border-zinc-850 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-indigo-500 appearance-none font-bold"
                        >
                          <option value="default">NATURAL (AABB/ABAB)</option>
                          <option value="slant">MODERN / SLANT RHYME</option>
                          <option value="multi">COMPLEX / MULTI-SYLLABIC</option>
                          <option value="narrative">FREE VERSE / NARRATIVE</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Emotional Curve</label>
                        <select 
                          value={emotionalArc} 
                          onChange={(e) => setEmotionalArc(e.target.value)}
                          className="w-full bg-zinc-950 text-indigo-400 border border-zinc-850 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-indigo-500 appearance-none font-bold"
                        >
                          <option value="static">STATIC (STABLE)</option>
                          <option value="upward">UPWARD ARC (CLIMAX)</option>
                          <option value="downward">DOWNWARD SPIRAL</option>
                          <option value="waves">WAVES (OSCILLATING)</option>
                          <option value="climax">CENTERED CLIMAX</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Instrumental Pacing</label>
                        <select 
                          value={instrumentalPacing} 
                          onChange={(e) => setInstrumentalPacing(e.target.value)}
                          className="w-full bg-zinc-950 text-indigo-400 border border-zinc-850 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-indigo-500 appearance-none font-bold"
                        >
                          <option value="default">STANDARD</option>
                          <option value="balanced">BALANCED BREAKS</option>
                          <option value="cinematic">CINEMATIC / SPACIOUS</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Suno / Udio Vocal Tags</label>
                        <button
                          onClick={() => setInjectVocalTags(!injectVocalTags)}
                          className={`w-full py-2.5 px-4 rounded-xl text-[10px] font-black transition-all border ${
                            injectVocalTags 
                              ? 'bg-indigo-500 text-white border-indigo-400 shadow-[0_0_12px_rgba(99,102,241,0.25)]' 
                              : 'bg-zinc-950 border-zinc-850 text-zinc-500 hover:border-zinc-800'
                          }`}
                        >
                          {injectVocalTags ? 'TAGS_ENABLED_TRUE' : 'TAGS_DISABLED_FALSE'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Bento Cell 2: Vocal Persona & Emotional Tone */}
                  <div className="md:col-span-4 bg-zinc-900/20 border border-zinc-800/40 rounded-3xl p-6 glass-card space-y-4 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                        <Music className="w-4 h-4 text-orange-400" />
                        2. Vocal Profile
                      </h3>
                      <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono mt-0.5">Artist Identity & vocal characteristics</p>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Vocal Persona</label>
                        <input 
                          type="text" 
                          value={extractedProfile.vocalPersona} 
                          onChange={(e) => updateProfileField('vocalPersona', e.target.value)} 
                          className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Emotional Tone</label>
                        <input 
                          type="text" 
                          value={extractedProfile.emotionalTone} 
                          onChange={(e) => updateProfileField('emotionalTone', e.target.value)} 
                          className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bento Cell 3: Narrative Dynamics & Density */}
                  <div className="md:col-span-4 bg-zinc-900/20 border border-zinc-800/40 rounded-3xl p-6 glass-card space-y-4 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                        <Activity className="w-4 h-4 text-emerald-400" />
                        3. Lyric Dynamics
                      </h3>
                      <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono mt-0.5">Narrative tension and verbal weight</p>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Relationship Dynamics</label>
                        <input 
                          type="text" 
                          value={extractedProfile.relationshipDynamic || ''} 
                          onChange={(e) => updateProfileField('relationshipDynamic', e.target.value)} 
                          className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Lyrical Density</label>
                        <input 
                          type="text" 
                          value={extractedProfile.lyricalDensity || ''} 
                          onChange={(e) => updateProfileField('lyricalDensity', e.target.value)} 
                          className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bento Cell 4: Atmosphere & Sensory Palette */}
                  <div className="md:col-span-8 bg-zinc-900/20 border border-zinc-800/40 rounded-3xl p-6 glass-card space-y-4 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-purple-400" />
                        4. Environmental & Aesthetic Blueprint
                      </h3>
                      <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono mt-0.5">Atmosphere, physical metaphors, and design constraints</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Atmosphere / Environment</label>
                        <input 
                          type="text" 
                          value={extractedProfile.environment || ''} 
                          onChange={(e) => updateProfileField('environment', e.target.value)} 
                          className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3.5 py-2.5 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Sensory Palette</label>
                        <input 
                          type="text" 
                          value={extractedProfile.sensoryPalette || ''} 
                          onChange={(e) => updateProfileField('sensoryPalette', e.target.value)} 
                          className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3.5 py-2.5 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Physical Motif</label>
                        <input 
                          type="text" 
                          value={extractedProfile.physicalMotif || ''} 
                          onChange={(e) => updateProfileField('physicalMotif', e.target.value)} 
                          className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3.5 py-2.5 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Chorus Behavior</label>
                        <input 
                          type="text" 
                          value={extractedProfile.chorusBehavior || ''} 
                          onChange={(e) => updateProfileField('chorusBehavior', e.target.value)} 
                          className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3.5 py-2.5 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 font-bold" 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bento Cell 5: Thematic Core Focus */}
                  <div className="md:col-span-12 bg-zinc-900/20 border border-zinc-800/40 rounded-3xl p-6 glass-card space-y-3 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                        <FileText className="w-4 h-4 text-teal-400" />
                        5. Thematic Core Focus
                      </h3>
                      <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono mt-0.5">Primary emotional message and narrative core</p>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <textarea
                        value={extractedProfile.lyricalTheme || ''}
                        onChange={(e) => updateProfileField('lyricalTheme', e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-4 py-3 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 min-h-[90px] font-medium leading-relaxed"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* AI Generator Prompts for Suno / Udio */}
              {(extractedProfile?.musicalPrompt || extractedProfile?.stylePrompt) && (
                <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-xl p-5 glass-card space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-800/60 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                        <Sliders className="w-4 h-4" />
                      </div>
                      <h3 className="text-[10px] font-black text-white uppercase tracking-wider">AI Generator Suite</h3>
                    </div>
                    <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-mono">Optimized for Suno / Udio Custom Prompts</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {extractedProfile.musicalPrompt && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Master Musical DNA</h4>
                          <button
                            onClick={() => handleCopy(extractedProfile.musicalPrompt || '', 'music-gen')}
                            className="p-1.5 hover:bg-zinc-950 rounded-md text-zinc-600 hover:text-white transition-all"
                          >
                            {copiedId === 'music-gen' ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <div className="p-4 bg-zinc-950/40 border border-zinc-900 rounded-xl min-h-[100px] max-h-[180px] overflow-y-auto">
                          <p className="text-[11px] text-zinc-500 font-mono leading-relaxed">{extractedProfile.musicalPrompt}</p>
                        </div>
                      </div>
                    )}

                    {extractedProfile.stylePrompt && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Style Tag Payload</h4>
                          <button
                            onClick={() => handleCopy(extractedProfile?.stylePrompt || '', 'style-gen')}
                            className="p-1.5 hover:bg-zinc-950 rounded-md text-zinc-600 hover:text-white transition-all"
                          >
                            {copiedId === 'style-gen' ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <div className="p-4 bg-zinc-950/40 border border-zinc-900 rounded-xl min-h-[100px] flex items-center justify-center">
                          <p className="text-sm font-black text-indigo-400 leading-tight uppercase tracking-widest text-center">{extractedProfile.stylePrompt}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-zinc-900 flex justify-end">
                    <button
                      type="button"
                      onClick={handleAbstractDNA}
                      disabled={isAbstracting}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[8px] font-black text-indigo-400 hover:text-white hover:border-indigo-500/50 transition-all uppercase tracking-widest disabled:opacity-50 group"
                    >
                      {isAbstracting ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <GitCompare className="w-3 h-3 group-hover:rotate-180 transition-transform duration-500" />
                      )}
                      Abstract Pass
                    </button>
                  </div>
                </div>
              )}

              {/* Master Lyrical Blueprint Prompt */}
              {lyricsPrompt && (
                <div className="bg-zinc-900/20 border border-zinc-800/40 rounded-xl p-5 glass-card space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <h4 className="text-[10px] font-black uppercase tracking-wider text-white">Full Prompt Blueprint</h4>
                      <p className="text-[8px] text-zinc-500 uppercase tracking-widest font-mono">Encapsulates complete context for raw text models</p>
                    </div>
                    <button
                      onClick={() => handleCopy(lyricsPrompt, 'master-lyrics-prompt')}
                      className="px-3 py-1.5 bg-zinc-950 hover:bg-zinc-900 text-zinc-300 hover:text-white rounded-lg text-[9px] font-black uppercase tracking-widest border border-zinc-900 transition-all"
                    >
                      {copiedId === 'master-lyrics-prompt' ? '✓ COPIED' : 'COPY PROMPT'}
                    </button>
                  </div>
                  <div className="p-4 bg-zinc-950/60 border border-zinc-900/60 rounded-xl text-[10px] font-mono text-zinc-500 text-left max-h-[120px] overflow-y-auto custom-scrollbar select-text leading-relaxed">
                    {lyricsPrompt}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
