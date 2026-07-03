import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, Music, Sparkles } from 'lucide-react';

interface WaveformVisualizerProps {
  audioUrl?: string | null;
  fileName?: string | null;
  duration?: number; // in seconds, default to 180
  themeColor?: 'indigo' | 'emerald' | 'rose' | 'amber';
}

export default function WaveformVisualizer({
  audioUrl,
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

  // Generate deterministic wave heights based on fileName/audioUrl or a default pattern
  const [bars, setBars] = useState<number[]>([]);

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

  // Handle Play/Pause simulation
  useEffect(() => {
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
  }, [isPlaying, duration]);

  const currentProgress = currentTime / duration;

  const handleWaveformClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!waveformRef.current) return;
    const rect = waveformRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const clickProgress = Math.min(1, Math.max(0, clickX / width));
    setCurrentTime(Math.round(clickProgress * duration));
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
      {/* Waveform Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-indigo-500 animate-ping' : 'bg-zinc-600'}`} />
          <span className="text-[9px] font-black text-zinc-400 uppercase tracking-widest truncate max-w-[200px]">
            {fileName || 'AUDIO MONITOR ACTIVE'}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono font-bold text-zinc-500">
          <span className={selectedTheme.textActive}>{formatTime(currentTime)}</span>
          <span>/</span>
          <span>{formatTime(duration)}</span>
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
          <span>Acoustic Envelope Analyzed</span>
        </div>
      </div>
    </div>
  );
}
