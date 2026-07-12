import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, Music, Sparkles } from 'lucide-react';

interface WaveformVisualizerProps {
  audioUrl?: string | null;
  audioFile?: File | null;
  fileName?: string | null;
  duration?: number; // in seconds, default to 180
  themeColor?: 'indigo' | 'emerald' | 'rose' | 'amber';
}

export default function WaveformVisualizer({
  audioUrl,
  audioFile,
  fileName,
  duration = 180,
  themeColor = 'indigo'
}: WaveformVisualizerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [hoverProgress, setHoverProgress] = useState<number | null>(null);
  const [volume, setVolume] = useState(0.8);
  const waveformRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<any>(null);

  // Real Audio Playback States
  const [localAudioUrl, setLocalAudioUrl] = useState<string | null>(null);
  const [isRealAudioPlayable, setIsRealAudioPlayable] = useState(false);
  const [realAudioDuration, setRealAudioDuration] = useState(duration);
  const realAudioRef = useRef<HTMLAudioElement | null>(null);

  // Audio Synth references for sonification (when not playing real audio)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Generate deterministic wave heights based on fileName/audioUrl or a default pattern
  const [bars, setBars] = useState<number[]>([]);

  // Track & clean up object URLs or audio link mapping
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setIsRealAudioPlayable(false);

    if (audioFile) {
      const url = URL.createObjectURL(audioFile);
      setLocalAudioUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    } else {
      setLocalAudioUrl(audioUrl || null);
    }
  }, [audioFile, audioUrl]);

  // Sync real audio volume changes
  useEffect(() => {
    if (realAudioRef.current) {
      realAudioRef.current.volume = volume;
    }
  }, [volume]);

  // Playback control state syncing
  useEffect(() => {
    if (!realAudioRef.current || !isRealAudioPlayable) return;
    if (isPlaying) {
      realAudioRef.current.play().catch((err) => {
        console.warn('Real audio playback failed, falling back to simulated engine', err);
        setIsRealAudioPlayable(false);
      });
    } else {
      realAudioRef.current.pause();
    }
  }, [isPlaying, isRealAudioPlayable, localAudioUrl]);

  useEffect(() => {
    const seedString = fileName || audioUrl || 'master-dna-track';
    let hash = 0;
    for (let i = 0; i < seedString.length; i++) {
      hash = seedString.charCodeAt(i) + ((hash << 5) - hash);
    }

    const newBars: number[] = [];
    const numBars = 60;
    for (let i = 0; i < numBars; i++) {
      // Create a nice dynamic waveform shape (envelope + frequency variations)
      const envelope = Math.sin((i / numBars) * Math.PI); // fade in/out
      const noise = Math.abs(Math.sin(i * 0.4 + hash) * 0.5 + Math.cos(i * 0.15 + hash) * 0.5);
      const height = Math.max(8, Math.round(envelope * (noise * 50 + 40)));
      newBars.push(height);
    }
    setBars(newBars);
  }, [fileName, audioUrl]);

  // Handle Play/Pause simulation (only active when no real audio is playable)
  useEffect(() => {
    if (isRealAudioPlayable) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      return;
    }

    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, duration, isRealAudioPlayable]);

  // Boot up and teardown synthesizer when isPlaying changes (only if no real audio playing)
  useEffect(() => {
    if (isPlaying && !isRealAudioPlayable) {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioCtxRef.current = audioCtx;

        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        const filterNode = audioCtx.createBiquadFilter();

        // Elegant atmospheric low-pass filtered triangle chord drone
        osc.type = 'triangle';
        const baseFreq = 110 + (bars.length % 4) * 12; // Base A2 hum variations
        osc.frequency.setValueAtTime(baseFreq, audioCtx.currentTime);

        filterNode.type = 'lowpass';
        filterNode.frequency.setValueAtTime(320, audioCtx.currentTime); // nice dark filter

        osc.connect(filterNode);
        filterNode.connect(gainNode);
        filterNode.connect(audioCtx.destination);

        // Compute initial volume
        const barIndex = Math.min(bars.length - 1, Math.floor((currentTime / duration) * bars.length));
        const height = bars[barIndex] || 30;
        const initialGain = (height / 100) * volume * 0.12;

        gainNode.gain.setValueAtTime(0.001, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(initialGain, audioCtx.currentTime + 0.35);

        osc.start();

        oscRef.current = osc;
        gainNodeRef.current = gainNode;
      } catch (e) {
        console.error('Failed to initialize synth', e);
      }
    } else {
      // Fade out and close
      if (oscRef.current && gainNodeRef.current && audioCtxRef.current) {
        try {
          const osc = oscRef.current;
          const gainNode = gainNodeRef.current;
          const audioCtx = audioCtxRef.current;
          
          gainNode.gain.setValueAtTime(gainNode.gain.value, audioCtx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
          
          setTimeout(() => {
            try {
              osc.stop();
              audioCtx.close();
            } catch (err) {
              console.warn('Error closing oscillator/audio context', err);
            }
          }, 300);
        } catch (err) {
          console.warn('Error ramping gain down', err);
        }
        oscRef.current = null;
        gainNodeRef.current = null;
        audioCtxRef.current = null;
      }
    }

    return () => {
      if (oscRef.current && gainNodeRef.current && audioCtxRef.current) {
        try {
          oscRef.current.stop();
          audioCtxRef.current.close();
        } catch (err) {
          console.warn('Error closing oscillator/audio context on unmount', err);
        }
        oscRef.current = null;
        gainNodeRef.current = null;
        audioCtxRef.current = null;
      }
    };
  }, [isPlaying, bars, isRealAudioPlayable]);

  // Adjust volume/tension changes dynamically
  useEffect(() => {
    if (isPlaying && !isRealAudioPlayable && gainNodeRef.current && audioCtxRef.current && bars.length > 0) {
      const barIndex = Math.min(bars.length - 1, Math.floor((currentTime / duration) * bars.length));
      const height = bars[barIndex] || 30;
      const targetGain = (height / 100) * volume * 0.12;
      gainNodeRef.current.gain.setTargetAtTime(targetGain, audioCtxRef.current.currentTime, 0.18);
    }
  }, [currentTime, volume, isPlaying, bars, duration, isRealAudioPlayable]);

  const activeDuration = isRealAudioPlayable ? realAudioDuration : duration;
  const currentProgress = activeDuration > 0 ? currentTime / activeDuration : 0;

  const handleWaveformClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!waveformRef.current) return;
    const rect = waveformRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const clickProgress = Math.min(1, Math.max(0, clickX / width));
    const newTime = clickProgress * activeDuration;
    
    setCurrentTime(newTime);
    if (isRealAudioPlayable && realAudioRef.current) {
      realAudioRef.current.currentTime = newTime;
    }
  };

  const handleWaveformMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!waveformRef.current) return;
    const rect = waveformRef.current.getBoundingClientRect();
    const hoverX = e.clientX - rect.left;
    const width = rect.width;
    setHoverProgress(Math.min(1, Math.max(0, hoverX / width)));
  };

  const handleWaveformMouseLeave = () => {
    setHoverProgress(null);
  };

  const handleRealTimeUpdate = () => {
    if (realAudioRef.current) {
      setCurrentTime(realAudioRef.current.currentTime);
    }
  };

  const handleRealLoadedMetadata = () => {
    if (realAudioRef.current) {
      const d = realAudioRef.current.duration;
      if (d && !isNaN(d) && isFinite(d)) {
        setRealAudioDuration(d);
        setIsRealAudioPlayable(true);
      }
    }
  };

  const handleRealAudioEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    if (realAudioRef.current) {
      realAudioRef.current.currentTime = 0;
    }
  };

  const handleRealAudioError = () => {
    setIsRealAudioPlayable(false);
  };

  const formatTime = (secs: number) => {
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Theme configuration mappings
  const themeClasses = {
    indigo: {
      barActive: 'bg-gradient-to-t from-indigo-500 to-violet-400 shadow-[0_0_8px_rgba(99,102,241,0.4)]',
      barInactive: 'bg-zinc-800 hover:bg-zinc-700',
      textActive: 'text-indigo-400',
      borderActive: 'border-indigo-500/30 bg-indigo-500/5',
      accentBg: 'bg-indigo-600',
      accentHover: 'hover:bg-indigo-500',
    },
    emerald: {
      barActive: 'bg-gradient-to-t from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.4)]',
      barInactive: 'bg-zinc-800 hover:bg-zinc-700',
      textActive: 'text-emerald-400',
      borderActive: 'border-emerald-500/30 bg-emerald-500/5',
      accentBg: 'bg-emerald-600',
      accentHover: 'hover:bg-emerald-500',
    },
    rose: {
      barActive: 'bg-gradient-to-t from-rose-500 to-pink-400 shadow-[0_0_8px_rgba(244,63,94,0.4)]',
      barInactive: 'bg-zinc-800 hover:bg-zinc-700',
      textActive: 'text-rose-400',
      borderActive: 'border-rose-500/30 bg-rose-500/5',
      accentBg: 'bg-rose-600',
      accentHover: 'hover:bg-rose-500',
    },
    amber: {
      barActive: 'bg-gradient-to-t from-amber-500 to-yellow-400 shadow-[0_0_8px_rgba(245,158,11,0.4)]',
      barInactive: 'bg-zinc-800 hover:bg-zinc-700',
      textActive: 'text-amber-400',
      borderActive: 'border-amber-500/30 bg-amber-500/5',
      accentBg: 'bg-amber-600',
      accentHover: 'hover:bg-amber-500',
    }
  };

  const selectedTheme = themeClasses[themeColor] || themeClasses.indigo;

  return (
    <div className={`p-4 rounded-2xl border border-zinc-800/80 bg-zinc-950/40 backdrop-blur-md transition-all space-y-3`} id="waveform-visualizer">
      {/* Hidden Native Audio Element */}
      {localAudioUrl && (
        <audio
          ref={realAudioRef}
          src={localAudioUrl}
          onTimeUpdate={handleRealTimeUpdate}
          onLoadedMetadata={handleRealLoadedMetadata}
          onEnded={handleRealAudioEnded}
          onError={handleRealAudioError}
          className="hidden"
        />
      )}

      {/* Waveform Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-indigo-500 animate-ping' : 'bg-zinc-600'}`} />
          <span className="text-[9px] font-black text-zinc-400 uppercase tracking-widest truncate max-w-[200px]">
            {fileName || (isRealAudioPlayable ? 'AUDIO TAPE MONITOR ACTIVE' : 'AUDIO MONITOR ACTIVE')}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-zinc-500">
          <span className={selectedTheme.textActive}>{formatTime(currentTime)}</span>
          <span>/</span>
          <span>{formatTime(activeDuration)}</span>
        </div>
      </div>

      {/* Main Waveform Grid Area */}
      <div className="relative">
        <div
          ref={waveformRef}
          onClick={handleWaveformClick}
          onMouseMove={handleWaveformMouseMove}
          onMouseLeave={handleWaveformMouseLeave}
          className="h-16 flex items-center justify-between gap-[3px] cursor-pointer group select-none relative px-1 py-2"
        >
          {bars.map((height, i) => {
            const barProgress = i / bars.length;
            const isActive = barProgress <= currentProgress;
            const isHoveredPast = hoverProgress !== null && barProgress <= hoverProgress;

            let barColor = selectedTheme.barInactive;
            if (isActive) {
              barColor = selectedTheme.barActive;
            } else if (isHoveredPast) {
              barColor = 'bg-zinc-600';
            }

            return (
              <div
                key={i}
                style={{ height: `${height}%` }}
                className={`w-[4px] rounded-full transition-all duration-150 ${barColor}`}
              />
            );
          })}

          {/* Simulated Hover Scrub Line */}
          {hoverProgress !== null && (
            <div
              style={{ left: `${hoverProgress * 100}%` }}
              className="absolute top-0 bottom-0 w-0.5 bg-indigo-400/80 pointer-events-none shadow-[0_0_8px_rgba(99,102,241,0.6)]"
            />
          )}

          {/* Simulated Playback Head Line */}
          <div
            style={{ left: `${currentProgress * 100}%` }}
            className="absolute top-0 bottom-0 w-0.5 bg-white pointer-events-none shadow-[0_0_10px_white]"
          />
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className={`w-8 h-8 rounded-xl flex items-center justify-center text-white ${selectedTheme.accentBg} ${selectedTheme.accentHover} transition-all active:scale-90 shadow-md`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white ml-0.5" />}
          </button>
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-zinc-900/60 border border-zinc-800">
            <Volume2 className="w-3 h-3 text-zinc-500" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-12 h-1 accent-indigo-500 bg-zinc-800 rounded-lg cursor-pointer appearance-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 text-[8px] font-black uppercase tracking-widest text-zinc-500">
          <Music className="w-3.5 h-3.5" />
          <span>{isRealAudioPlayable ? 'Real-Time Wave Audio' : 'Acoustic Envelope Synthesized'}</span>
        </div>
      </div>
    </div>
  );
}
