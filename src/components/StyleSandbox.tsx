import React, { useState } from 'react';
import { Sparkles, Plus, X, Sliders, Music, Smile, Volume2 } from 'lucide-react';

interface StyleSandboxProps {
  stylePrompt: string;
  onChange: (newStyle: string) => void;
}

const CURATED_TAGS = {
  genres: ['indie pop', 'synthwave', 'dream pop', 'r&b', 'hip hop', 'trap', 'hyperpop', 'lo-fi', 'cinematic', 'folk', 'grunge', 'melodic techno'],
  moods: ['dark', 'melancholy', 'uplifting', 'haunting', 'brooding', 'energetic', 'dreamy', 'chill', 'aggressive', 'nostalgic'],
  instruments: ['acoustic guitar', 'analog synth', '808 bass', 'piano', 'electric guitar', 'reverb drums', 'violin'],
  vocals: ['female vocals', 'male vocals', 'whispering', 'soaring vocals', 'melancholic tone', 'reverb vocals']
};

export default function StyleSandbox({ stylePrompt, onChange }: StyleSandboxProps) {
  const [customTag, setCustomTag] = useState('');
  const [activePlatform, setActivePlatform] = useState<'suno' | 'udio'>('suno');
  const [activeCategory, setActiveCategory] = useState<keyof typeof CURATED_TAGS>('genres');

  // Parse current tags from the comma-separated style prompt string
  const currentTags = stylePrompt
    ? stylePrompt
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t.length > 0)
    : [];

  const handleAddTag = (tag: string) => {
    const formattedTag = tag.trim().toLowerCase();
    if (!formattedTag || currentTags.includes(formattedTag)) return;
    
    const updatedTags = [...currentTags, formattedTag];
    onChange(updatedTags.join(', '));
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const updatedTags = currentTags.filter((t) => t !== tagToRemove);
    onChange(updatedTags.join(', '));
  };

  const handleCustomTagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customTag.trim()) {
      handleAddTag(customTag);
      setCustomTag('');
    }
  };

  const handleAutoClean = () => {
    // Unique, low-case, sorted
    const cleaned = Array.from(new Set(currentTags))
      .map(t => t.trim().toLowerCase())
      .filter(Boolean);
    onChange(cleaned.join(', '));
  };

  const sunoMaxChars = 120;
  const currentLength = stylePrompt ? stylePrompt.length : 0;
  const isOverLimit = activePlatform === 'suno' && currentLength > sunoMaxChars;
  const lengthPercentage = Math.min(100, (currentLength / sunoMaxChars) * 100);

  return (
    <div className="space-y-4 p-4 rounded-2xl border border-zinc-800/80 bg-zinc-950/40 backdrop-blur-md" id="style-sandbox-container">
      {/* Sandbox Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-300 font-mono">Style Payload Sandbox</h4>
        </div>
        
        {/* Suno / Udio Platform Mode Selectors */}
        <div className="flex bg-zinc-900 border border-zinc-800/80 p-0.5 rounded-lg text-[8px] font-black uppercase tracking-wider">
          <button
            type="button"
            onClick={() => setActivePlatform('suno')}
            className={`px-2 py-1 rounded-md transition-all ${
              activePlatform === 'suno'
                ? 'bg-zinc-800 text-indigo-400 border border-zinc-700/50'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Suno Mode
          </button>
          <button
            type="button"
            onClick={() => setActivePlatform('udio')}
            className={`px-2 py-1 rounded-md transition-all ${
              activePlatform === 'udio'
                ? 'bg-zinc-800 text-indigo-400 border border-zinc-700/50'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Udio Mode
          </button>
        </div>
      </div>

      {/* Interactive Tag Field (Active Prompt Output) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[8px] font-bold text-zinc-500 uppercase tracking-widest">
          <span>Active Tag String</span>
          <button
            type="button"
            onClick={handleAutoClean}
            className="text-zinc-500 hover:text-white transition-colors uppercase font-black"
          >
            Clean & Format
          </button>
        </div>

        <div className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-xl min-h-[64px] flex flex-wrap gap-1.5 items-start">
          {currentTags.length === 0 ? (
            <span className="text-[10px] text-zinc-600 font-medium italic leading-relaxed">No active style tags. Select tags below or type custom ones to craft the sound profile...</span>
          ) : (
            currentTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[9px] font-black uppercase text-indigo-400 font-mono tracking-wide"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:text-rose-400 transition-colors cursor-pointer"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </span>
            ))
          )}
        </div>

        {/* Character Limit Indicator (For Suno) */}
        {activePlatform === 'suno' && (
          <div className="space-y-1">
            <div className="flex justify-between items-center text-[7.5px] font-bold uppercase tracking-wider">
              <span className={isOverLimit ? 'text-rose-400 font-black' : 'text-zinc-500'}>
                {isOverLimit ? 'Suno Tag Payload Over Limit (Max 120 Chars)' : 'Suno Payload Budget'}
              </span>
              <span className={isOverLimit ? 'text-rose-400 font-black' : 'text-zinc-400'}>
                {currentLength}/{sunoMaxChars} chars
              </span>
            </div>
            <div className="w-full bg-zinc-900 rounded-full h-1 overflow-hidden">
              <div
                style={{ width: `${lengthPercentage}%` }}
                className={`h-full rounded-full transition-all duration-300 ${
                  isOverLimit ? 'bg-rose-500' : lengthPercentage > 85 ? 'bg-amber-500' : 'bg-indigo-500'
                }`}
              />
            </div>
          </div>
        )}
      </div>

      {/* Suggested Tags Catalog Tab Bar */}
      <div className="space-y-2">
        <div className="flex border-b border-zinc-900 pb-1.5 gap-1">
          {(Object.keys(CURATED_TAGS) as Array<keyof typeof CURATED_TAGS>).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-2 py-1 rounded text-[8px] font-black uppercase tracking-wider transition-all border ${
                activeCategory === cat
                  ? 'bg-zinc-900 border-zinc-800 text-indigo-400'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {cat === 'genres' ? <Music className="w-2.5 h-2.5 inline mr-1" /> : null}
              {cat === 'moods' ? <Smile className="w-2.5 h-2.5 inline mr-1" /> : null}
              {cat === 'instruments' ? <Sliders className="w-2.5 h-2.5 inline mr-1" /> : null}
              {cat === 'vocals' ? <Volume2 className="w-2.5 h-2.5 inline mr-1" /> : null}
              {cat}
            </button>
          ))}
        </div>

        {/* Catalog Tag Pool Cloud */}
        <div className="flex flex-wrap gap-1.5 max-h-[85px] overflow-y-auto custom-scrollbar p-1">
          {CURATED_TAGS[activeCategory].map((tag) => {
            const isSelected = currentTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => handleAddTag(tag)}
                disabled={isSelected}
                className={`px-2 py-1 rounded-lg text-[9px] font-mono uppercase tracking-wide transition-all border ${
                  isSelected
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-600 cursor-not-allowed opacity-55'
                    : 'bg-zinc-950 hover:bg-zinc-900 border-zinc-900 text-zinc-400 hover:text-white'
                }`}
              >
                + {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Tag Input Builder Form */}
      <form onSubmit={handleCustomTagSubmit} className="flex gap-2">
        <input
          type="text"
          value={customTag}
          onChange={(e) => setCustomTag(e.target.value)}
          placeholder="Add custom descriptor (e.g. vintage reverb, darkwave)..."
          className="flex-1 bg-zinc-950 border border-zinc-900 rounded-xl px-3 py-1.5 text-[10px] text-zinc-300 font-bold focus:outline-none focus:border-indigo-500 placeholder:text-zinc-600"
        />
        <button
          type="submit"
          className="px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-indigo-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
