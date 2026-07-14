import { motion } from 'motion/react';
import { Music, Loader2, Sparkles, Mic, FileText, ChevronRight } from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import AnalyzeResultView from './AnalyzeResultView';
import ErrorBoundary from './ErrorBoundary';
import Studio from './Studio';

export default function ResultPanel() {
  const state = useAppState();
  const {
    activeTab, isAnalyzing, generatedLyrics, result,
    handleDeployToStudio, currentAction, extractedProfile, copiedId,
    lyricsExcerpt, songTitle, moodVisualUrl, isGeneratingMoodVisual,
    isDetectingLyrics, detectedLyrics, lyricalDNADecryption, lyricsPrompt,
    isGeneratingRewrite, rewritingSegmentIndex, editingSegmentIndex,
    rewriteInstruction, rewriteOptions, segmentEditValue, isGeneratingTitle,
    isGhostwriting, isBoothMode, handleCopy, handleReset, handleGenerateVisual,
    handleDetectLyricalDNA, handleRegenerateSegment, setRewritingSegmentIndex,
    setRewriteOptions, setRewriteInstruction, handleRewriteSegment,
    commitRewriteOption, setEditingSegmentIndex, setSegmentEditValue,
    setGeneratedLyrics, setIsBoothMode, handleRegenerateTitle, handleGhostwriteContent,
    isAbstracting, handleAbstractDNA, updateProfileField, updateSonicDNA,
    injectVocalTags, setInjectVocalTags, rhymeComplexity, setRhymeComplexity,
    emotionalArc, setEmotionalArc, instrumentalPacing, setInstrumentalPacing, abstractionMode, setAbstractionMode, abstractionLevel, setAbstractionLevel
  } = state;


  return (
    <>
      {/* Result Section */}
          <div className="lg:col-span-8 space-y-12">
            {!isAnalyzing && !generatedLyrics && !result ? (
               <div className="h-full min-h-[600px] flex flex-col items-center justify-center text-zinc-600 border-2 border-dashed border-zinc-900 rounded-[48px] p-12 text-center group bg-zinc-950/20 glass-card">
                 <div className="w-24 h-24 rounded-[32px] bg-zinc-900 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-700 border border-white/[0.03] shadow-2xl relative">
                    <div className="absolute inset-0 bg-indigo-500/10 rounded-[32px] blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Music className="w-10 h-10 text-zinc-700 relative z-10" />
                 </div>
                 <h2 className="text-3xl font-black text-white mb-4 tracking-tighter uppercase leading-none">Awaiting Signal</h2>
                 <p className="text-zinc-500 max-w-sm mx-auto font-medium text-sm leading-relaxed">
                   Provide a song reference or lyrical theme to hydrate the creative pipeline.
                 </p>
               </div>
            ) : (
              <div className="space-y-16 pb-24">
                {isAnalyzing ? (
                  <div className="h-[500px] flex flex-col items-center justify-center space-y-8 bg-zinc-900/20 border border-white/[0.03] rounded-[48px] glass-card">
                    <div className="relative">
                      <div className="w-24 h-24 border-2 border-zinc-900 rounded-full"></div>
                      <div className="w-24 h-24 border-2 border-indigo-500 rounded-full border-t-transparent animate-spin absolute top-0 left-0 shadow-[0_0_30px_rgba(99,102,241,0.3)]"></div>
                    </div>
                    <div className="text-center space-y-2">
                       <p className="text-sm font-black text-white uppercase tracking-[0.4em] animate-pulse">
                         {currentAction === 'compare' ? 'Syncing DNA' : currentAction === 'lyrics' ? 'Drafting Score' : 'Deconstructing Signal'}
                       </p>
                    </div>
                  </div>
                ) : (
                  <ErrorBoundary fallbackMessage="The analysis renderer encountered an error. Your data might be malformed or incompatible.">
                    <AnalyzeResultView
                      result={result}
                      extractedProfile={extractedProfile}
                      copiedId={copiedId}
                      generatedLyrics={generatedLyrics}
                      lyricsExcerpt={lyricsExcerpt}
                      songTitle={songTitle}
                      moodVisualUrl={moodVisualUrl}
                      isGeneratingMoodVisual={isGeneratingMoodVisual}
                      isDetectingLyrics={isDetectingLyrics}
                      detectedLyrics={detectedLyrics}
                      lyricalDNADecryption={lyricalDNADecryption}
                      lyricsPrompt={lyricsPrompt}
                      isGeneratingRewrite={isGeneratingRewrite}
                      rewritingSegmentIndex={rewritingSegmentIndex}
                      editingSegmentIndex={editingSegmentIndex}
                      rewriteInstruction={rewriteInstruction}
                      rewriteOptions={rewriteOptions}
                      segmentEditValue={segmentEditValue}
                      isGeneratingTitle={isGeneratingTitle}
                      isGhostwriting={isGhostwriting}
                      isBoothMode={isBoothMode}
                      handleCopy={handleCopy}
                      handleReset={handleReset}
                      handleGenerateVisual={handleGenerateVisual}
                      handleDetectLyricalDNA={handleDetectLyricalDNA}
                      handleRegenerateSegment={handleRegenerateSegment}
                      setRewritingSegmentIndex={setRewritingSegmentIndex}
                      setRewriteOptions={setRewriteOptions}
                      setRewriteInstruction={setRewriteInstruction}
                      handleRewriteSegment={handleRewriteSegment}
                      commitRewriteOption={commitRewriteOption}
                      setEditingSegmentIndex={setEditingSegmentIndex}
                      setSegmentEditValue={setSegmentEditValue}
                      setGeneratedLyrics={setGeneratedLyrics}
                      setIsBoothMode={setIsBoothMode}
                      handleSuggestTitle={handleRegenerateTitle}
                      handleGhostwriteLine={handleGhostwriteContent}
                      isAbstracting={isAbstracting}
                      handleAbstractDNA={handleAbstractDNA}
                      updateProfileField={updateProfileField}
                      updateSonicDNA={updateSonicDNA}
                      injectVocalTags={injectVocalTags}
                      setInjectVocalTags={setInjectVocalTags}
                      rhymeComplexity={rhymeComplexity}
                      setRhymeComplexity={setRhymeComplexity}
                      emotionalArc={emotionalArc}
                      setEmotionalArc={setEmotionalArc}
                      instrumentalPacing={instrumentalPacing}
                      setInstrumentalPacing={setInstrumentalPacing}
                      abstractionMode={abstractionMode}
                      setAbstractionMode={setAbstractionMode}
                      abstractionLevel={abstractionLevel}
                      setAbstractionLevel={setAbstractionLevel}
                      onDeployToStudio={handleDeployToStudio}
                    />
                  </ErrorBoundary>
                )}
              </div>
            )}
          </div>
    </>
  );
}
