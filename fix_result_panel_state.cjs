const fs = require('fs');
let content = fs.readFileSync('src/components/ResultPanel.tsx', 'utf8');

const replaceDestructure = `
    activeTab,
    isAnalyzing, generatedLyrics, result,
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
    emotionalArc, setEmotionalArc, instrumentalPacing, setInstrumentalPacing
  } = state;
`;

content = content.replace(/\s+handleDeployToStudio\s*}\s*=\s*state;/m, replaceDestructure);
fs.writeFileSync('src/components/ResultPanel.tsx', content);
