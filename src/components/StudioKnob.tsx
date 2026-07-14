import React, { useRef, useState, useEffect } from 'react';

interface StudioKnobProps {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  color?: 'indigo' | 'emerald' | 'amber' | 'rose';
}

export default function StudioKnob({
  label,
  options,
  value,
  onChange,
  color = 'indigo'
}: StudioKnobProps) {
  const currentIndex = Math.max(0, options.findIndex(opt => opt.value === value));
  const knobRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const startY = useRef(0);
  const startIndex = useRef(0);

  // Degrees per notch (distributed across a 270-degree arc)
  const totalArc = 270;
  const startDegree = -135; // facing bottom-left
  const degreePerOption = options.length > 1 ? totalArc / (options.length - 1) : 0;
  const currentRotation = startDegree + currentIndex * degreePerOption;

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    startY.current = e.clientY;
    startIndex.current = currentIndex;
    if (knobRef.current) {
      knobRef.current.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    
    // Drag upwards increases value, downwards decreases
    const deltaY = startY.current - e.clientY;
    const steps = Math.round(deltaY / 25); // 25 pixels per option step
    const nextIndex = Math.max(0, Math.min(options.length - 1, startIndex.current + steps));
    
    if (nextIndex !== currentIndex) {
      onChange(options[nextIndex].value);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    if (knobRef.current) {
      knobRef.current.releasePointerCapture(e.pointerId);
    }
  };

  const handleOptionClick = (index: number) => {
    onChange(options[index].value);
  };

  // Color mapping
  const activeColorClasses = {
    indigo: 'bg-indigo-500 border-indigo-400 shadow-[0_0_12px_rgba(99,102,241,0.5)]',
    emerald: 'bg-emerald-500 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.5)]',
    amber: 'bg-amber-500 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.5)]',
    rose: 'bg-rose-500 border-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.5)]'
  };

  const glowTextClasses = {
    indigo: 'text-indigo-400',
    emerald: 'text-emerald-400',
    amber: 'text-amber-400',
    rose: 'text-rose-400'
  };

  const activeTickClasses = {
    indigo: 'h-2 bg-indigo-500 shadow-[0_0_6px_rgba(99,102,241,0.8)]',
    emerald: 'h-2 bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]',
    amber: 'h-2 bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.8)]',
    rose: 'h-2 bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.8)]'
  };

  const activeDotClasses = {
    indigo: 'bg-indigo-400',
    emerald: 'bg-emerald-400',
    amber: 'bg-amber-400',
    rose: 'bg-rose-400'
  };

  return (
    <div className="flex flex-col items-center p-3 bg-zinc-950/40 border border-zinc-900 rounded-2xl select-none" id={`studio-knob-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      {/* Label */}
      <span className="text-[8px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-3">{label}</span>

      {/* Outer Dial Circle with Ticks */}
      <div className="relative w-20 h-20 flex items-center justify-center">
        {/* Ticks positioned radially */}
        {options.map((_, i) => {
          const rotationDeg = startDegree + i * degreePerOption;
          const isActive = i === currentIndex;
          return (
            <div
              key={i}
              className="absolute w-1 h-3 flex justify-center pointer-events-none"
              style={{
                transform: `rotate(${rotationDeg}deg) translateY(-28px)`
              }}
            >
              <div 
                className={`w-[2px] rounded-full transition-all duration-300 ${
                  isActive 
                    ? activeTickClasses[color]
                    : 'h-1 bg-zinc-800'
                }`}
              />
            </div>
          );
        })}

        {/* The Rotatable Hardware Knob */}
        <div
          ref={knobRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          role="slider"
          aria-valuemin={0}
          aria-valuemax={options.length - 1}
          aria-valuenow={currentIndex}
          aria-valuetext={options[currentIndex].label}
          aria-label={label}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
              e.preventDefault();
              if (currentIndex < options.length - 1) onChange(options[currentIndex + 1].value);
            } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
              e.preventDefault();
              if (currentIndex > 0) onChange(options[currentIndex - 1].value);
            }
          }}
          className={`w-12 h-12 rounded-full cursor-ns-resize touch-none select-none relative flex items-center justify-center transition-all duration-75 border-2 border-zinc-800 bg-gradient-to-tr from-zinc-950 via-zinc-900 to-zinc-800 shadow-[0_4px_10px_rgba(0,0,0,0.8)] hover:border-zinc-700 ${
            isDragging ? 'scale-105 shadow-[0_6px_14px_rgba(0,0,0,0.9)] border-zinc-600' : ''
          }`}
          style={{
            transform: `rotate(${currentRotation}deg)`
          }}
        >
          {/* Machine radial lines pattern */}
          <div className="absolute inset-1 rounded-full border border-zinc-800/40 opacity-40 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-800 via-transparent to-transparent pointer-events-none" />
          
          {/* Active pointer notch */}
          <div 
            className={`absolute top-1 w-1 h-3 rounded-full ${activeColorClasses[color]}`}
          />
        </div>
      </div>

      {/* Selected Option Display & Step Buttons */}
      <div className="mt-2.5 w-full text-center space-y-1">
        <div className={`text-[10px] font-mono font-black uppercase tracking-wider ${glowTextClasses[color]}`}>
          {options[currentIndex].label}
        </div>
        
        {/* Notch click links */}
        <div className="flex items-center justify-center gap-1">
          {options.map((opt, i) => (
            <button
              key={opt.value}
              aria-label={opt.label}
              onClick={() => handleOptionClick(i)}
              className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${
                i === currentIndex 
                  ? activeDotClasses[color]
                  : 'bg-zinc-800 hover:bg-zinc-600'
              }`}
              title={opt.label}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
