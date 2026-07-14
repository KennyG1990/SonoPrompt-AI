import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

type AIProvider = 'gemini' | 'openrouter';

export interface AIConfig {
  provider: AIProvider;
  geminiKey?: string;
  openRouterKey?: string;
  openRouterModel?: string;
  openRouterAnalysisModel?: string;
  openRouterCreativeModel?: string;
}

interface AIConfigState {
  aiProvider: AIProvider;
  setAiProvider: (provider: AIProvider) => void;
  geminiKey: string;
  setGeminiKey: (key: string) => void;
  openRouterKey: string;
  setOpenRouterKey: (key: string) => void;
  openRouterModel: string;
  setOpenRouterModel: (model: string) => void;
  openRouterAnalysisModel: string;
  setOpenRouterAnalysisModel: (model: string) => void;
  openRouterCreativeModel: string;
  setOpenRouterCreativeModel: (model: string) => void;
  availableModels: any[];
  isSettingsOpen: boolean;
  setIsSettingsOpen: (isOpen: boolean) => void;
  isFetchingModels: boolean;
  fetchOpenRouterModels: () => Promise<void>;
  currentAIConfig: AIConfig;
}

const AIConfigContext = createContext<AIConfigState | null>(null);

export function useAIConfigInternal() {
  const [aiProvider, setAiProvider] = useState<AIProvider>('gemini');
  const [geminiKey, setGeminiKey] = useState('');
  const [openRouterKey, setOpenRouterKey] = useState('');
  const [openRouterModel, setOpenRouterModel] = useState('auto');
  const [openRouterAnalysisModel, setOpenRouterAnalysisModel] = useState('auto');
  const [openRouterCreativeModel, setOpenRouterCreativeModel] = useState('auto');
  const [availableModels, setAvailableModels] = useState<any[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFetchingModels, setIsFetchingModels] = useState(false);

  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('ai-settings');
      if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        if (settings.aiProvider) setAiProvider(settings.aiProvider);
        if (settings.geminiKey) setGeminiKey(settings.geminiKey);
        if (settings.openRouterKey) setOpenRouterKey(settings.openRouterKey);
        if (settings.openRouterModel) setOpenRouterModel(settings.openRouterModel);
        if (settings.openRouterAnalysisModel) setOpenRouterAnalysisModel(settings.openRouterAnalysisModel);
        if (settings.openRouterCreativeModel) setOpenRouterCreativeModel(settings.openRouterCreativeModel);
      }
    } catch (error) {
      console.error("Failed to load AI settings:", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('ai-settings', JSON.stringify({
      aiProvider,
      geminiKey,
      openRouterKey,
      openRouterModel,
      openRouterAnalysisModel,
      openRouterCreativeModel
    }));
  }, [aiProvider, geminiKey, openRouterKey, openRouterModel, openRouterAnalysisModel, openRouterCreativeModel]);

  const fetchOpenRouterModels = useCallback(async () => {
    setIsFetchingModels(true);
    try {
      const response = await fetch('/api/openrouter/models');
      if (response.ok) {
        const data = await response.json();
        const models = data.data || [];
        models.sort((a: any, b: any) => a.id.localeCompare(b.id));
        setAvailableModels(models);
      } else {
        console.error("Failed to fetch OpenRouter models");
      }
    } catch (error) {
      console.error("Error fetching models:", error);
    } finally {
      setIsFetchingModels(false);
    }
  }, []);

  const currentAIConfig: AIConfig = {
    provider: aiProvider,
    geminiKey: geminiKey || undefined,
    openRouterKey: openRouterKey || undefined,
    openRouterModel: openRouterModel || undefined,
    openRouterAnalysisModel: openRouterAnalysisModel || undefined,
    openRouterCreativeModel: openRouterCreativeModel || undefined
  };

  return {
    aiProvider, setAiProvider,
    geminiKey, setGeminiKey,
    openRouterKey, setOpenRouterKey,
    openRouterModel, setOpenRouterModel,
    openRouterAnalysisModel, setOpenRouterAnalysisModel,
    openRouterCreativeModel, setOpenRouterCreativeModel,
    availableModels,
    isSettingsOpen, setIsSettingsOpen,
    isFetchingModels,
    fetchOpenRouterModels,
    currentAIConfig
  };
}

export function AIConfigProvider({ children }: { children: React.ReactNode }) {
  const state = useAIConfigInternal();
  return <AIConfigContext.Provider value={state}>{children}</AIConfigContext.Provider>;
}

export function useAIConfig() {
  const context = useContext(AIConfigContext);
  if (!context) {
    throw new Error('useAIConfig must be used within an AIConfigProvider');
  }
  return context;
}
