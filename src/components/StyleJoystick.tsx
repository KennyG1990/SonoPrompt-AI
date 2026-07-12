import React, { useRef, useState, useEffect } from 'react';
import { Target } from 'lucide-react';

interface StyleJoystickProps {
  onStyleBlend: (blendDescription: string, blendRules: string) => void;
}

export default function StyleJoystick({ onStyleBlend }: StyleJoystickProps) {
  const padRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 }); // -100 to 100
  const [isDragging, setIsDragging] = useState(false);

  const onStyleBlendRef = useRef(onStyleBlend);

  useEffect(() => {
    onStyleBlendRef.current = onStyleBlend;
  }, [onStyleBlend]);

  // Derive styles and rules based on 2D coordinates using true bilinear interpolation
  useEffect(() => {
    const { x, y } = position;

    // Convert x, y from [-100, 100] to u, v in [0, 1] for interpolation weights
    const u = (x + 100) / 200;
    const v = (y + 100) / 200;

    // Calculate Bilinear Weights for the 4 style poles
    // Bottom-Left (0, 0) -> Detached Organic (Sub-Zero Gothic Folk)
    // Bottom-Right (1, 0) -> Detached Electronic (Automated Autopsy)
    // Top-Left (0, 1) -> Manic Organic (Radioactive Neo-Folk)
    // Top-Right (1, 1) -> Manic Electronic (Radioactive Cyber-Synthwave)
    const w_bl = (1 - u) * (1 - v);
    const w_br = u * (1 - v);
    const w_tl = (1 - u) * v;
    const w_tr = u * v;

    // Format weights as integer percentages (ensuring they sum close to 100)
    const pct_bl = Math.round(w_bl * 100);
    const pct_br = Math.round(w_br * 100);
    const pct_tl = Math.round(w_tl * 100);
    const pct_tr = Math.round(w_tr * 100);

    // Sort to find dominant influences
    const influences = [
      { name: "Manic Electronic (Radioactive Cyber-Synthwave)", weight: pct_tr },
      { name: "Manic Organic (Radioactive Neo-Folk)", weight: pct_tl },
      { name: "Detached Electronic (Automated Autopsy)", weight: pct_br },
      { name: "Detached Organic (Sub-Zero Gothic Folk)", weight: pct_bl }
    ].sort((a, b) => b.weight - a.weight);

    // Format descriptive blend statement
    const styleTerm = `${influences[0].name} [${influences[0].weight}%] + ${influences[1].name} [${influences[1].weight}%]`;

    // Dynamic prompt rules representing precise style mixes
    const rulesText = `DYNAMIC BLENDED LYRICIST PERSONALITY PROFILE (CONTINUOUS MATRICIAL BLEND):
You are writing lyrics under a precise mix of style guidelines computed from coordinate joystick settings. You must cross-pollinate your generation according to the following mathematical breakdown of style rules:

- MANIC ELECTRONIC / RADIOACTIVE CYBER-SYNTHWAVE LEVEL: ${pct_tr}%
  Directives: High-gloss voltage, digital glitches, fragmented sentences, neon imagery, frantic robotic repetition, and submission to network circuits.
  
- MANIC ORGANIC / RADIOACTIVE NEO-FOLK LEVEL: ${pct_tl}%
  Directives: High-density conversational prose, raw rustic dirt, ancient spiritual imagery, visceral biological details, loud-quiet dynamics, and raw emotional frustration.

- DETACHED ELECTRONIC / AUTOMATED AUTOPSY LEVEL: ${pct_br}%
  Directives: Sub-zero coldwave, concrete walls, steel cables, network submission, terminal clinical observation, and deadpan mechanical delivery.

- DETACHED ORGANIC / SUB-ZERO GOTHIC FOLK LEVEL: ${pct_bl}%
  Directives: Restrained plainspoken portrait, simple words, bone-white light, slow-pulse winter environments, and cold unvarnished acoustic storytelling.

INSTRUCTION RULES:
1. Synthesize these active characteristics in exact proportion to their percentage settings.
2. Pace and Cadence: Keep lines extremely short, punchy, conversational, and raw. If Manic is dominant, accelerate the syllable densities and sensory overload. If Detached is dominant, enforce deadpan clinical observations and sub-zero self-pity.
3. Vocabulary constraint: Prioritize simple, primal words (like "scars", "drink", "pretend", "tease", "touch", "body", "lies", "eyes", "tied") while using physical grounding rather than abstract concepts.`;

    const blendExplanation = `Coordinates: [X: ${x}%, Y: ${y}%] — ${styleTerm}`;
    onStyleBlendRef.current(blendExplanation, rulesText);
  }, [position]);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    updatePosition(e);
    if (padRef.current) {
      padRef.current.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    updatePosition(e);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    if (padRef.current) {
      padRef.current.releasePointerCapture(e.pointerId);
    }
  };

  const updatePosition = (e: React.PointerEvent) => {
    if (!padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    
    // Scale to -100 to 100
    const rawX = ((e.clientX - rect.left) / rect.width) * 200 - 100;
    const rawY = -(((e.clientY - rect.top) / rect.height) * 200 - 100); // Invert Y-axis

    const x = Math.max(-100, Math.min(100, Math.round(rawX)));
    const y = Math.max(-100, Math.min(100, Math.round(rawY)));

    setPosition({ x, y });
  };

  return (
    <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-2xl p-5 space-y-4 shadow-inner">
      <div className="flex items-center justify-between">
        <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
          <Target className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          2D Continuous Style-Blending Joystick
        </label>
        <div className="flex items-center gap-2">
          <span className="text-[8px] text-zinc-500 font-mono">
            X: {position.x}% | Y: {position.y}%
          </span>
          {(position.x !== 0 || position.y !== 0) && (
            <button
              onClick={() => setPosition({ x: 0, y: 0 })}
              className="px-1.5 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800/80 text-[7.5px] font-black uppercase text-indigo-400 hover:text-indigo-300 transition-colors"
              title="Reset coordinates to neutral center"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* The Pad Container */}
      <div 
        ref={padRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={() => setPosition({ x: 0, y: 0 })}
        className="relative h-44 w-full bg-zinc-950/80 border border-zinc-900 rounded-xl cursor-crosshair overflow-hidden touch-none select-none select-text"
        id="style-joystick-pad"
        title="Drag pointer or double-click to snap center"
      >
        {/* Radar grids */}
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
          <div className="border-r border-b border-zinc-900 border-dashed" />
          <div className="border-b border-zinc-900 border-dashed" />
          <div className="border-r border-zinc-900 border-dashed" />
          <div className="border-zinc-900 border-dashed" />
        </div>

        {/* Diagonal axis labels */}
        <div className="absolute top-2 left-3 text-[7.5px] font-black text-zinc-600 uppercase tracking-wider">
          Manic Organic
        </div>
        <div className="absolute top-2 right-3 text-[7.5px] font-black text-zinc-600 uppercase tracking-wider">
          Manic Electronic
        </div>
        <div className="absolute bottom-2 left-3 text-[7.5px] font-black text-zinc-600 uppercase tracking-wider">
          Detached Organic
        </div>
        <div className="absolute bottom-2 right-3 text-[7.5px] font-black text-zinc-600 uppercase tracking-wider">
          Detached Electronic
        </div>

        {/* Center Target Marker */}
        <div 
          className="absolute w-2 h-2 bg-zinc-800 rounded-full"
          style={{ left: 'calc(50% - 4px)', top: 'calc(50% - 4px)' }}
        />

        {/* Interactive Joystick Dot */}
        <div 
          className="absolute w-7 h-7 rounded-full bg-indigo-500/20 border-2 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.6)] flex items-center justify-center transition-all duration-75 pointer-events-none"
          style={{ 
            left: `calc(${50 + position.x / 2}% - 14px)`,
            top: `calc(${50 - position.y / 2}% - 14px)`
          }}
        >
          <div className="w-1.5 h-1.5 bg-white rounded-full" />
        </div>
      </div>

      <div className="text-[8.5px] text-zinc-500 leading-relaxed font-sans italic max-w-md">
        Drag the coordinate target around the matrix board. Dragging computes continuous, mathematically precise mixes of the four style poles to dynamically populate prompt configurations for the AI lyrics engine.
      </div>
    </div>
  );
}
