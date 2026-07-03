import { useState, useCallback, useEffect } from 'react';
import { Upload, Link as LinkIcon, Music, Loader2, Sparkles, RefreshCw, AlertCircle, GitCompare, X, FileText, Wand2, Edit3, Check, LayoutDashboard, Save, Trash2, Copy, Mic, Settings, ExternalLink, ChevronDown, Search, Plus, Settings2, Library, Activity, Monitor, Radio } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeAudioFile, analyzeSongLink, compareSongs, generateLyrics, rewriteLyricSegment, suggestSongTitle, ghostwriteNextLine, generateMoodVisual, abstractProfileFields, detectLyricsAndAnalyzeDNA, SongInput, LyricSegment, ExtractedProfile, AnalysisResult, AIConfig } from './services/geminiService';
import Studio from './components/Studio';
import StyleJoystick from './components/StyleJoystick';
import { STYLE_LANES, CRAFT_LAYERS, HEAT_MODIFIERS, DEFAULT_PROFILES, LyricistProfile } from './constants/lyricsConfig';
import InputSelector from './components/InputSelector';
import AISettingsModal from './components/AISettingsModal';
import CompareView from './components/CompareView';
import AnalyzeResultView from './components/AnalyzeResultView';
import WaveformVisualizer from './components/WaveformVisualizer';

