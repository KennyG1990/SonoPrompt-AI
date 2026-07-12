import { useEffect, useRef } from 'react';

interface VocalSpectrumVisualizerProps {
  stream: MediaStream | null;
  isRecording: boolean;
}

export default function VocalSpectrumVisualizer({ stream, isRecording }: VocalSpectrumVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  useEffect(() => {
    if (!stream || !isRecording) {
      // Cleanup
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close();
      }
      audioCtxRef.current = null;
      analyserRef.current = null;
      sourceRef.current = null;
      
      // Clear canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          drawSilentLine(ctx, canvas.width, canvas.height);
        }
      }
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      audioCtxRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      sourceRef.current = source;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const draw = () => {
        if (!analyserRef.current || !canvasRef.current) return;
        animationRef.current = requestAnimationFrame(draw);

        const width = canvas.width;
        const height = canvas.height;
        ctx.clearRect(0, 0, width, height);

        analyser.getByteFrequencyData(dataArray);

        // Draw ambient glow background
        const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
        bgGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        bgGradient.addColorStop(1, 'rgba(99, 102, 241, 0.05)');
        ctx.fillStyle = bgGradient;
        ctx.fillRect(0, 0, width, height);

        // Calculate average volume for pulse size
        let total = 0;
        for (let i = 0; i < bufferLength; i++) {
          total += dataArray[i];
        }
        const average = total / bufferLength;
        const amplitudeMultiplier = average / 128; // 0 to 2 scale

        // Draw symmetric glowing frequency waves
        const barWidth = (width / bufferLength) * 1.5;
        let barHeight;
        let x = 0;

        ctx.lineWidth = 2;
        ctx.lineCap = 'round';

        // Draw spectrum from center outwards (Symmetrical visualizer)
        const centerY = height / 2;

        for (let i = 0; i < bufferLength; i++) {
          barHeight = (dataArray[i] / 255) * (height * 0.8);
          if (barHeight < 3) barHeight = 3;

          const percent = i / bufferLength;
          const green = Math.floor(100 + percent * 100);
          const blue = 241;
          const red = Math.floor(99 - percent * 50);

          // Neon glowing styles
          ctx.strokeStyle = `rgb(${red}, ${green}, ${blue})`;
          ctx.shadowBlur = 10;
          ctx.shadowColor = `rgba(${red}, ${green}, ${blue}, 0.5)`;

          // Draw upper and lower mirrored bars
          ctx.beginPath();
          ctx.moveTo(width / 2 + x, centerY - barHeight / 2);
          ctx.lineTo(width / 2 + x, centerY + barHeight / 2);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(width / 2 - x, centerY - barHeight / 2);
          ctx.lineTo(width / 2 - x, centerY + barHeight / 2);
          ctx.stroke();

          x += barWidth;
        }

        // Draw horizontal timeline/vibe line through the middle
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 1;
        ctx.moveTo(0, centerY);
        ctx.lineTo(width, centerY);
        ctx.stroke();

        // Add small center core
        ctx.beginPath();
        ctx.arc(width / 2, centerY, 4 + amplitudeMultiplier * 6, 0, Math.PI * 2);
        ctx.fillStyle = '#818cf8';
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(129, 140, 248, 0.8)';
        ctx.fill();
        ctx.shadowBlur = 0;
      };

      draw();
    } catch (err) {
      console.error('AudioContext Visualizer failed', err);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close();
      }
    };
  }, [stream, isRecording]);

  const drawSilentLine = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    
    // Draw tiny pulse center dot
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(99, 102, 241, 0.5)';
    ctx.fill();
  };

  useEffect(() => {
    // Initial silent render
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawSilentLine(ctx, canvas.width, canvas.height);
      }
    }
  }, []);

  return (
    <div className="relative bg-zinc-950/80 border border-zinc-800/80 rounded-xl p-1 overflow-hidden h-10 w-32 md:w-48 flex items-center justify-center">
      <canvas 
        ref={canvasRef} 
        width={192} 
        height={32} 
        className="w-full h-full opacity-90"
      />
      
      {isRecording && (
        <span className="absolute bottom-1 right-2 text-[7px] font-mono text-rose-500 font-bold uppercase tracking-widest animate-pulse flex items-center gap-0.5">
          <span className="w-1 h-1 rounded-full bg-rose-500" />
          Live Input
        </span>
      )}
    </div>
  );
}
