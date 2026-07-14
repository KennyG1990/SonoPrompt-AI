import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

interface StudioBoothState {
  boothBpm: number;
  setBoothBpm: React.Dispatch<React.SetStateAction<number>>;
  tapTimes: number[];
  setTapTimes: React.Dispatch<React.SetStateAction<number[]>>;
  isMetronomeActive: boolean;
  setIsMetronomeActive: React.Dispatch<React.SetStateAction<boolean>>;
  metronomeVolume: number;
  setMetronomeVolume: React.Dispatch<React.SetStateAction<number>>;
  isAutoScrollActive: boolean;
  setIsAutoScrollActive: React.Dispatch<React.SetStateAction<boolean>>;
  boothScrollSpeed: number;
  setBoothScrollSpeed: React.Dispatch<React.SetStateAction<number>>;
  boothDroneActive: boolean;
  setBoothDroneActive: React.Dispatch<React.SetStateAction<boolean>>;
  pitchWarmupFrequency: number;
  setPitchWarmupFrequency: React.Dispatch<React.SetStateAction<number>>;
  mediaRecorder: MediaRecorder | null;
  setMediaRecorder: React.Dispatch<React.SetStateAction<MediaRecorder | null>>;
  isRecordingVocal: boolean;
  setIsRecordingVocal: React.Dispatch<React.SetStateAction<boolean>>;
  vocalStream: MediaStream | null;
  setVocalStream: React.Dispatch<React.SetStateAction<MediaStream | null>>;
  vocalAudioUrl: string | null;
  setVocalAudioUrl: React.Dispatch<React.SetStateAction<string | null>>;
  isCustomPlayingVocal: boolean;
  setIsCustomPlayingVocal: React.Dispatch<React.SetStateAction<boolean>>;
  customVocalTime: number;
  setCustomVocalTime: React.Dispatch<React.SetStateAction<number>>;
  customVocalDuration: number;
  setCustomVocalDuration: React.Dispatch<React.SetStateAction<number>>;
  vocalAudioRef: React.MutableRefObject<HTMLAudioElement | null>;
  startVocalRecording: () => Promise<void>;
  stopVocalRecording: () => void;
  handleCustomVocalPlay: () => void;
  deleteCustomVocal: () => void;
  handleTapTempo: () => void;
}

const StudioBoothContext = createContext<StudioBoothState | null>(null);