export default function App() {
  const [activeTab, setActiveTab] = useState<'analyze' | 'compare' | 'studio'>('analyze');
  
  // AI Configuration state
  const [aiProvider, setAiProvider] = useState<'gemini' | 'openrouter'>('gemini');
  const [openRouterKey, setOpenRouterKey] = useState('');
  const [openRouterModel, setOpenRouterModel] = useState('auto'); // Legacy fallback
  const [openRouterAnalysisModel, setOpenRouterAnalysisModel] = useState('auto');
  const [openRouterCreativeModel, setOpenRouterCreativeModel] = useState('auto');
  const [availableModels, setAvailableModels] = useState<any[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFetchingModels, setIsFetchingModels] = useState(false);
  
  // Analyze & Lyrics state
  const [analyzeSong, setAnalyzeSong] = useState<SongInput | null>(null);
  const [analyzeInputType, setAnalyzeInputType] = useState<'upload' | 'link'>('link');
  const [analyzeLink, setAnalyzeLink] = useState('');
  const [lyricsTheme, setLyricsTheme] = useState('');
  const [extractedProfile, setExtractedProfile] = useState<ExtractedProfile | null>(null);
  
  // Lyrical DNA Decryption state
  const [detectedLyrics, setDetectedLyrics] = useState<string | null>(null);
  const [lyricalDNADecryption, setLyricalDNADecryption] = useState<string | null>(null);
  const [isDetectingLyrics, setIsDetectingLyrics] = useState(false);
  
  // Layered Personality state
  const [selectedLaneId, setSelectedLaneId] = useState('confessional-indie');
  const [selectedCraftId, setSelectedCraftId] = useState('visceral-poet');
  const [selectedHeatId, setSelectedHeatId] = useState('standard');
  const [isUsingLayers, setIsUsingLayers] = useState(true);
  const [joystickBlendDescription, setJoystickBlendDescription] = useState<string | null>(null);
  const [isUsingJoystick, setIsUsingJoystick] = useState(false);

  const [lyricistPersonality, setLyricistPersonality] = useState('');
  const [profiles, setProfiles] = useState<LyricistProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [currentAction, setCurrentAction] = useState<'analyze' | 'lyrics' | 'compare' | null>(null);
  const [visualAnchor, setVisualAnchor] = useState('');
  const [customStructure, setCustomStructure] = useState('');
  const [injectVocalTags, setInjectVocalTags] = useState(false);
  const [rhymeComplexity, setRhymeComplexity] = useState('default');
  const [emotionalArc, setEmotionalArc] = useState('static');
  const [instrumentalPacing, setInstrumentalPacing] = useState('default');
  const [lockSyllables, setLockSyllables] = useState(false);
  const [generatedLyrics, setGeneratedLyrics] = useState<LyricSegment[] | null>(null);
  const [lyricsExcerpt, setLyricsExcerpt] = useState<string | null>(null);
  const [lyricsPrompt, setLyricsPrompt] = useState<string | null>(null);
  const [songTitle, setSongTitle] = useState<string | null>(null);
  const [editingSegmentIndex, setEditingSegmentIndex] = useState<number | null>(null);
  const [segmentEditValue, setSegmentEditValue] = useState('');
  const [rewritingSegmentIndex, setRewritingSegmentIndex] = useState<number | null>(null);
  const [rewriteInstruction, setRewriteInstruction] = useState('');
  const [rewriteOptions, setRewriteOptions] = useState<string[] | null>(null);
  const [isGeneratingRewrite, setIsGeneratingRewrite] = useState(false);
  const [isGeneratingTitle, setIsGeneratingTitle] = useState(false);
  const [isGhostwriting, setIsGhostwriting] = useState(false);
  const [isBoothMode, setIsBoothMode] = useState(false);
  const [moodVisualUrl, setMoodVisualUrl] = useState<string | null>(null);
  const [isGeneratingMoodVisual, setIsGeneratingMoodVisual] = useState(false);
  const [isAbstracting, setIsAbstracting] = useState(false);

  // Compare state
  const [compareSong1, setCompareSong1] = useState<SongInput | null>(null);
  const [compareSong2, setCompareSong2] = useState<SongInput | null>(null);
  const [compareInputType1, setCompareInputType1] = useState<'upload' | 'link'>('link');
  const [compareInputType2, setCompareInputType2] = useState<'upload' | 'link'>('link');
  const [compareLink1, setCompareLink1] = useState('');
  const [compareLink2, setCompareLink2] = useState('');
  const [studioPrefill, setStudioPrefill] = useState<{ title: string; description: string; styleTags: string; lyrics: string } | null>(null);

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    blueprint: true,
    lyricist: true,
    creativeDna: true,
    vocalAesthetic: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('lyricist-profiles');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
          setProfiles(parsed);
        } else {
          setProfiles(DEFAULT_PROFILES);
        }
      } catch (e) {
        console.error('Failed to parse profiles', e);
        setProfiles(DEFAULT_PROFILES);
      }
    } else {
      setProfiles(DEFAULT_PROFILES);
    }

    const savedSettings = localStorage.getItem('ai-settings');
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        setAiProvider(settings.provider || 'gemini');
        setOpenRouterKey(settings.openRouterKey || '');
        setOpenRouterAnalysisModel(settings.openRouterAnalysisModel || settings.openRouterModel || 'auto');
        setOpenRouterCreativeModel(settings.openRouterCreativeModel || settings.openRouterModel || 'auto');
        setOpenRouterModel(settings.openRouterModel || 'auto'); // Keep just in case
      } catch (e) {
        console.error('Failed to parse settings', e);
      }
    }

    const savedSteering = localStorage.getItem('steering-settings');
    if (savedSteering) {
      try {
        const steering = JSON.parse(savedSteering);
        if (steering.extractedProfile) setExtractedProfile(steering.extractedProfile);
        if (steering.visualAnchor) setVisualAnchor(steering.visualAnchor);
        if (steering.customStructure) setCustomStructure(steering.customStructure);
        if (steering.injectVocalTags !== undefined) setInjectVocalTags(steering.injectVocalTags);
        if (steering.rhymeComplexity) setRhymeComplexity(steering.rhymeComplexity);
        if (steering.emotionalArc) setEmotionalArc(steering.emotionalArc);
        if (steering.instrumentalPacing) setInstrumentalPacing(steering.instrumentalPacing);
      } catch (e) {
        console.error('Failed to parse steering settings', e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('lyricist-profiles', JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    localStorage.setItem('ai-settings', JSON.stringify({
      provider: aiProvider,
      openRouterKey,
      openRouterModel,
      openRouterAnalysisModel,
      openRouterCreativeModel
    }));
  }, [aiProvider, openRouterKey, openRouterModel, openRouterAnalysisModel, openRouterCreativeModel]);

  const fetchOpenRouterModels = async () => {
    setIsFetchingModels(true);
    try {
      const res = await fetch('/api/openrouter/models');
      const data = await res.json();
      if (data.data) {
        // Sort models alphabetically
        const sortedModels = data.data.sort((a: any, b: any) => a.name?.localeCompare(b.name));
        setAvailableModels(sortedModels);
      }
    } catch (e) {
      console.error('Failed to fetch models', e);
    } finally {
      setIsFetchingModels(false);
    }
  };

  useEffect(() => {
    localStorage.setItem('steering-settings', JSON.stringify({
      extractedProfile,
      visualAnchor,
      customStructure,
      injectVocalTags,
      rhymeComplexity,
      emotionalArc,
      instrumentalPacing
    }));
  }, [extractedProfile, visualAnchor, customStructure, injectVocalTags, rhymeComplexity, emotionalArc, instrumentalPacing]);

  const currentAIConfig: AIConfig = {
    provider: aiProvider,
    openRouterKey: openRouterKey || undefined,
    openRouterModel: openRouterModel || undefined,
    openRouterAnalysisModel: openRouterAnalysisModel || undefined,
    openRouterCreativeModel: openRouterCreativeModel || undefined
  };

  const handleProfileSelect = (id: string) => {
    setActiveProfileId(id);
    setIsSavingProfile(false);
    setIsUsingLayers(false);
    if (id) {
      const p = profiles.find(x => x.id === id);
      if (p) setLyricistPersonality(p.rules);
    } else {
      setLyricistPersonality(''); 
    }
  };

  const syncLayeredPersonality = (laneId: string, craftId: string, heatId: string) => {
    const lane = STYLE_LANES.find(l => l.id === laneId);
    const craft = CRAFT_LAYERS.find(c => c.id === craftId);
    const heat = HEAT_MODIFIERS.find(h => h.id === heatId);
    
    if (lane && craft && heat) {
      const combined = `${lane.rules}\n\n${craft.rules}\n\n${heat.rules}`;
      setLyricistPersonality(combined);
      setIsUsingLayers(true);
      setActiveProfileId('');
    }
  };

  // Effect to sync layers to personality when they change, but ONLY if we are in layers mode and not using joystick
  useEffect(() => {
    if (isUsingLayers && !isUsingJoystick) {
      syncLayeredPersonality(selectedLaneId, selectedCraftId, selectedHeatId);
    }
  }, [selectedLaneId, selectedCraftId, selectedHeatId, isUsingLayers, isUsingJoystick]);

  const handlePersonalityChange = (val: string) => {
    setLyricistPersonality(val);
    if (activeProfileId) {
       setProfiles(prev => prev.map(p => p.id === activeProfileId ? { ...p, rules: val } : p));
    }
  };

  const handleSaveNewProfile = () => {
    if (!newProfileName.trim()) return;
    const newProfile: LyricistProfile = {
      id: Date.now().toString(),
      name: newProfileName.trim(),
      rules: lyricistPersonality
    };
    setProfiles(prev => [...prev, newProfile]);
    setActiveProfileId(newProfile.id);
    setNewProfileName('');
    setIsSavingProfile(false);
  };

  const handleDeleteProfile = () => {
    if (activeProfileId) {
      setProfiles(prev => prev.filter(p => p.id !== activeProfileId));
      setActiveProfileId('');
      setLyricistPersonality('');
    }
  };

  const onDropAnalyze = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setAnalyzeSong({ type: 'file', file: acceptedFiles[0] });
      setError(null);
    }
  }, []);

  const onDropCompare1 = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setCompareSong1({ type: 'file', file: acceptedFiles[0] });
      setError(null);
    }
  }, []);

  const onDropCompare2 = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setCompareSong2({ type: 'file', file: acceptedFiles[0] });
      setError(null);
    }
  }, []);

  const dropzoneConfig = {
    accept: {
      'audio/*': ['.mp3', '.wav', '.ogg', '.m4a', '.flac'],
      'video/mp4': ['.mp4']
    },
    maxFiles: 1,
    maxSize: 15 * 1024 * 1024, // 15MB limit for inlineData
  };

  const { getRootProps: getRootPropsAnalyze, getInputProps: getInputPropsAnalyze, isDragActive: isDragActiveAnalyze } = useDropzone({
    onDrop: onDropAnalyze,
    ...dropzoneConfig
  });

  const { getRootProps: getRootPropsCompare1, getInputProps: getInputPropsCompare1, isDragActive: isDragActiveCompare1 } = useDropzone({
    onDrop: onDropCompare1,
    ...dropzoneConfig
  });

  const { getRootProps: getRootPropsCompare2, getInputProps: getInputPropsCompare2, isDragActive: isDragActiveCompare2 } = useDropzone({
    onDrop: onDropCompare2,
    ...dropzoneConfig
  });

  // Helper for syllable counting
  const countSyllables = (word: string) => {
    word = word.toLowerCase().replace(/[^a-z]/g, '');
    if (!word) return 0;
    if (word.length <= 3) return 1;
    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    word = word.replace(/^y/, '');
    const match = word.match(/[aeiouy]{1,2}/g);
    return match ? match.length : 1;
  };

  const countLineSyllables = (line: string) => {
    return line.split(/\s+/).reduce((acc, word) => acc + countSyllables(word), 0);
  };

  const handleGhostwriteContent = async (index: number) => {
    setIsGhostwriting(true);
    try {
      const newLines = await ghostwriteNextLine(
        segmentEditValue, 
        lyricsTheme.trim() || extractedProfile?.emotionalTone || 'A song', 
        lyricistPersonality, 
        rhymeComplexity,
        currentAIConfig
      );
      const appendPrefix = segmentEditValue.endsWith('\n') ? '' : '\n';
      setSegmentEditValue(segmentEditValue + appendPrefix + newLines);
    } catch(e: any) {
      if (e.message?.includes('429')) {
        setError('The Songwriter is currently overloaded. Please wait 60 seconds and try again. (Quota Exceeded)');
      } else {
        setError(e.message || "Failed to ghostwrite next line.");
      }
    } finally {
      setIsGhostwriting(false);
    }
  };

  const handleAnalyzeAction = async (action: 'analyze' | 'lyrics' | 'compare') => {
    setError(null);
    
      if (action === 'analyze' || action === 'compare') {
      setResult(null);
      setGeneratedLyrics(null);
      setLyricsPrompt(null);
      setSongTitle(null);
      setDetectedLyrics(null);
      setLyricalDNADecryption(null);
    } else if (action === 'lyrics') {
      setGeneratedLyrics(null);
      setLyricsPrompt(null);
      setSongTitle(null);
      // Keep result intact so they can be viewed simultaneously
    }

    setError(null);
    setSuccess(null);
    setIsAnalyzing(true);
    setCurrentAction(action);

    try {
      if (action === 'analyze') {
        let s: SongInput | null = analyzeSong;
        if (analyzeInputType === 'link' && analyzeLink.trim()) {
          s = { type: 'link', link: analyzeLink.trim() };
        }
        
        if (s) {
          let analysisData: AnalysisResult;
          if (s.type === 'file') {
            analysisData = await analyzeAudioFile(s.file, currentAIConfig);
          } else {
            analysisData = await analyzeSongLink(s.link, currentAIConfig);
          }
          setResult(analysisData.markdown);
          setExtractedProfile(analysisData.profile);

          let extractedTheme = lyricsTheme;
          // Auto-populate lyrics theme from extracted profile if empty
          if (!extractedTheme && analysisData.profile && (analysisData.profile.emotionalTone || analysisData.profile.vocalPersona || analysisData.profile.lyricalTheme)) {
             extractedTheme = analysisData.profile.lyricalTheme || `Vocal Persona: ${analysisData.profile.vocalPersona} | Tone: ${analysisData.profile.emotionalTone}`;
             setLyricsTheme(extractedTheme);
          }
        } else {
          setError('Please provide a song to analyze.');
        }
      } else if (action === 'compare') {
        let s1: SongInput | null = compareSong1;
        let s2: SongInput | null = compareSong2;

        if (compareInputType1 === 'link' && compareLink1.trim()) {
          s1 = { type: 'link', link: compareLink1.trim() };
        }
        if (compareInputType2 === 'link' && compareLink2.trim()) {
          s2 = { type: 'link', link: compareLink2.trim() };
        }

        if (s1 && s2) {
          const analysis = await compareSongs(s1, s2, currentAIConfig);
          setResult(analysis);
        } else {
           setError('Please provide both songs to compare.');
        }
      } else if (action === 'lyrics') {
        let s: SongInput | null = analyzeSong;
        if (analyzeInputType === 'link' && analyzeLink.trim()) {
          s = { type: 'link', link: analyzeLink.trim() };
        }

        if (!s) {
          setError('Please provide a reference song first (Link or Upload).');
          setIsAnalyzing(false);
          setCurrentAction(null);
          return;
        }

        // If no theme provided, we use a default or the extracted profile if available
        const theme = lyricsTheme.trim() || (extractedProfile ? `A new song matching the style of ${extractedProfile.vocalPersona}` : "A new song in this style");

        const lyrics = await generateLyrics(
          s, 
          theme, 
          lyricistPersonality, 
          extractedProfile || undefined, 
          visualAnchor.trim() || undefined, 
          customStructure.trim() || undefined, 
          injectVocalTags, 
          rhymeComplexity, 
          emotionalArc, 
          instrumentalPacing,
          currentAIConfig
        );
        setGeneratedLyrics(lyrics.segments);
        setLyricsExcerpt(lyrics.excerpt || null);
        setLyricsPrompt(lyrics.prompt);
        
        // Automatically suggest title after lyrics generation
        setIsGeneratingTitle(true);
        try {
          const title = await suggestSongTitle(s, lyrics.segments, currentAIConfig);
          setSongTitle(title);
        } catch (e) {
          console.error("Failed to generate title", e);
        } finally {
          setIsGeneratingTitle(false);
        }
      }
    } catch (err: any) {
      console.error(err);
      const msg = err.message || '';
      if (msg.includes('429')) {
        setError('The Songwriter is currently overloaded. Please wait 60 seconds and try again. (Quota Exceeded)');
      } else if (msg.includes('503') || msg.includes('high demand') || msg.includes('service unavailable')) {
        setError('Gemini is currently experiencing high demand. Retrying via the engine, but you may need to wait 30 seconds and try again.');
      } else if (msg.includes('500') || msg.includes('internal error')) {
        setError('Gemini encountered an internal error. We are attempting to recover but you may need to re-submit your request.');
      } else {
        setError(msg || 'An error occurred.');
      }
    } finally {
      setIsAnalyzing(false);
      setCurrentAction(null);
    }
  };

  const handleGenerateVisual = async () => {
    if (!extractedProfile?.visualPrompt) return;
    setIsGeneratingMoodVisual(true);
    setError(null);
    try {
      const url = await generateMoodVisual(extractedProfile.visualPrompt, lyricistPersonality, lyricsTheme);
      setMoodVisualUrl(url);
    } catch (e: any) {
      setError(e.message || "Failed to generate mood visual.");
    } finally {
      setIsGeneratingMoodVisual(false);
    }
  };

  const handleReset = () => {
    setAnalyzeSong(null);
    setAnalyzeLink('');
    setCompareSong1(null);
    setCompareSong2(null);
    setCompareLink1('');
    setCompareLink2('');
    setLyricsTheme('');
    setVisualAnchor('');
    setCustomStructure('');
    setInjectVocalTags(false);
    setRhymeComplexity('default');
    setEmotionalArc('static');
    setInstrumentalPacing('default');
    setResult(null);
    setGeneratedLyrics(null);
    setLyricsExcerpt(null);
    setLyricsPrompt(null);
    setSongTitle(null);
    setError(null);
    setSuccess(null);
    setCopiedId(null);
    setRewriteOptions(null);
    setMoodVisualUrl(null);
    setExtractedProfile(null);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveSegmentEdit = (index: number) => {
    if (generatedLyrics) {
      const newLyrics = [...generatedLyrics];
      newLyrics[index].text = segmentEditValue;
      setGeneratedLyrics(newLyrics);
    }
    setEditingSegmentIndex(null);
  };

  const handleRegenerateSegment = async (index: number) => {
    if (!generatedLyrics) return;
    
    let s: SongInput | null = analyzeSong;
    if (analyzeInputType === 'link' && analyzeLink.trim()) {
      s = { type: 'link', link: analyzeLink.trim() };
    }
    if (!s) return;

    setRewritingSegmentIndex(index);
    setIsGeneratingRewrite(true);
    setRewriteOptions(null);
    setRewriteInstruction('Regenerate this section to be fresh, original, and lyrically compelling while strictly maintaining the flow and narrative context of the entire song.');

    try {
      const options = await rewriteLyricSegment(
        s, 
        generatedLyrics, 
        index, 
        'Regenerate this section to be fresh, original, and lyrically compelling while strictly maintaining the flow and narrative context of the entire song.', 
        lyricistPersonality, 
        lockSyllables, 
        rhymeComplexity,
        currentAIConfig
      );
      setRewriteOptions(options);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('429')) {
        setError('The Songwriter is currently overloaded. Please wait 60 seconds and try again. (Quota Exceeded)');
      } else {
        setError("Failed to regenerate section.");
      }
    } finally {
      setIsGeneratingRewrite(false);
    }
  };

  const handleRewriteSegment = async (index: number) => {
    if (!generatedLyrics || !rewriteInstruction.trim()) return;
    
    let s: SongInput | null = analyzeSong;
    if (analyzeInputType === 'link' && analyzeLink.trim()) {
      s = { type: 'link', link: analyzeLink.trim() };
    }
    if (!s) return;

    setIsGeneratingRewrite(true);
    setRewriteOptions(null);

    try {
      const options = await rewriteLyricSegment(
        s, 
        generatedLyrics, 
        index, 
        rewriteInstruction.trim(), 
        lyricistPersonality, 
        lockSyllables, 
        rhymeComplexity,
        currentAIConfig
      );
      setRewriteOptions(options);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('429')) {
        setError('The Songwriter is currently overloaded. Please wait 60 seconds and try again. (Quota Exceeded)');
      } else {
        setError("Failed to generate rewrite options.");
      }
    } finally {
      setIsGeneratingRewrite(false);
    }
  };

  const commitRewriteOption = (index: number, chosenText: string) => {
    if (!generatedLyrics) return;
    const updatedLyrics = [...generatedLyrics];
    updatedLyrics[index].text = chosenText;
    setGeneratedLyrics(updatedLyrics);
    setRewritingSegmentIndex(null);
    setRewriteInstruction('');
    setRewriteOptions(null);
  };

  const handleRegenerateTitle = async () => {
    if (!generatedLyrics) return;
    let s: SongInput | null = analyzeSong;
    if (analyzeInputType === 'link' && analyzeLink.trim()) {
      s = { type: 'link', link: analyzeLink.trim() };
    }
    if (!s) return;

    setIsGeneratingTitle(true);
    try {
      const title = await suggestSongTitle(s, generatedLyrics, currentAIConfig);
      setSongTitle(title);
    } catch (e) {
      console.error("Failed to generate title", e);
    } finally {
      setIsGeneratingTitle(false);
    }
  };

  const updateProfileField = (key: keyof ExtractedProfile, value: string) => {
    setExtractedProfile(prev => prev ? { ...prev, [key]: value } : null);
  };

  const handleAbstractDNA = async () => {
    if (!extractedProfile) return;
    setIsAbstracting(true);
    setError(null);
    try {
      const abstracted = await abstractProfileFields(extractedProfile, currentAIConfig);
      setExtractedProfile(abstracted);
      setSuccess("Creative DNA has been successfully abstracted into deep patterns.");
    } catch (e: any) {
      setError(e.message || "Failed to abstract Creative DNA.");
    } finally {
      setIsAbstracting(false);
    }
  };

  const handleDetectLyricalDNA = async () => {
    let s: SongInput | null = analyzeSong;
    if (analyzeInputType === 'link' && analyzeLink.trim()) {
      s = { type: 'link', link: analyzeLink.trim() };
    }

    if (!s) {
      setError("Please provide a song to analyze (Link or Upload) first.");
      return;
    }

    setIsDetectingLyrics(true);
    setError(null);
    setSuccess(null);

    try {
      const data = await detectLyricsAndAnalyzeDNA(s, currentAIConfig);
      setDetectedLyrics(data.lyrics);
      setLyricalDNADecryption(data.lyricalDNA);
      setSuccess("Lyrical DNA successfully decrypted and original lyrics retrieved!");
    } catch (e: any) {
      setError(e.message || "Failed to detect lyrics and analyze creative lyrical DNA.");
    } finally {
      setIsDetectingLyrics(false);
    }
  };

  const handleDeployToStudio = useCallback(() => {
    if (!extractedProfile) {
      setError("Please extract musical DNA first before deploying.");
      return;
    }

    // 1. Create a Custom Reference Lyricist Profile and select it
    const profileId = `deploy-${Date.now()}`;
    const newProfile: LyricistProfile = {
      id: profileId,
      name: `Ref: ${songTitle || 'External'}`,
      rules: `Sensory Palette: ${extractedProfile.sensoryPalette || ''}\nPhysical Motif: ${extractedProfile.physicalMotif || ''}\nEnvironment: ${extractedProfile.environment || ''}\nVocal Persona: ${extractedProfile.vocalPersona || ''}\nLyrical Density: ${extractedProfile.lyricalDensity || ''}\nTheme: ${extractedProfile.lyricalTheme || ''}`
    };

    setProfiles(prev => {
      const filtered = prev.filter(p => p.name !== newProfile.name);
      return [newProfile, ...filtered];
    });
    setActiveProfileId(profileId);
    setLyricistPersonality(newProfile.rules);

    // 2. Prefill Studio details (Title, Prompt/Description, Tags, and Lyrics if any)
    const textLyrics = generatedLyrics 
      ? generatedLyrics.map(s => `[${s.label}]\n${s.text}`).join('\n\n')
      : detectedLyrics || '';

    setStudioPrefill({
      title: songTitle || '',
      description: extractedProfile.musicalPrompt || '',
      styleTags: extractedProfile.stylePrompt || '',
      lyrics: textLyrics
    });

    setSuccess(`Successfully deployed style patterns and track blueprints of "${songTitle || 'External'}" to Studio!`);
    setActiveTab('studio');
  }, [extractedProfile, songTitle, generatedLyrics, detectedLyrics]);

  const renderInputSelector = (
    label: string,
    song: SongInput | null,
    inputType: 'upload' | 'link',
    setInputType: (type: 'upload' | 'link') => void,
    linkValue: string,
    setLinkValue: (val: string) => void,
    getRootProps: any,
    getInputProps: any,
    isDragActive: boolean,
    onRemoveFile: () => void
  ) => {
    return (
      <InputSelector
        label={label}
        song={song}
        inputType={inputType}
        setInputType={setInputType}
        linkValue={linkValue}
        setLinkValue={setLinkValue}
        getRootProps={getRootProps}
        getInputProps={getInputProps}
        isDragActive={isDragActive}
        onRemoveFile={onRemoveFile}
      />
    );
  };

  return (
    <>
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-purple-500/10 rounded-full blur-[120px] transition-all duration-1000" />
        <div className="absolute inset-0 bg-noise opacity-[0.03] mix-blend-overlay" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b border-white/[0.03]">
        <div className="max-w-[1440px] mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => handleReset()}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform rotate-2">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                SonoPrompt <span className="text-indigo-400 font-black text-[10px] bg-indigo-500/10 px-2 py-0.5 rounded-full tracking-widest uppercase">Elite</span>
              </h1>
              <p className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.2em] -mt-1">Creative AI Engine</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={() => {
                setIsSettingsOpen(true);
                if (availableModels.length === 0) fetchOpenRouterModels();
              }}
              className="p-2 text-zinc-400 hover:text-white transition-colors flex items-center gap-2 group"
              title="AI Settings"
            >
              <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center group-hover:bg-zinc-800 transition-colors">
                <Settings className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest hidden sm:inline">Settings</span>
            </button>
            <div className="h-8 w-[1px] bg-zinc-800 hidden sm:block"></div>
            <a href="https://sonoteller.ai" target="_blank" rel="noreferrer" className="text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-zinc-300 transition-colors hidden sm:block">
              V.0.4.2
            </a>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isSettingsOpen && (
          <AISettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            aiProvider={aiProvider}
            setAiProvider={setAiProvider}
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
          <Studio aiConfig={currentAIConfig} prefill={studioPrefill} onClearPrefill={() => setStudioPrefill(null)} />
        </div>

        <div className={activeTab !== 'studio' ? "grid grid-cols-1 lg:grid-cols-12 gap-12" : "hidden"}>
          {/* Input Section */}
          <div className="lg:col-span-4 space-y-8">
            <div className="bg-zinc-900/40 border border-white/[0.03] rounded-[32px] p-8 min-h-[300px] flex flex-col shadow-2xl glass-card">
              <div className={activeTab === 'analyze' ? 'flex-1 flex flex-col justify-center gap-8' : 'hidden'}>
                {renderInputSelector(
                  "Song (Upload or Link)", analyzeSong, analyzeInputType, setAnalyzeInputType, analyzeLink, setAnalyzeLink,
                  getRootPropsAnalyze, getInputPropsAnalyze, isDragActiveAnalyze, () => setAnalyzeSong(null)
                )}

                {((analyzeInputType === 'link' && analyzeLink.trim()) || (analyzeInputType === 'upload' && analyzeSong)) && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <WaveformVisualizer
                      audioUrl={analyzeInputType === 'link' ? analyzeLink : null}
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
                      className="flex-1 py-1.5 px-2 rounded-xl bg-zinc-900 hover:bg-zinc-850 hover:text-indigo-400 text-[10px] font-black uppercase tracking-widest text-zinc-400 transition-colors border border-zinc-800/50"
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
                      className="flex-1 py-1.5 px-2 rounded-xl bg-zinc-900 hover:bg-zinc-850 hover:text-indigo-400 text-[10px] font-black uppercase tracking-widest text-zinc-400 transition-colors border border-zinc-800/50"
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
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Rhyme Scheme</label>
                                <select 
                                  value={rhymeComplexity} 
                                  onChange={(e) => setRhymeComplexity(e.target.value)}
                                  className="w-full bg-zinc-950 text-indigo-400 border border-zinc-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 font-bold"
                                >
                                  <option value="default">NATURAL (AABB/ABAB)</option>
                                  <option value="slant">MODERN / SLANT RHYME</option>
                                  <option value="multi">COMPLEX / MULTI-SYLLABIC</option>
                                  <option value="narrative">FREE VERSE / NARRATIVE</option>
                                </select>
                              </div>
                              <div className="space-y-1">
                                <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Emotional Arc</label>
                                <select 
                                  value={emotionalArc} 
                                  onChange={(e) => setEmotionalArc(e.target.value)}
                                  className="w-full bg-zinc-950 text-indigo-400 border border-zinc-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 font-bold"
                                >
                                  <option value="static">STATIC (STABLE)</option>
                                  <option value="upward">UPWARD ARC (CLIMAX)</option>
                                  <option value="downward">DOWNWARD SPIRAL</option>
                                  <option value="waves">WAVES (OSCILLATING)</option>
                                  <option value="climax">CENTERED CLIMAX</option>
                                </select>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Instrumental Pacing</label>
                                <select 
                                  value={instrumentalPacing} 
                                  onChange={(e) => setInstrumentalPacing(e.target.value)}
                                  className="w-full bg-zinc-950 text-indigo-400 border border-zinc-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 font-bold"
                                >
                                  <option value="default">STANDARD</option>
                                  <option value="balanced">BALANCED BREAKS</option>
                                  <option value="cinematic">CINEMATIC / SPACIOUS</option>
                                </select>
                              </div>
                              <div className="space-y-1">
                                <label className="block text-[8px] font-black text-zinc-600 uppercase tracking-widest pl-1">Audio Tags</label>
                                <button
                                  type="button"
                                  onClick={() => setInjectVocalTags(!injectVocalTags)}
                                  className={`w-full py-2 px-3 rounded-xl text-[10px] font-black transition-all border ${
                                    injectVocalTags 
                                      ? 'bg-indigo-500 text-white border-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.3)]' 
                                      : 'bg-zinc-950 border-zinc-800 text-zinc-600 hover:border-zinc-700'
                                  }`}
                                >
                                  {injectVocalTags ? 'TAG_ENGINE_ON' : 'TAG_ENGINE_OFF'}
                                </button>
                              </div>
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
                                    sonicDNA: { energy: 50, rhythmicComplexity: 50, emotionalDarkness: 50, vocalClarity: 50, productionPolish: 50 },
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
                    handleGhostwriteLine={async () => {}}
                    isAbstracting={isAbstracting}
                    handleAbstractDNA={handleAbstractDNA}
                    updateProfileField={updateProfileField}
                    injectVocalTags={injectVocalTags}
                    setInjectVocalTags={setInjectVocalTags}
                    rhymeComplexity={rhymeComplexity}
                    setRhymeComplexity={setRhymeComplexity}
                    emotionalArc={emotionalArc}
                    setEmotionalArc={setEmotionalArc}
                    instrumentalPacing={instrumentalPacing}
                    setInstrumentalPacing={setInstrumentalPacing}
                    onDeployToStudio={handleDeployToStudio}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
    
    <AnimatePresence>
      {isBoothMode && generatedLyrics && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black overflow-y-auto flex flex-col items-center py-32 px-12 sm:px-32"
        >
          <div className="fixed inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
          <button 
            onClick={() => setIsBoothMode(false)}
            className="fixed top-12 right-12 p-6 bg-zinc-950 border border-white/[0.05] text-zinc-500 hover:text-white rounded-[24px] transition-all z-[60] shadow-3xl active:scale-95"
          >
            <X className="w-8 h-8" />
          </button>
          
          <div className="max-w-5xl w-full mx-auto space-y-48 relative z-50">
             <div className="text-center space-y-4 mb-32 group">
                <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.6em]">Recording Session</p>
                <h1 className="text-6xl sm:text-8xl font-black text-white tracking-tighter uppercase">{songTitle || "UNTITLED MASTER"}</h1>
             </div>

            {generatedLyrics.map((seg, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 100 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                className="text-center pb-24 border-b border-white/[0.02] last:border-0"
              >
                <div className="inline-block px-8 py-2 rounded-full bg-white/[0.03] text-indigo-400 font-black text-xs uppercase tracking-[0.5em] mb-16 border border-white/[0.05]">
                  {seg.label}
                </div>
                <div className="text-zinc-100 text-5xl sm:text-7xl md:text-9xl font-black leading-[1.1] whitespace-pre-wrap tracking-tighter hyphens-auto mb-16">
                  {seg.text}
                </div>
                {(seg.explanation || seg.transition) && (
                  <div className="max-w-2xl mx-auto space-y-6 opacity-40 hover:opacity-100 transition-opacity duration-700">
                    {seg.explanation && (
                      <p className="text-xl text-indigo-400 font-light italic leading-relaxed">
                        "{seg.explanation}"
                      </p>
                    )}
                    {seg.transition && (
                      <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.4em]">
                        → {seg.transition}
                      </p>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
            
            <div className="h-64 flex flex-col items-center justify-center">
               <div className="w-1 h-24 bg-gradient-to-b from-indigo-500 to-transparent" />
               <p className="text-[10px] font-black text-indigo-500/30 uppercase tracking-[0.5em] mt-8">End of session</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}
