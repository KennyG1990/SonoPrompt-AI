import { useState, useCallback, useEffect, useRef } from 'react';
import { Upload, Link as LinkIcon, Music, Loader2, Sparkles, RefreshCw, AlertCircle, GitCompare, X, FileText, Wand2, Edit3, Check, LayoutDashboard, Save, Trash2, Copy, Mic, Settings, ExternalLink, ChevronDown, Search, Plus, Settings2, Library, Activity, Monitor, Radio, FolderOpen, Play, Pause } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeAudioFile, analyzeSongLink, compareSongs, generateLyrics, rewriteLyricSegment, suggestSongTitle, ghostwriteNextLine, generateMoodVisual, abstractProfileFields, detectLyricsAndAnalyzeDNA, SongInput, LyricSegment, ExtractedProfile, AnalysisResult, AIConfig, SonicDNA } from './services/geminiService';
import Studio from './components/Studio';
import StyleJoystick from './components/StyleJoystick';
import StudioKnob from './components/StudioKnob';
import { STYLE_LANES, CRAFT_LAYERS, HEAT_MODIFIERS, DEFAULT_PROFILES, LyricistProfile } from './constants/lyricsConfig';
import InputSelector from './components/InputSelector';
import AISettingsModal from './components/AISettingsModal';
import CompareView from './components/CompareView';
import AnalyzeResultView from './components/AnalyzeResultView';
import WaveformVisualizer from './components/WaveformVisualizer';
import ErrorBoundary from './components/ErrorBoundary';
import VocalSpectrumVisualizer from './components/VocalSpectrumVisualizer';

import { useAppState } from './hooks/useAppState';
import StudioBooth from './components/StudioBooth';
import InputPanel from './components/InputPanel';
import ResultPanel from './components/ResultPanel';
import Header from './components/Header';
import VaultDrawer from './components/VaultDrawer';