export function useStudioBoothInternal() {
  const [boothBpm, setBoothBpm] = useState(120);
  const [tapTimes, setTapTimes] = useState<number[]>([]);
  const [isMetronomeActive, setIsMetronomeActive] = useState(false);
  const [metronomeVolume, setMetronomeVolume] = useState(0.5);
  const [isAutoScrollActive, setIsAutoScrollActive] = useState(false);
  const [boothScrollSpeed, setBoothScrollSpeed] = useState(1.5);
  const [boothDroneActive, setBoothDroneActive] = useState(false);
  const [pitchWarmupFrequency, setPitchWarmupFrequency] = useState(110);

  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [isRecordingVocal, setIsRecordingVocal] = useState(false);
  const [vocalStream, setVocalStream] = useState<MediaStream | null>(null);
  const [vocalAudioUrl, setVocalAudioUrl] = useState<string | null>(null);
  const [isCustomPlayingVocal, setIsCustomPlayingVocal] = useState(false);
  const [customVocalTime, setCustomVocalTime] = useState(0);
  const [customVocalDuration, setCustomVocalDuration] = useState(0);
  const vocalAudioRef = useRef<HTMLAudioElement | null>(null);
  const vocalChunksRef = useRef<Blob[]>([]);

  const startVocalRecording = async () => {
    try {
      if (vocalAudioRef.current) {
        vocalAudioRef.current.pause();
        setIsCustomPlayingVocal(false);
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setVocalStream(stream);
      vocalChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          vocalChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(vocalChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setVocalAudioUrl(url);
      };

      recorder.start(100);
      setMediaRecorder(recorder);
      setIsRecordingVocal(true);
    } catch (err) {
      console.error("Failed to start recording:", err);
    }
  };

  const stopVocalRecording = () => {
    if (mediaRecorder && isRecordingVocal) {
      mediaRecorder.stop();
      setIsRecordingVocal(false);
      setMediaRecorder(null);
      if (vocalStream) {
        vocalStream.getTracks().forEach(track => track.stop());
        setVocalStream(null);
      }
    }
  };

  const handleCustomVocalPlay = () => {
    if (vocalAudioRef.current) {
      if (isCustomPlayingVocal) {
        vocalAudioRef.current.pause();
      } else {
        vocalAudioRef.current.play();
      }
      setIsCustomPlayingVocal(!isCustomPlayingVocal);
    }
  };

  const deleteCustomVocal = () => {
    if (vocalAudioUrl) {
      URL.revokeObjectURL(vocalAudioUrl);
      setVocalAudioUrl(null);
      setIsCustomPlayingVocal(false);
      setCustomVocalTime(0);
      setCustomVocalDuration(0);
    }
  };

  useEffect(() => {
    let audioCtx: AudioContext | null = null;
    let timer: any = null;
    const intervalMs = (60 / boothBpm) * 1000;

    try {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (err) {
      console.error('AudioContext is not supported', err);
      return;
    }

    const playTick = () => {
      if (!audioCtx) return;
      
      const indicator = document.getElementById('booth-beat-indicator');
      if (indicator) {
        indicator.classList.remove('opacity-20');
        indicator.classList.add('opacity-100', 'scale-125');
        setTimeout(() => {
          indicator.classList.remove('opacity-100', 'scale-125');
          indicator.classList.add('opacity-20');
        }, 120);
      }

      try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(1000, audioCtx.currentTime); 
        gain.gain.setValueAtTime(metronomeVolume * 0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.04);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.05);
      } catch (e) {
        console.error(e);
      }
    };

    if (isMetronomeActive) {
      playTick();
      timer = setInterval(playTick, intervalMs);
    }

    return () => {
      if (timer) clearInterval(timer);
      if (audioCtx) {
        try {
          audioCtx.close();
        } catch (e) {
          console.warn('Failed to close audio context', e);
        }
      }
    };
  }, [isMetronomeActive, boothBpm, metronomeVolume]);

  const handleTapTempo = useCallback(() => {
    const now = performance.now();
    setTapTimes((prev) => {
      const recent = prev.filter(t => now - t < 3000);
      const updated = [...recent, now];
      if (updated.length > 1) {
        const intervals = [];
        for (let i = 1; i < updated.length; i++) {
          intervals.push(updated[i] - updated[i-1]);
        }
        const avg = intervals.reduce((a, b) => a + b) / intervals.length;
        const newBpm = Math.round(60000 / avg);
        if (newBpm >= 40 && newBpm <= 240) {
          setBoothBpm(newBpm);
        }
      }
      return updated;
    });
  }, []);

  useEffect(() => {
    let audioCtx: AudioContext | null = null;
    let osc: OscillatorNode | null = null;
    let gain: GainNode | null = null;

    if (boothDroneActive) {
      try {
        audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        osc = audioCtx.createOscillator();
        gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(pitchWarmupFrequency, audioCtx.currentTime);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        gain.gain.setValueAtTime(0, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.5);
        osc.start();
      } catch (e) {
        console.error("Drone synthesis failed", e);
      }
    }

    return () => {
      if (gain && audioCtx) {
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
      }
      if (osc && audioCtx) {
        osc.stop(audioCtx.currentTime + 0.5);
      }
      setTimeout(() => {
        if (audioCtx) {
          try { audioCtx.close(); } catch(e) {}
        }
      }, 600);
    };
  }, [boothDroneActive, pitchWarmupFrequency]);

  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const scrollLoop = (time: number) => {
      if (isAutoScrollActive) {
        const delta = time - lastTime;
        const container = document.getElementById('booth-lyrics-container');
        if (container) {
          container.scrollTop += (delta * 0.02 * boothScrollSpeed);
        }
      }
      lastTime = time;
      animationFrameId = requestAnimationFrame(scrollLoop);
    };

    if (isAutoScrollActive) {
      animationFrameId = requestAnimationFrame(scrollLoop);
    }
    
    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isAutoScrollActive, boothScrollSpeed]);

  return {
    boothBpm, setBoothBpm,
    tapTimes, setTapTimes,
    isMetronomeActive, setIsMetronomeActive,
    metronomeVolume, setMetronomeVolume,
    isAutoScrollActive, setIsAutoScrollActive,
    boothScrollSpeed, setBoothScrollSpeed,
    boothDroneActive, setBoothDroneActive,
    pitchWarmupFrequency, setPitchWarmupFrequency,
    mediaRecorder, setMediaRecorder,
    isRecordingVocal, setIsRecordingVocal,
    vocalStream, setVocalStream,
    vocalAudioUrl, setVocalAudioUrl,
    isCustomPlayingVocal, setIsCustomPlayingVocal,
    customVocalTime, setCustomVocalTime,
    customVocalDuration, setCustomVocalDuration,
    vocalAudioRef,
    startVocalRecording, stopVocalRecording,
    handleCustomVocalPlay, deleteCustomVocal,
    handleTapTempo
  };
}

export function StudioBoothProvider({ children }: { children: React.ReactNode }) {
  const state = useStudioBoothInternal();
  return <StudioBoothContext.Provider value={state}>{children}</StudioBoothContext.Provider>;
}

export function useStudioBooth() {
  const context = useContext(StudioBoothContext);
  if (!context) {
    throw new Error('useStudioBooth must be used within a StudioBoothProvider');
  }
  return context;
}
