import { useState, useCallback, useEffect, useRef } from 'react';
import { Upload, Link as LinkIcon, Music, Loader2, Sparkles, RefreshCw, AlertCircle, GitCompare, X, FileText, Wand2, Edit3, Check, LayoutDashboard, Save, Trash2, Copy, Mic, Settings, ExternalLink, ChevronDown, Search, Plus, Settings2, Library, Activity, Monitor, Radio, FolderOpen, Play, Pause } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeAudioFile, analyzeSongLink, compareSongs, generateLyrics, rewriteLyricSegment, suggestSongTitle, ghostwriteNextLine, generateMoodVisual, abstractProfileFields, detectLyricsAndAnalyzeDNA, SongInput, LyricSegment, ExtractedProfile, AnalysisResult, AIConfig, SonicDNA } from '../services/geminiService';
import Studio from '../components/Studio';
import StyleJoystick from '../components/StyleJoystick';
import StudioKnob from '../components/StudioKnob';
import { STYLE_LANES, CRAFT_LAYERS, HEAT_MODIFIERS, DEFAULT_PROFILES, LyricistProfile } from '../constants/lyricsConfig';
import InputSelector from '../components/InputSelector';
import AISettingsModal from '../components/AISettingsModal';
import CompareView from '../components/CompareView';
import AnalyzeResultView from '../components/AnalyzeResultView';
import WaveformVisualizer from '../components/WaveformVisualizer';
import ErrorBoundary from '../components/ErrorBoundary';
import VocalSpectrumVisualizer from '../components/VocalSpectrumVisualizer';


