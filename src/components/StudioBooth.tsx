import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, Mic, MicOff, Play, Pause, Trash2, 
  Volume2, Music, Activity, ChevronUp, ChevronDown, Zap, Sparkles
} from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import { useStudioBooth } from '../hooks/useStudioBooth';

export default function StudioBooth() {
  const { isBoothMode, setIsBoothMode, generatedLyrics, songTitle } = useAppState();
  const {
    isMetronomeActive, setIsMetronomeActive, boothBpm, setBoothBpm, handleTapTempo,
    metronomeVolume, setMetronomeVolume, boothDroneActive, setBoothDroneActive,
    isAutoScrollActive, setIsAutoScrollActive, boothScrollSpeed, setBoothScrollSpeed,
    pitchWarmupFrequency, setPitchWarmupFrequency, vocalAudioUrl, isRecordingVocal,
    startVocalRecording, stopVocalRecording, handleCustomVocalPlay, isCustomPlayingVocal, setIsCustomPlayingVocal,
    customVocalTime, setCustomVocalTime, customVocalDuration, setCustomVocalDuration,
    vocalAudioRef, deleteCustomVocal
  } = useStudioBooth();

  // Reference for custom scrolling if container ref is ever needed
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Scrubber handler
  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setCustomVocalTime(val);
    if (vocalAudioRef.current) {
      vocalAudioRef.current.currentTime = val;
    }
  };

  // Helper to format time (mm:ss)
  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  // Note frequency list for warmup presets
  const dronePitches = [
    { label: 'A2 (Low)', freq: 110.00 },
    { label: 'C3', freq: 130.81 },
    { label: 'E3', freq: 164.81 },
    { label: 'A3 (Mid)', freq: 220.00 }
  ];

  if (!isBoothMode) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        className="fixed inset-0 z-50 bg-[#09090b] text-zinc-100 flex flex-col font-sans"
        id="immersive-booth-root"
      >
        {/* Background glow effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[10%] w-[600px] h-[600px] rounded-full bg-violet-500/10 blur-[140px]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f1f23_1px,transparent_1px),linear-gradient(to_bottom,#1f1f23_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-[0.15]" />
        </div>

        {/* Audio tag for recorded vocal playback */}
        <audio 
          ref={vocalAudioRef} 
          src={vocalAudioUrl || undefined} 
          onTimeUpdate={(e) => setCustomVocalTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setCustomVocalDuration(e.currentTarget.duration)}
          onEnded={() => setIsCustomPlayingVocal(false)}
        />

        {/* Header */}
        <header className="relative z-10 h-20 border-b border-zinc-900 bg-zinc-950/40 backdrop-blur-md px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsBoothMode(false)}
              className="p-2.5 hover:bg-zinc-900 rounded-xl border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white transition-all cursor-pointer flex items-center justify-center group"
              id="booth-back-button"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-black tracking-[0.2em] uppercase bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/10">
                  Immersive Booth
                </span>
                {isRecordingVocal && (
                  <span className="flex items-center gap-1.5 text-[9px] font-black tracking-widest text-red-500 uppercase animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    Live Record
                  </span>
                )}
              </div>
              <h1 className="text-lg font-black tracking-tight text-white mt-0.5 uppercase truncate max-w-md">
                {songTitle || 'Untitled Performance'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Beat Indicator Light */}
            <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <span className="text-[10px] font-black tracking-wider text-zinc-500 uppercase">
                Beat Guide
              </span>
              <div 
                id="booth-beat-indicator"
                className="w-4 h-4 rounded-full bg-indigo-500 opacity-20 shadow-[0_0_15px_rgba(99,102,241,0.5)] transition-all duration-75"
              />
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="relative z-10 flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          
          {/* Column 1: Prompter View (60%) */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col h-full border-r border-zinc-900/60 relative">
            
            {/* Auto Scroll Overlay Warning when scrolling */}
            {isAutoScrollActive && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-indigo-600/90 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 pointer-events-none animate-bounce">
                <Sparkles className="w-3.5 h-3.5 animate-spin" /> Auto-Scrolling Active
              </div>
            )}

            {/* Scroll Container */}
            <div 
              ref={containerRef}
              id="booth-lyrics-container"
              className="flex-1 overflow-y-auto px-8 md:px-16 py-24 space-y-16 scroll-smooth"
            >
              {generatedLyrics && generatedLyrics.length > 0 ? (
                generatedLyrics.map((segment, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="max-w-2xl mx-auto space-y-4 text-center group"
                  >
                    {/* Section Badge */}
                    <div className="flex items-center justify-center gap-2">
                      <div className="h-px bg-gradient-to-r from-transparent to-zinc-800 w-12" />
                      <span className="text-[10px] font-black tracking-[0.25em] text-indigo-400 uppercase bg-indigo-500/5 px-3 py-1 rounded-lg border border-indigo-500/10">
                        {segment.label || `Section ${idx + 1}`}
                      </span>
                      <div className="h-px bg-gradient-to-l from-transparent to-zinc-800 w-12" />
                    </div>

                    {/* Lyrics Text Block */}
                    <div className="text-zinc-100 font-medium text-2xl md:text-3xl tracking-tight leading-relaxed whitespace-pre-line select-none font-sans filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                      {segment.text}
                    </div>

                    {/* Metadata: Transitions & Explanations */}
                    {(segment.transition || segment.explanation) && (
                      <div className="max-w-md mx-auto pt-2 opacity-40 group-hover:opacity-100 transition-opacity duration-300">
                        {segment.transition && (
                          <p className="text-[10px] font-bold text-violet-400 uppercase tracking-widest mb-1">
                            Transition: {segment.transition}
                          </p>
                        )}
                        {segment.explanation && (
                          <p className="text-xs text-zinc-400 leading-relaxed font-normal">
                            {segment.explanation}
                          </p>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6 max-w-md mx-auto">
                  <div className="w-16 h-16 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                    <Music className="w-8 h-8 text-zinc-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white uppercase tracking-wider">
                      No Lyrics Synchronized
                    </h3>
                    <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
                      Return to the studio and draft some lyrics first to populate the auto-cue prompter.
                    </p>
                  </div>
                  <button 
                    onClick={() => setIsBoothMode(false)}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer shadow-lg shadow-indigo-600/20"
                  >
                    Return to Studio
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Gradient Fade */}
            <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#09090b] to-transparent pointer-events-none" />
            {/* Top Gradient Fade */}
            <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-[#09090b] to-transparent pointer-events-none" />
          </div>

          {/* Column 2: Bento Control Board (40%) */}
          <div className="lg:col-span-5 xl:col-span-4 bg-zinc-950/40 backdrop-blur-md p-6 overflow-y-auto space-y-6 flex flex-col h-full border-t lg:border-t-0 border-zinc-900">
            
            {/* Section: Live Vocal Recording Console */}
            <div className="bg-zinc-900/30 border border-zinc-900 rounded-[24px] p-5 space-y-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-red-500/10 text-red-400">
                  <Mic className="w-4 h-4" />
                </span>
                <h3 className="text-xs font-black tracking-wider text-zinc-400 uppercase">
                  Vocal Rehearsal Deck
                </h3>
              </div>

              <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-zinc-950/50 border border-zinc-900">
                <div className="space-y-1">
                  <p className="text-xs font-black uppercase tracking-wider text-white">
                    {isRecordingVocal ? "Recording Vocal" : "Vocal Recorder"}
                  </p>
                  <p className="text-[10px] text-zinc-500">
                    {isRecordingVocal ? "Capturing rehearsal stream..." : "Record and playback your vocal takes."}
                  </p>
                </div>

                <button 
                  onClick={isRecordingVocal ? stopVocalRecording : startVocalRecording}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer border ${
                    isRecordingVocal 
                    ? "bg-red-600 hover:bg-red-500 border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.4)] animate-pulse" 
                    : "bg-zinc-900 hover:bg-zinc-800 border-zinc-800 hover:border-zinc-700 text-red-500"
                  }`}
                  title={isRecordingVocal ? "Stop Recording" : "Record Vocal"}
                  id="booth-record-button"
                >
                  {isRecordingVocal ? <MicOff className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5" />}
                </button>
              </div>

              {/* Vocal Rehearsal Player */}
              {vocalAudioUrl && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/15 space-y-3"
                  id="vocal-player-panel"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1">
                      <Zap className="w-3 h-3 text-indigo-400" /> Recorded Vocal Rehearsal
                    </span>
                    <button 
                      onClick={deleteCustomVocal}
                      className="text-zinc-500 hover:text-red-400 transition-colors p-1"
                      title="Delete Take"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button 
                      onClick={handleCustomVocalPlay}
                      className="w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      id="booth-vocal-play-button"
                    >
                      {isCustomPlayingVocal ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                    </button>

                    {/* Slider Progress Scrubber */}
                    <div className="flex-1 space-y-1">
                      <input 
                        type="range"
                        min={0}
                        max={customVocalDuration || 100}
                        value={customVocalTime}
                        onChange={handleScrub}
                        className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                      />
                      <div className="flex justify-between text-[9px] font-mono text-zinc-500">
                        <span>{formatTime(customVocalTime)}</span>
                        <span>{formatTime(customVocalDuration)}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Section: Metronome & BPM Deck */}
            <div className="bg-zinc-900/30 border border-zinc-900 rounded-[24px] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                    <Activity className="w-4 h-4" />
                  </span>
                  <h3 className="text-xs font-black tracking-wider text-zinc-400 uppercase">
                    Metronome / Tempo
                  </h3>
                </div>
                
                {/* Metronome Switch toggle */}
                <button 
                  onClick={() => setIsMetronomeActive(!isMetronomeActive)}
                  className={`px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer border ${
                    isMetronomeActive 
                    ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/15" 
                    : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300"
                  }`}
                  id="metronome-toggle-btn"
                >
                  {isMetronomeActive ? "Active" : "Bypass"}
                </button>
              </div>

              {/* Digital Tempo Controller */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-zinc-950/50 border border-zinc-900 flex flex-col justify-center items-center relative">
                  <span className="text-[9px] font-black tracking-widest text-zinc-500 uppercase">Tempo</span>
                  <div className="flex items-center gap-1.5 mt-2">
                    <button 
                      onClick={() => setBoothBpm(b => Math.max(40, b - 1))}
                      className="p-1 text-zinc-500 hover:text-white transition-colors cursor-pointer"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <span className="text-2xl font-black text-white font-mono tracking-tight">{boothBpm}</span>
                    <button 
                      onClick={() => setBoothBpm(b => Math.min(240, b + 1))}
                      className="p-1 text-zinc-500 hover:text-white transition-colors cursor-pointer"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="text-[8px] font-mono text-zinc-600 mt-1">BPM</span>
                </div>

                <button 
                  onClick={handleTapTempo}
                  className="p-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-850 hover:border-zinc-700 flex flex-col justify-center items-center text-center transition-all cursor-pointer group active:scale-95"
                  id="booth-tap-tempo-button"
                >
                  <span className="text-[9px] font-black tracking-widest text-indigo-400 group-hover:text-indigo-300 uppercase">Tap Tempo</span>
                  <span className="text-xs font-bold text-zinc-400 mt-3 group-hover:text-zinc-200">Registers beats</span>
                  <span className="text-[8px] font-mono text-zinc-600 mt-1 uppercase">Continuous Taps</span>
                </button>
              </div>

              {/* Metronome Volume Control */}
              {isMetronomeActive && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase text-zinc-500">
                    <span className="flex items-center gap-1"><Volume2 className="w-3.5 h-3.5" /> Metronome Volume</span>
                    <span className="font-mono">{Math.round(metronomeVolume * 100)}%</span>
                  </div>
                  <input 
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={metronomeVolume}
                    onChange={(e) => setMetronomeVolume(parseFloat(e.target.value))}
                    className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                </div>
              )}
            </div>

            {/* Section: Pitch Warmup Drone Synth */}
            <div className="bg-zinc-900/30 border border-zinc-900 rounded-[24px] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-violet-500/10 text-violet-400">
                    <Music className="w-4 h-4" />
                  </span>
                  <h3 className="text-xs font-black tracking-wider text-zinc-400 uppercase">
                    Tone Warmup Drone
                  </h3>
                </div>

                <button 
                  onClick={() => setBoothDroneActive(!boothDroneActive)}
                  className={`px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer border ${
                    boothDroneActive 
                    ? "bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-600/15" 
                    : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300"
                  }`}
                  id="drone-toggle-btn"
                >
                  {boothDroneActive ? "On" : "Off"}
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] text-zinc-500 leading-relaxed">
                  Synthesize a continuous ambient drone pitch to align vocal scale registers before recording takes.
                </p>

                {/* Drone Pitches Presets Grid */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {dronePitches.map((item, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setPitchWarmupFrequency(item.freq)}
                      className={`py-2 px-3 rounded-xl border text-[10px] font-bold transition-all cursor-pointer flex flex-col items-center justify-center ${
                        pitchWarmupFrequency === item.freq
                        ? "bg-violet-500/10 border-violet-500 text-violet-400 shadow-[0_0_15px_rgba(139,92,246,0.1)]"
                        : "bg-zinc-950/40 border-zinc-900 text-zinc-500 hover:text-zinc-400 hover:border-zinc-800"
                      }`}
                    >
                      <span className="font-mono">{item.label}</span>
                      <span className="text-[8px] opacity-60 font-mono mt-0.5">{item.freq} Hz</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Section: Prompter Control Console */}
            <div className="bg-zinc-900/30 border border-zinc-900 rounded-[24px] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <h3 className="text-xs font-black tracking-wider text-zinc-400 uppercase">
                    Auto Cue Prompter
                  </h3>
                </div>

                <button 
                  onClick={() => setIsAutoScrollActive(!isAutoScrollActive)}
                  className={`px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer border ${
                    isAutoScrollActive 
                    ? "bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/15" 
                    : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300"
                  }`}
                  id="auto-scroll-toggle-btn"
                >
                  {isAutoScrollActive ? "Scrolling" : "Paused"}
                </button>
              </div>

              {/* Scroll Speed Slider */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[10px] font-black uppercase text-zinc-500">
                  <span>Scrolling Speed multiplier</span>
                  <span className="font-mono">{boothScrollSpeed.toFixed(1)}x</span>
                </div>
                <input 
                  type="range"
                  min={0.5}
                  max={5}
                  step={0.1}
                  value={boothScrollSpeed}
                  onChange={(e) => setBoothScrollSpeed(parseFloat(e.target.value))}
                  className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>

          </div>

        </div>
      </motion.div>
    </AnimatePresence>
  );
}
