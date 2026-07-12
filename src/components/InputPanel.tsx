import { motion, AnimatePresence } from 'motion/react';
import { useDropzone } from 'react-dropzone';
import { Sparkles, ChevronDown, Music, Cpu, Mic2, FileText, Loader2, RefreshCw, AlertCircle, GitCompare, LayoutDashboard, Plus, Check, X, Settings2 } from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import InputSelector from './InputSelector';
import WaveformVisualizer from './WaveformVisualizer';
import CompareView from './CompareView';
import ErrorBoundary from './ErrorBoundary';
import StyleJoystick from './StyleJoystick';
import StudioKnob from './StudioKnob';
import { STYLE_LANES, CRAFT_LAYERS, HEAT_MODIFIERS } from '../constants/lyricsConfig';


export default function InputPanel() {
  const state = useAppState();
  const {
    activeTab, setActiveTab,
    analyzeSong, setAnalyzeSong, analyzeInputType, setAnalyzeInputType, analyzeLink, setAnalyzeLink,
    getRootPropsAnalyze, getInputPropsAnalyze, isDragActiveAnalyze,
    compareSong1, setCompareSong1, compareSong2, setCompareSong2,
    compareInputType1, setCompareInputType1, compareInputType2, setCompareInputType2,
    compareLink1, setCompareLink1, compareLink2, setCompareLink2,
    isAnalyzing, currentAction, handleAnalyzeAction,
    error, success, setSuccess,
    toggleSection, expandedSections,
    lyricsTheme, setLyricsTheme, visualAnchor, setVisualAnchor, emotionalArc, setEmotionalArc,
    instrumentalPacing, setInstrumentalPacing, rhymeComplexity, setRhymeComplexity,
    extractedProfile, updateProfileField,
    handleDeployToStudio, handleReset,
    songTitle, setSongTitle,
    customStructure, setCustomStructure,
    isUsingJoystick, setIsUsingJoystick, setIsUsingLayers,
    selectedLaneId, setSelectedLaneId,
    selectedCraftId, setSelectedCraftId,
    selectedHeatId, setSelectedHeatId,
    setJoystickBlendDescription, setLyricistPersonality, setActiveProfileId,
    joystickBlendDescription, profiles, handleProfileSelect, activeProfileId,
    isSavingProfile, setIsSavingProfile, lyricistPersonality,
    newProfileName, setNewProfileName, handleSaveNewProfile, handlePersonalityChange,
    injectVocalTags, setInjectVocalTags, handleDetectLyricalDNA, isDetectingLyrics,
    setExtractedProfile
  } = state;


  return (
    <>
      {/* Input Section */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-zinc-900/40 border border-white/[0.03] rounded-[32px] p-8 min-h-[300px] flex flex-col shadow-2xl glass-card">
              <div className={activeTab === 'analyze' ? 'flex-1 flex flex-col justify-center gap-8' : 'hidden'}>
                <InputSelector
                  label="Song (Upload or Link)"
                  song={analyzeSong}
                  inputType={analyzeInputType}
                  setInputType={setAnalyzeInputType}
                  linkValue={analyzeLink}
                  setLinkValue={setAnalyzeLink}
                  getRootProps={getRootPropsAnalyze}
                  getInputProps={getInputPropsAnalyze}
                  isDragActive={isDragActiveAnalyze}
                  onRemoveFile={() => setAnalyzeSong(null)}
                />

                {((analyzeInputType === 'link' && analyzeLink.trim()) || (analyzeInputType === 'upload' && analyzeSong)) && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <WaveformVisualizer
                      audioUrl={analyzeInputType === 'link' ? analyzeLink : null}
                      audioFile={(analyzeInputType === 'upload' && analyzeSong && analyzeSong.type === 'file') ? analyzeSong.file : null}
                      fileName={(analyzeInputType === 'upload' && analyzeSong && analyzeSong.type === 'file') ? analyzeSong.file.name : analyzeLink}
                      themeColor="indigo"
                    />
                  </div>
                )}

                {((analyzeInputType === 'link' && analyzeLink.trim()) || (analyzeInputType === 'upload' && analyzeSong)) && (
                  <div className="flex gap-2 -mt-4">
                    <button
                      onClick={() => {
                        setCompareInputType1(analyzeInputType);
                        if (analyzeInputType === 'link') {
                          setCompareLink1(analyzeLink);
                        } else {
                          setCompareSong1(analyzeSong);
                        }
                        setSuccess("Mapped active song as Song 1 for Comparison!");
                      }}
                      className="flex-1 py-1.5 px-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 hover:text-indigo-400 text-[10px] font-black uppercase tracking-widest text-zinc-400 transition-colors border border-zinc-800/50"
                    >
                      → Song 1 (Compare)
                    </button>
                    <button
                      onClick={() => {
                        setCompareInputType2(analyzeInputType);
                        if (analyzeInputType === 'link') {
                          setCompareLink2(analyzeLink);
                        } else {
                          setCompareSong2(analyzeSong);
                        }
                        setSuccess("Mapped active song as Song 2 for Comparison!");
                      }}
                      className="flex-1 py-1.5 px-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 hover:text-indigo-400 text-[10px] font-black uppercase tracking-widest text-zinc-400 transition-colors border border-zinc-800/50"
                    >
                      → Song 2 (Compare)
                    </button>
                  </div>
                )}
                
                {/* Collapsible Accordion Configuration Panel */}
                <div className="space-y-4 mt-4 border-t border-zinc-800/50 pt-6">
                  
                  {/* Section 1: Acoustic Blueprint */}
                  <div className="border border-zinc-800/80 rounded-2xl bg-zinc-950/20 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleSection('blueprint')}
                      className="w-full flex items-center justify-between text-left text-xs font-black uppercase tracking-widest text-zinc-300 hover:text-white transition-colors px-5 py-4 bg-zinc-900/10"
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                        <span>1. Creative Blueprint</span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform duration-300 ${expandedSections.blueprint ? 'rotate-180 text-indigo-400' : ''}`} />
                    </button>
                    
                    <AnimatePresence initial={false}>
                      {expandedSections.blueprint && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                        >
                          <div className="px-5 pb-5 pt-3 space-y-4 border-t border-zinc-900/50">
                            <div className="space-y-2">
                              <label htmlFor="lyrics-theme" className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-1">
                                Theme or Mood (Optional)
                              </label>
                              <input
                                id="lyrics-theme"
                                type="text"
                                value={lyricsTheme}
                                onChange={(e) => setLyricsTheme(e.target.value)}
                                placeholder="e.g., 'A bittersweet breakup in the rain' or 'Cyberpunk'"
                                className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl px-4 py-2.5 text-xs text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-1">Visual Anchor / Seed Object</label>
                              <input 
                                type="text" 
                                value={visualAnchor} 
                                onChange={(e) => setVisualAnchor(e.target.value)} 
                                placeholder="e.g., 'A cracked iPhone screen', 'A single red balloon'" 
                                className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl px-4 py-2.5 text-xs text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-1">Structural Blueprint</label>
                              <input 
                                type="text" 
                                value={customStructure} 
                                onChange={(e) => setCustomStructure(e.target.value)} 
                                placeholder="e.g., '[Intro], [Verse 1], [Chorus]'" 
                                className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl px-4 py-2.5 text-xs text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                              />
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Section 2: Lyricist Style Engine */}
                  <div className="border border-zinc-800/80 rounded-2xl bg-zinc-950/20 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleSection('lyricist')}
                      className="w-full flex items-center justify-between text-left text-xs font-black uppercase tracking-widest text-zinc-300 hover:text-white transition-colors px-5 py-4 bg-zinc-900/10"
                    >
                      <div className="flex items-center gap-2">
                        <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" />
                        <span>2. Lyricist Engine</span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform duration-300 ${expandedSections.lyricist ? 'rotate-180 text-indigo-400' : ''}`} />
                    </button>

                    <AnimatePresence initial={false}>
                      {expandedSections.lyricist && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                        >
                          <div className="px-5 pb-5 pt-3 space-y-4 border-t border-zinc-900/50">
                            <div className="flex items-center justify-between gap-4 mb-2">
                              <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Blend Mode</span>
                              <div className="flex bg-zinc-950 p-1 rounded-lg gap-1 border border-zinc-800/80">
                                <button
                                  type="button"
                                  onClick={() => { setIsUsingJoystick(false); setIsUsingLayers(true); }}
                                  className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider transition-all ${!isUsingJoystick ? 'bg-zinc-800 text-white' : 'text-zinc-600 hover:text-zinc-400'}`}
                                >
                                  Discrete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { setIsUsingJoystick(true); setIsUsingLayers(false); }}
                                  className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider transition-all ${isUsingJoystick ? 'bg-indigo-600/20 text-indigo-400' : 'text-zinc-600 hover:text-zinc-400'}`}
                                >
                                  Joystick
                                </button>
                              </div>
                            </div>

                            {!isUsingJoystick ? (
                              <div className="grid grid-cols-3 gap-2">
                                <div className="space-y-1">
                                  <label className="text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Identity</label>
                                  <select 
                                    value={selectedLaneId}
                                    onChange={(e) => { setSelectedLaneId(e.target.value); setIsUsingLayers(true); }}
                                    className="w-full bg-zinc-950 text-white border border-zinc-800 rounded-lg px-2 py-1.5 text-[9px] focus:outline-none focus:border-indigo-500 font-bold uppercase tracking-tight"
                                  >
                                    {STYLE_LANES.map(lane => <option key={lane.id} value={lane.id}>{lane.name}</option>)}
                                  </select>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Technique</label>
                                  <select 
                                    value={selectedCraftId}
                                    onChange={(e) => { setSelectedCraftId(e.target.value); setIsUsingLayers(true); }}
                                    className="w-full bg-zinc-950 text-white border border-zinc-800 rounded-lg px-2 py-1.5 text-[9px] focus:outline-none focus:border-indigo-500 font-bold uppercase tracking-tight"
                                  >
                                    {CRAFT_LAYERS.map(craft => <option key={craft.id} value={craft.id}>{craft.name}</option>)}
                                  </select>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Intensity</label>
                                  <select 
                                    value={selectedHeatId}
                                    onChange={(e) => { setSelectedHeatId(e.target.value); setIsUsingLayers(true); }}
                                    className="w-full bg-zinc-950 text-white border border-zinc-800 rounded-lg px-2 py-1.5 text-[9px] focus:outline-none focus:border-indigo-500 font-bold uppercase tracking-tight"
                                  >
                                    {HEAT_MODIFIERS.map(heat => <option key={heat.id} value={heat.id}>{heat.name}</option>)}
                                  </select>
                                </div>
                              </div>
                            ) : (
                              <div>
                                <StyleJoystick
                                  onStyleBlend={(desc, rules) => {
                                    setJoystickBlendDescription(desc);
                                    setLyricistPersonality(rules);
                                    setActiveProfileId('');
                                  }}
                                />
                                {joystickBlendDescription && (
                                  <div className="mt-2 px-3 py-1.5 bg-indigo-500/5 border border-indigo-500/10 rounded-lg text-[8.5px] font-mono text-indigo-400 uppercase tracking-wider text-center">
                                    {joystickBlendDescription}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Preset Manager & Saved Presets */}
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {profiles.map(profile => (
                                <button
                                  key={profile.id}
                                  onClick={() => handleProfileSelect(profile.id)}
                                  className={`px-2.5 py-1 rounded-lg text-[9px] font-black border transition-all ${
                                    activeProfileId === profile.id 
                                      ? 'bg-white text-black border-white shadow-md' 
                                      : 'bg-zinc-950 border-zinc-800/80 text-zinc-500 hover:text-zinc-300'
                                  }`}
                                >
                                  {profile.name}
                                </button>
                              ))}
                              {!isSavingProfile ? (
                                <button
                                  onClick={() => setIsSavingProfile(true)}
                                  disabled={!lyricistPersonality.trim()}
                                  className="px-2.5 py-1 rounded-lg text-[9px] font-black bg-zinc-950 border border-zinc-800/80 text-zinc-600 hover:text-indigo-400 transition-all flex items-center gap-1 disabled:opacity-30"
                                >
                                  <Plus className="w-3 h-3" /> SAVE AS PRESET
                                </button>
                              ) : (
                                <div className="flex items-center gap-1 bg-zinc-950 px-2 py-1 rounded-lg border border-indigo-500 shadow-md">
                                  <input
                                    type="text"
                                    value={newProfileName}
                                    onChange={(e) => setNewProfileName(e.target.value)}
                                    placeholder="Name..."
                                    className="bg-transparent border-none px-0 py-0.5 text-[9px] text-white focus:ring-0 w-16 font-bold uppercase"
                                    autoFocus
                                  />
                                  <button onClick={handleSaveNewProfile} disabled={!newProfileName.trim()} className="text-white hover:text-indigo-400">
                                    <Check className="w-3 h-3" />
                                  </button>
                                  <button onClick={() => setIsSavingProfile(false)} className="text-zinc-600 hover:text-white">
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              )}
                            </div>

                            <div className="space-y-1">
                              <label htmlFor="lyricist-personality" className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest pl-1">Creative Guidelines / Personality</label>
                              <textarea
                                id="lyricist-personality"
                                value={lyricistPersonality}
                                onChange={(e) => handlePersonalityChange(e.target.value)}
                                placeholder="e.g., 'Write like a noir detective. Cinematic imagery. No rhyming metaphors.'"
                                className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl px-4 py-2.5 text-xs text-zinc-200 placeholder:text-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all min-h-[90px] custom-scrollbar"
                              />
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Section 3: Steering Signals & Output */}
                  <div className="border border-zinc-800/80 rounded-2xl bg-zinc-950/20 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleSection('creativeDna')}
                      className="w-full flex items-center justify-between text-left text-xs font-black uppercase tracking-widest text-zinc-300 hover:text-white transition-colors px-5 py-4 bg-zinc-900/10"
                    >
                      <div className="flex items-center gap-2">
                        <Settings2 className="w-3.5 h-3.5 text-indigo-400" />
                        <span>3. Steering Signals</span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform duration-300 ${expandedSections.creativeDna ? 'rotate-180 text-indigo-400' : ''}`} />
                    </button>

                    <AnimatePresence initial={false}>
                      {expandedSections.creativeDna && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                        >
                          <div className="px-5 pb-5 pt-3 space-y-4 border-t border-zinc-900/50">
                            <div className="grid grid-cols-3 gap-3">
                              <StudioKnob
                                label="Rhyme Scheme"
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
                                label="Emotional Arc"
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
                                  { value: 'cinematic', label: 'Cinematic' }
                                ]}
                                color="emerald"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Vocal Audio Tags</label>
                              <button
                                type="button"
                                onClick={() => setInjectVocalTags(!injectVocalTags)}
                                className={`w-full py-2.5 px-3 rounded-xl text-[10px] font-mono font-black transition-all border ${
                                  injectVocalTags 
                                    ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30 shadow-[0_0_10px_rgba(99,102,241,0.15)]' 
                                    : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700'
                                }`}
                              >
                                {injectVocalTags ? '• VOCAL_TAGS_ACTIVE' : '• VOCAL_TAGS_BYPASS'}
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Section 4: Vocal & Aesthetic Profile */}
                  <div className="border border-zinc-800/80 rounded-2xl bg-zinc-950/20 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleSection('vocalAesthetic')}
                      className="w-full flex items-center justify-between text-left text-xs font-black uppercase tracking-widest text-zinc-300 hover:text-white transition-colors px-5 py-4 bg-zinc-900/10"
                    >
                      <div className="flex items-center gap-2">
                        <Music className="w-3.5 h-3.5 text-indigo-400" />
                        <span>4. Vocal & Aesthetic Profile</span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform duration-300 ${expandedSections.vocalAesthetic ? 'rotate-180 text-indigo-400' : ''}`} />
                    </button>

                    <AnimatePresence initial={false}>
                      {expandedSections.vocalAesthetic && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                        >
                          <div className="px-5 pb-5 pt-3 space-y-4 border-t border-zinc-900/50">
                            {extractedProfile ? (
                              <>
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Vocal Persona</label>
                                    <input type="text" value={extractedProfile.vocalPersona} onChange={(e) => updateProfileField('vocalPersona', e.target.value)} className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500" />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Emotional Tone</label>
                                    <input type="text" value={extractedProfile.emotionalTone} onChange={(e) => updateProfileField('emotionalTone', e.target.value)} className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500" />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Relationship Dynamic</label>
                                    <input type="text" value={extractedProfile.relationshipDynamic || ''} onChange={(e) => updateProfileField('relationshipDynamic', e.target.value)} placeholder="Tension..." className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500" />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Lyrical Density</label>
                                    <input type="text" value={extractedProfile.lyricalDensity || ''} onChange={(e) => updateProfileField('lyricalDensity', e.target.value)} placeholder="Sparse..." className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500" />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Environment</label>
                                    <input type="text" value={extractedProfile.environment || ''} onChange={(e) => updateProfileField('environment', e.target.value)} placeholder="Neon hallway..." className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500" />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Sensory Palette</label>
                                    <input type="text" value={extractedProfile.sensoryPalette || ''} onChange={(e) => updateProfileField('sensoryPalette', e.target.value)} placeholder="Ozone, rain..." className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500" />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Physical Motif</label>
                                    <input type="text" value={extractedProfile.physicalMotif || ''} onChange={(e) => updateProfileField('physicalMotif', e.target.value)} placeholder="Silver locket, fog..." className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500" />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Chorus Behavior</label>
                                    <input type="text" value={extractedProfile.chorusBehavior || ''} onChange={(e) => updateProfileField('chorusBehavior', e.target.value)} placeholder="Blunt..." className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500" />
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <div className="flex items-center justify-between">
                                    <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Lyrical Themes</label>
                                    <button
                                      type="button"
                                      onClick={handleDetectLyricalDNA}
                                      disabled={isDetectingLyrics}
                                      className="flex items-center gap-1 text-[8px] font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-wider bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded transition-colors disabled:opacity-50"
                                    >
                                      {isDetectingLyrics ? 'Decrypting...' : 'Decrypt Lyrics DNA'}
                                    </button>
                                  </div>
                                  <textarea 
                                    value={extractedProfile.lyricalTheme || ''} 
                                    onChange={(e) => updateProfileField('lyricalTheme', e.target.value)} 
                                    placeholder="Thematic analysis..." 
                                    className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500 min-h-[60px]"
                                  />
                                </div>
                              </>
                            ) : (
                              <div className="py-4 text-center">
                                <p className="text-[10px] text-zinc-600 uppercase font-black tracking-widest mb-3">No Active Profile</p>
                                <button
                                  type="button"
                                  onClick={() => setExtractedProfile({
                                    vocalPersona: "New Artist",
                                    emotionalTone: "Nuanced",
                                    relationshipDynamic: "Complex",
                                    lyricalDensity: "Balanced",
                                    environment: "",
                                    sensoryPalette: "",
                                    physicalMotif: "",
                                    chorusBehavior: "",
                                    lyricalTheme: "",
                                    sonicDNA: { energy: 50, rhythmicComplexity: 50, emotionalDarkness: 50, vocalClarity: 50, productionPolish: 50, seduction: 50, explicit: 50 },
                                    visualPrompt: "",
                                    musicalPrompt: "",
                                    stylePrompt: ""
                                  })}
                                  className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white px-4 py-2 rounded-xl text-[9px] font-black transition-all uppercase tracking-widest"
                                >
                                  Initialize Profile
                                </button>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                </div>
              </div>

                <div className={activeTab === 'compare' ? 'flex-1 flex flex-col justify-center' : 'hidden'}>
                  <ErrorBoundary fallbackMessage="The comparison engine failed to render. Please try analyzing the tracks individually.">
                    <CompareView
                      compareSong1={compareSong1}
                      compareSong2={compareSong2}
                      compareInputType1={compareInputType1}
                      compareInputType2={compareInputType2}
                      compareLink1={compareLink1}
                      compareLink2={compareLink2}
                      setCompareSong1={setCompareSong1}
                      setCompareSong2={setCompareSong2}
                      setCompareInputType1={setCompareInputType1}
                      setCompareInputType2={setCompareInputType2}
                      setCompareLink1={setCompareLink1}
                      setCompareLink2={setCompareLink2}
                      isAnalyzing={isAnalyzing}
                      currentAction={currentAction}
                      onCompare={() => handleAnalyzeAction('compare')}
                      onAnalyzeSong1={() => {
                        setAnalyzeInputType(compareInputType1);
                        if (compareInputType1 === 'link') {
                          setAnalyzeLink(compareLink1);
                        } else {
                          setAnalyzeSong(compareSong1);
                        }
                        setActiveTab('analyze');
                        setSuccess("Mapped Song 1 for DNA Extraction & Lyrical Analysis!");
                      }}
                      onAnalyzeSong2={() => {
                        setAnalyzeInputType(compareInputType2);
                        if (compareInputType2 === 'link') {
                          setAnalyzeLink(compareLink2);
                        } else {
                          setAnalyzeSong(compareSong2);
                        }
                        setActiveTab('analyze');
                        setSuccess("Mapped Song 2 for DNA Extraction & Lyrical Analysis!");
                      }}
                    />
                  </ErrorBoundary>
                </div>

              {activeTab === 'analyze' && (
                <div className="mt-6 flex flex-col gap-3">
                  {!extractedProfile ? (
                    <button
                      onClick={() => handleAnalyzeAction('analyze')}
                      disabled={
                        isAnalyzing || 
                        (analyzeInputType === 'link' && !analyzeLink.trim()) || 
                        (analyzeInputType === 'upload' && !analyzeSong)
                      }
                      className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isAnalyzing && currentAction === 'analyze' ? (
                        <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing...</>
                      ) : (
                        <><Sparkles className="w-5 h-5" /> Step 1: Extract Musical DNA</>
                      )}
                    </button>
                  ) : (
                    <div className="flex gap-4">
                      <button
                        onClick={() => handleAnalyzeAction('analyze')}
                        disabled={
                          isAnalyzing || 
                          (analyzeInputType === 'link' && !analyzeLink.trim()) || 
                          (analyzeInputType === 'upload' && !analyzeSong)
                        }
                        className="flex-[0.5] bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {isAnalyzing && currentAction === 'analyze' ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
                        Re-Analyze
                      </button>
                      <button
                        onClick={() => handleAnalyzeAction('lyrics')}
                        disabled={
                          isAnalyzing || 
                          (!lyricsTheme.trim() && !extractedProfile)
                        }
                        className="flex-[1.5] bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {isAnalyzing && currentAction === 'lyrics' ? (
                          <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</>
                        ) : (
                          <><FileText className="w-5 h-5" /> Step 3: Generate Lyrics</>
                        )}
                      </button>
                    </div>
                  )}
                  {extractedProfile && !lyricsTheme.trim() && (
                     <button
                        onClick={() => handleAnalyzeAction('lyrics')}
                        disabled={
                          isAnalyzing || 
                          (analyzeInputType === 'link' && !analyzeLink.trim()) || 
                          (analyzeInputType === 'upload' && !analyzeSong)
                        }
                        className="hidden" // Hiding the old secondary button since it's merged above
                      >
                      </button>
                  )}
                </div>
              )}

            </div>
            
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex gap-3 text-red-400 text-sm"
              >
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p>{error}</p>
              </motion.div>
            )}

                {success && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex gap-3 text-emerald-400 text-[11px] font-bold"
                  >
                    <div className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    </div>
                    <p>{success}</p>
                  </motion.div>
                )}
          </div>
    </>
  );
}