export default function App() {
  const {
    activeTab,
    setActiveTab,
    aiProvider,
    setAiProvider,
    geminiKey,
    setGeminiKey,
    openRouterKey,
    setOpenRouterKey,
    openRouterModel,
    setOpenRouterModel,
    openRouterAnalysisModel,
    setOpenRouterAnalysisModel,
    openRouterCreativeModel,
    setOpenRouterCreativeModel,
    availableModels,
    setAvailableModels,
    isSettingsOpen,
    setIsSettingsOpen,
    isFetchingModels,
    setIsFetchingModels,
    analyzeSong,
    setAnalyzeSong,
    analyzeInputType,
    setAnalyzeInputType,
    analyzeLink,
    setAnalyzeLink,
    lyricsTheme,
    setLyricsTheme,
    extractedProfile,
    setExtractedProfile,
    detectedLyrics,
    setDetectedLyrics,
    lyricalDNADecryption,
    setLyricalDNADecryption,
    isDetectingLyrics,
    setIsDetectingLyrics,
    selectedLaneId,
    setSelectedLaneId,
    selectedCraftId,
    setSelectedCraftId,
    selectedHeatId,
    setSelectedHeatId,
    isUsingLayers,
    setIsUsingLayers,
    joystickBlendDescription,
    setJoystickBlendDescription,
    isUsingJoystick,
    setIsUsingJoystick,
    lyricistPersonality,
    setLyricistPersonality,
    profiles,
    setProfiles,
    activeProfileId,
    setActiveProfileId,
    isSavingProfile,
    setIsSavingProfile,
    newProfileName,
    setNewProfileName,
    copiedId,
    setCopiedId,
    currentAction,
    setCurrentAction,
    visualAnchor,
    setVisualAnchor,
    customStructure,
    setCustomStructure,
    injectVocalTags,
    setInjectVocalTags,
    rhymeComplexity,
    setRhymeComplexity,
    emotionalArc,
    setEmotionalArc,
    instrumentalPacing,
    setInstrumentalPacing,
    lockSyllables,
    setLockSyllables,
    generatedLyrics,
    setGeneratedLyrics,
    lyricsExcerpt,
    setLyricsExcerpt,
    lyricsPrompt,
    setLyricsPrompt,
    songTitle,
    setSongTitle,
    editingSegmentIndex,
    setEditingSegmentIndex,
    segmentEditValue,
    setSegmentEditValue,
    rewritingSegmentIndex,
    setRewritingSegmentIndex,
    rewriteInstruction,
    setRewriteInstruction,
    rewriteOptions,
    setRewriteOptions,
    isGeneratingRewrite,
    setIsGeneratingRewrite,
    isGeneratingTitle,
    setIsGeneratingTitle,
    isGhostwriting,
    setIsGhostwriting,
    isBoothMode,
    setIsBoothMode,
    moodVisualUrl,
    setMoodVisualUrl,
    isGeneratingMoodVisual,
    setIsGeneratingMoodVisual,
    isAbstracting,
    setIsAbstracting,
    compareSong1,
    setCompareSong1,
    compareSong2,
    setCompareSong2,
    compareInputType1,
    setCompareInputType1,
    compareInputType2,
    setCompareInputType2,
    compareLink1,
    setCompareLink1,
    compareLink2,
    setCompareLink2,
    studioPrefill,
    setStudioPrefill,
    dawProjects,
    setDawProjects,
    activeProjectId,
    setActiveProjectId,
    saveProjectName,
    setSaveProjectName,
    isProjectDrawerOpen,
    setIsProjectDrawerOpen,
    boothBpm,
    setBoothBpm,
    tapTimes,
    setTapTimes,
    isMetronomeActive,
    setIsMetronomeActive,
    metronomeVolume,
    setMetronomeVolume,
    isAutoScrollActive,
    setIsAutoScrollActive,
    boothScrollSpeed,
    setBoothScrollSpeed,
    boothDroneActive,
    setBoothDroneActive,
    pitchWarmupFrequency,
    setPitchWarmupFrequency,
    mediaRecorder,
    setMediaRecorder,
    isRecordingVocal,
    setIsRecordingVocal,
    vocalStream,
    setVocalStream,
    vocalAudioUrl,
    setVocalAudioUrl,
    isCustomPlayingVocal,
    setIsCustomPlayingVocal,
    customVocalTime,
    setCustomVocalTime,
    customVocalDuration,
    setCustomVocalDuration,
    expandedSections,
    setExpandedSections,
    isAnalyzing,
    setIsAnalyzing,
    result,
    setResult,
    error,
    setError,
    success,
    setSuccess,
    vocalAudioRef,
    vocalChunksRef,
    startVocalRecording,
    stopVocalRecording,
    toggleVocalPlayback,
    handleVocalAudioTimeUpdate,
    handleVocalAudioLoadedMetadata,
    handleVocalAudioEnded,
    handleVocalScrub,
    toggleSection,
    handleTapTempo,
    handleSaveProject,
    handleLoadProject,
    handleDeleteProject,
    fetchOpenRouterModels,
    handleProfileSelect,
    syncLayeredPersonality,
    handlePersonalityChange,
    handleSaveNewProfile,
    handleDeleteProfile,
    onDropAnalyze,
    onDropCompare1,
    onDropCompare2,
    dropzoneConfig,
    countSyllables,
    countLineSyllables,
    handleGhostwriteContent,
    handleAnalyzeAction,
    handleGenerateVisual,
    handleReset,
    handleCopy,
    handleSaveSegmentEdit,
    handleRegenerateSegment,
    handleRewriteSegment,
    commitRewriteOption,
    handleRegenerateTitle,
    updateProfileField,
    updateSonicDNA,
    handleAbstractDNA,
    handleDetectLyricalDNA,
    handleDeployToStudio,
    currentAIConfig,
    getRootPropsAnalyze,
    getInputPropsAnalyze,
    isDragActiveAnalyze,
    getRootPropsCompare1,
    getInputPropsCompare1,
    isDragActiveCompare1,
    getRootPropsCompare2,
    getInputPropsCompare2,
    isDragActiveCompare2
  } = useAppState();

  

  return (
    <>
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-purple-500/10 rounded-full blur-[120px] transition-all duration-1000" />
        <div className="absolute inset-0 bg-noise opacity-[0.03] mix-blend-overlay" />
      </div>

      <Header onReset={handleReset} onOpenVault={() => setIsProjectDrawerOpen(true)} onOpenSettings={() => setIsSettingsOpen(true)} />


      <AnimatePresence>
        {isSettingsOpen && (
          <AISettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            aiProvider={aiProvider}
            setAiProvider={setAiProvider}
            geminiKey={geminiKey}
            setGeminiKey={setGeminiKey}
            openRouterKey={openRouterKey}
            setOpenRouterKey={setOpenRouterKey}
            openRouterAnalysisModel={openRouterAnalysisModel}
            setOpenRouterAnalysisModel={setOpenRouterAnalysisModel}
            openRouterCreativeModel={openRouterCreativeModel}
            setOpenRouterCreativeModel={setOpenRouterCreativeModel}
            availableModels={availableModels}
            fetchOpenRouterModels={fetchOpenRouterModels}
            isFetchingModels={isFetchingModels}
          />
        )}

        
        <VaultDrawer
          isOpen={isProjectDrawerOpen}
          onClose={() => setIsProjectDrawerOpen(false)}
          saveProjectName={saveProjectName}
          setSaveProjectName={setSaveProjectName}
          handleSaveProject={handleSaveProject}
          songTitle={songTitle}
          dawProjects={dawProjects}
          activeProjectId={activeProjectId}
          handleLoadProject={handleLoadProject}
          handleDeleteProject={handleDeleteProject}
        />
  
      </AnimatePresence>

      <main className="max-w-[1440px] mx-auto px-6 py-16">
        <div className="text-center mb-16 relative">
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-indigo-500/20 rounded-full blur-[80px]" />
          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent leading-tight">
            Decode the Sonic DNA <br /> of any master record.
          </h1>
          <p className="text-zinc-500 text-lg md:text-xl max-w-2xl mx-auto font-medium">
            Analyze structures, extract vocal personas, and transform references into refined creative prompts.
          </p>
        </div>

        <div className="mb-8">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-2 flex flex-wrap gap-2 max-w-3xl mx-auto">
            <button
              onClick={() => setActiveTab('analyze')}
              className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'analyze' 
                  ? 'bg-zinc-800 text-white shadow-sm' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Analyze & Lyrics
            </button>
            <button
              onClick={() => setActiveTab('compare')}
              className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'compare' 
                  ? 'bg-zinc-800 text-white shadow-sm' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
            >
              <GitCompare className="w-4 h-4" />
              Compare
            </button>
            <button
              onClick={() => setActiveTab('studio')}
              className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'studio' 
                  ? 'bg-zinc-800 text-white shadow-sm' 
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Studio
            </button>
          </div>
        </div>

        <div className={activeTab === 'studio' ? "block -mx-6 lg:mx-0 h-[calc(100vh-140px)]" : "hidden"}>
          <ErrorBoundary fallbackMessage="The Studio environment failed to initialize. Your AI context may have exceeded limits.">
            <Studio aiConfig={currentAIConfig} prefill={studioPrefill} onClearPrefill={() => setStudioPrefill(null)} />
          </ErrorBoundary>
        </div>

        {extractedProfile && activeTab !== 'studio' && (
          <div className="mb-8 max-w-[1440px] mx-auto animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="bg-zinc-950/60 border border-indigo-500/15 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 backdrop-blur-md shadow-lg shadow-indigo-500/5">
              <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 animate-pulse shrink-0">
                  <Radio className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[9px] font-black uppercase tracking-widest text-indigo-400">Acoustic Style Engine Active</p>
                  <h4 className="text-xs font-black text-white truncate uppercase font-mono tracking-tight mt-0.5">
                    Profile: {songTitle || (analyzeInputType === 'upload' && analyzeSong && analyzeSong.type === 'file' ? analyzeSong.file.name : analyzeLink) || "External Record Reference"}
                  </h4>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono font-bold text-zinc-400 w-full md:w-auto md:justify-end">
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-900 border border-zinc-800/80 rounded-lg">
                  <span className="text-zinc-500 text-[8px] font-black uppercase tracking-widest">Complexity:</span>
                  <span className="text-indigo-400 uppercase">{rhymeComplexity === 'default' ? 'Natural' : rhymeComplexity === 'slant' ? 'Modern' : rhymeComplexity === 'multi' ? 'Complex' : rhymeComplexity}</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-900 border border-zinc-800/80 rounded-lg">
                  <span className="text-zinc-500 text-[8px] font-black uppercase tracking-widest">Arc:</span>
                  <span className="text-indigo-400 uppercase">{emotionalArc}</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-900 border border-zinc-800/80 rounded-lg">
                  <span className="text-zinc-500 text-[8px] font-black uppercase tracking-widest">Pacing:</span>
                  <span className="text-indigo-400 uppercase">{instrumentalPacing}</span>
                </div>
                <button 
                  onClick={() => {
                    handleReset();
                    setSuccess("Acoustic engine flushed. Context cleared.");
                  }}
                  className="px-2.5 py-1 hover:bg-red-500/10 hover:text-red-400 border border-transparent rounded-lg text-[9px] font-black uppercase tracking-widest text-zinc-600 transition-all ml-1 cursor-pointer"
                >
                  Flush Engine
                </button>
              </div>
            </div>
          </div>
        )}

        <div className={activeTab !== 'studio' ? "grid grid-cols-1 lg:grid-cols-12 gap-12" : "hidden"}>
          
          <InputPanel />
          <ResultPanel />
        </div>
      </main>
    </div>
    <StudioBooth />
    </>
  );
}