export function useAppStateInternal() {
  const [activeTab, setActiveTab] = useState<'analyze' | 'compare' | 'studio'>('analyze');
  
  // AI Configuration state
  const [aiProvider, setAiProvider] = useState<'gemini' | 'openrouter'>('gemini');
  const [geminiKey, setGeminiKey] = useState('');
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

  // Project Vault State
  const [dawProjects, setDawProjects] = useState<any[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [saveProjectName, setSaveProjectName] = useState('');
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);

  // Booth Mode Upgrades
  const [boothBpm, setBoothBpm] = useState(120);
  const [tapTimes, setTapTimes] = useState<number[]>([]);
  const [isMetronomeActive, setIsMetronomeActive] = useState(false);
  const [metronomeVolume, setMetronomeVolume] = useState(0.5);
  const [isAutoScrollActive, setIsAutoScrollActive] = useState(false);
  const [boothScrollSpeed, setBoothScrollSpeed] = useState(1.5); // pixels/frame multiplier
  const [boothDroneActive, setBoothDroneActive] = useState(false);
  const [pitchWarmupFrequency, setPitchWarmupFrequency] = useState(110); // A2 (110Hz) Default

  // Live vocal rehearsal recorder states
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
      // Pause any ongoing vocal rehearsal playback to prevent feedback loops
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
        // Clean up tracks
        stream.getTracks().forEach((track) => track.stop());
        setVocalStream(null);
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecordingVocal(true);
      setVocalAudioUrl(null);
    } catch (err) {
      console.error('Failed to access microphone for recording', err);
      setError('Could not access microphone. Verify device permissions in your browser settings.');
    }
  };

  const stopVocalRecording = () => {
    if (mediaRecorder && isRecordingVocal) {
      mediaRecorder.stop();
      setIsRecordingVocal(false);
      setVocalStream(null);
    }
  };

  const toggleVocalPlayback = () => {
    if (!vocalAudioRef.current) return;
    if (isCustomPlayingVocal) {
      vocalAudioRef.current.pause();
      setIsCustomPlayingVocal(false);
    } else {
      vocalAudioRef.current.play().then(() => {
        setIsCustomPlayingVocal(true);
      }).catch(err => console.error("Failed to play custom vocal", err));
    }
  };

  const handleVocalAudioTimeUpdate = () => {
    if (vocalAudioRef.current) {
      setCustomVocalTime(vocalAudioRef.current.currentTime);
    }
  };

  const handleVocalAudioLoadedMetadata = () => {
    if (vocalAudioRef.current) {
      setCustomVocalDuration(vocalAudioRef.current.duration);
    }
  };

  const handleVocalAudioEnded = () => {
    setIsCustomPlayingVocal(false);
    setCustomVocalTime(0);
    if (vocalAudioRef.current) {
      vocalAudioRef.current.currentTime = 0;
    }
  };

  const handleVocalScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCustomVocalTime(time);
    if (vocalAudioRef.current) {
      vocalAudioRef.current.currentTime = time;
    }
  };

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

    const savedProjects = localStorage.getItem('daw-projects');
    if (savedProjects) {
      try {
        setDawProjects(JSON.parse(savedProjects));
      } catch (e) {
        console.error('Failed to parse daw-projects', e);
      }
    }

    const savedSettings = localStorage.getItem('ai-settings');
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        setAiProvider(settings.provider || 'gemini');
        setGeminiKey(settings.geminiKey || '');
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
    localStorage.setItem('daw-projects', JSON.stringify(dawProjects));
  }, [dawProjects]);

  // Audio Metronome Click Loop
  useEffect(() => {
    if (!isMetronomeActive) return;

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
      
      // Visual feedback blink
      const indicator = document.getElementById('booth-beat-indicator');
      if (indicator) {
        indicator.classList.remove('opacity-20');
        indicator.classList.add('opacity-100', 'scale-125');
        setTimeout(() => {
          indicator.classList.remove('opacity-100', 'scale-125');
          indicator.classList.add('opacity-20');
        }, 120);
      }

      // Synthesizer beep
      try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.frequency.setValueAtTime(1000, audioCtx.currentTime); // 1kHz sharp woodblock click
        gain.gain.setValueAtTime(metronomeVolume * 0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.04);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.05);
      } catch (e) {
        console.error(e);
      }
    };

    playTick();
    timer = setInterval(playTick, intervalMs);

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
      const updated = [...prev, now].filter((t) => now - t < 2000);
      if (updated.length > 1) {
        const intervals: number[] = [];
        for (let i = 1; i < updated.length; i++) {
          intervals.push(updated[i] - updated[i - 1]);
        }
        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        const calculatedBpm = Math.round(60000 / avgInterval);
        if (calculatedBpm >= 40 && calculatedBpm <= 240) {
          setBoothBpm(calculatedBpm);
        }
      }
      return updated;
    });
  }, []);

  // Pitch Warmup Drone Synth loop
  useEffect(() => {
    if (!boothDroneActive) return;

    let audioCtx: AudioContext | null = null;
    let osc: OscillatorNode | null = null;
    let gainNode: GainNode | null = null;

    try {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      osc = audioCtx.createOscillator();
      gainNode = audioCtx.createGain();

      osc.type = 'triangle'; // Smooth triangle wave
      osc.frequency.setValueAtTime(pitchWarmupFrequency, audioCtx.currentTime);

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, audioCtx.currentTime);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      // Smooth volume fade-in to prevent snaps
      gainNode.gain.setValueAtTime(0.001, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.12, audioCtx.currentTime + 1.2);

      osc.start();
    } catch (err) {
      console.error(err);
    }

    return () => {
      if (osc && gainNode && audioCtx) {
        try {
          const oscRef = osc;
          const gainRef = gainNode;
          const ctxRef = audioCtx;
          gainRef.gain.setValueAtTime(gainRef.gain.value, ctxRef.currentTime);
          gainRef.gain.exponentialRampToValueAtTime(0.001, ctxRef.currentTime + 0.4);
          setTimeout(() => {
            try {
              oscRef.stop();
              ctxRef.close();
            } catch (err) {
              console.warn('Error during drone audio cleanup', err);
            }
          }, 500);
        } catch (e) {
          console.warn('Error scheduling drone audio cleanup', e);
        }
      }
    };
  }, [boothDroneActive, pitchWarmupFrequency]);

  // Frame scroll loop for prompter
  useEffect(() => {
    if (!isAutoScrollActive || !isBoothMode) return;

    let lastTime = performance.now();
    let rAFId: number;

    const scrollFunc = (now: number) => {
      const delta = now - lastTime;
      lastTime = now;

      // Scroll speed modifier (0.02 pixels/ms * speed level)
      const amt = boothScrollSpeed * 0.02 * delta;
      
      const scroller = document.getElementById('booth-lyrics-scroller');
      if (scroller) {
        scroller.scrollTop += amt;
      }

      rAFId = requestAnimationFrame(scrollFunc);
    };

    rAFId = requestAnimationFrame(scrollFunc);

    return () => {
      cancelAnimationFrame(rAFId);
    };
  }, [isAutoScrollActive, boothScrollSpeed, isBoothMode]);

  const handleSaveProject = (customName?: string) => {
    const name = customName?.trim() || saveProjectName.trim() || songTitle || 'Untitled Session';
    const id = activeProjectId || Math.random().toString(36).substring(2, 9);

    const newProject = {
      id,
      name,
      songTitle,
      lyricsTheme,
      extractedProfile,
      generatedLyrics,
      lyricsExcerpt,
      lyricsPrompt,
      detectedLyrics,
      lyricalDNADecryption,
      rhymeComplexity,
      emotionalArc,
      instrumentalPacing,
      injectVocalTags,
      visualAnchor,
      customStructure,
      result,
      createdAt: new Date().toISOString()
    };

    setDawProjects(prev => {
      const filtered = prev.filter(p => p.id !== id);
      return [newProject, ...filtered];
    });
    setActiveProjectId(id);
    setSaveProjectName('');
    setSuccess(`Session "${name}" saved securely in the Tape Vault.`);
  };

  const handleLoadProject = (id: string) => {
    const proj = dawProjects.find(p => p.id === id);
    if (!proj) return;

    setActiveProjectId(proj.id);
    setSongTitle(proj.songTitle || null);
    setLyricsTheme(proj.lyricsTheme || '');
    setExtractedProfile(proj.extractedProfile || null);
    setGeneratedLyrics(proj.generatedLyrics || null);
    setLyricsExcerpt(proj.lyricsExcerpt || null);
    setLyricsPrompt(proj.lyricsPrompt || null);
    setDetectedLyrics(proj.detectedLyrics || null);
    setLyricalDNADecryption(proj.lyricalDNADecryption || null);
    setRhymeComplexity(proj.rhymeComplexity || 'default');
    setEmotionalArc(proj.emotionalArc || 'static');
    setInstrumentalPacing(proj.instrumentalPacing || 'default');
    setInjectVocalTags(!!proj.injectVocalTags);
    setVisualAnchor(proj.visualAnchor || '');
    setCustomStructure(proj.customStructure || '');
    setResult(proj.result || null);

    setSuccess(`Recalled session "${proj.name}" from the Tape Vault.`);
    setIsProjectDrawerOpen(false);
  };

  const handleDeleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDawProjects(prev => prev.filter(p => p.id !== id));
    if (activeProjectId === id) {
      setActiveProjectId(null);
    }
    setSuccess('Session purged from the Tape Vault.');
  };

  useEffect(() => {
    localStorage.setItem('lyricist-profiles', JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    localStorage.setItem('ai-settings', JSON.stringify({
      provider: aiProvider,
      geminiKey,
      openRouterKey,
      openRouterModel,
      openRouterAnalysisModel,
      openRouterCreativeModel
    }));
  }, [aiProvider, geminiKey, openRouterKey, openRouterModel, openRouterAnalysisModel, openRouterCreativeModel]);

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
    geminiKey: geminiKey || undefined,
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
        extractedProfile || undefined,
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
      const url = await generateMoodVisual(extractedProfile.visualPrompt, lyricistPersonality, lyricsTheme, currentAIConfig);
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
        extractedProfile || undefined,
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
        extractedProfile || undefined,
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

  const updateSonicDNA = (dna: SonicDNA) => {
    setExtractedProfile(prev => prev ? { ...prev, sonicDNA: dna } : null);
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



  return {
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
  };
}

import { createContext, useContext } from 'react';

type AppState = ReturnType<typeof useAppStateInternal>;

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const state = useAppStateInternal();
  return <AppContext.Provider value={state}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  return context;
}
