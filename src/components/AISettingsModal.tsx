import { motion } from 'motion/react';
import { X, Sparkles, ExternalLink, AlertCircle, Loader2, RefreshCw, Search, ChevronDown } from 'lucide-react';

interface AISettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  aiProvider: 'gemini' | 'openrouter';
  setAiProvider: (val: 'gemini' | 'openrouter') => void;
  geminiKey: string;
  setGeminiKey: (val: string) => void;
  openRouterKey: string;
  setOpenRouterKey: (val: string) => void;
  openRouterAnalysisModel: string;
  setOpenRouterAnalysisModel: (val: string) => void;
  openRouterCreativeModel: string;
  setOpenRouterCreativeModel: (val: string) => void;
  availableModels: any[];
  fetchOpenRouterModels: () => void;
  isFetchingModels: boolean;
}

export default function AISettingsModal({
  isOpen,
  onClose,
  aiProvider,
  setAiProvider,
  geminiKey,
  setGeminiKey,
  openRouterKey,
  setOpenRouterKey,
  openRouterAnalysisModel,
  setOpenRouterAnalysisModel,
  openRouterCreativeModel,
  setOpenRouterCreativeModel,
  availableModels,
  fetchOpenRouterModels,
  isFetchingModels
}: AISettingsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6" id="ai-settings-modal">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">AI Configuration</h2>
            <p className="text-xs text-zinc-500 mt-1">Select your preferred AI provider and models.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors" id="close-settings-btn">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh] custom-scrollbar">
          {/* Provider Toggle */}
          <div>
            <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider mb-3">AI Provider</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAiProvider('gemini')}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  aiProvider === 'gemini' 
                    ? 'border-indigo-500 bg-indigo-500/10 text-white' 
                    : 'border-zinc-800 bg-zinc-950 text-zinc-500 hover:border-zinc-700'
                }`}
                id="select-gemini-provider"
              >
                <Sparkles className={`w-6 h-6 ${aiProvider === 'gemini' ? 'text-indigo-400' : 'text-zinc-600'}`} />
                <span className="text-sm font-medium">Gemini API</span>
              </button>
              <button
                onClick={() => setAiProvider('openrouter')}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  aiProvider === 'openrouter' 
                    ? 'border-indigo-500 bg-indigo-500/10 text-white' 
                    : 'border-zinc-800 bg-zinc-950 text-zinc-500 hover:border-zinc-700'
                }`}
                id="select-openrouter-provider"
              >
                <ExternalLink className={`w-6 h-6 ${aiProvider === 'openrouter' ? 'text-indigo-400' : 'text-zinc-600'}`} />
                <span className="text-sm font-medium">OpenRouter</span>
              </button>
            </div>
          </div>

          {aiProvider === 'openrouter' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">OpenRouter API Key</label>
                <input
                  type="password"
                  value={openRouterKey}
                  onChange={(e) => setOpenRouterKey(e.target.value)}
                  placeholder="sk-or-v1-..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  id="openrouter-api-key-input"
                />
                <p className="text-[10px] text-zinc-600 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> Keys are stored locally in your browser.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider">Model Selection</label>
                  <button 
                    onClick={fetchOpenRouterModels}
                    disabled={isFetchingModels}
                    className="text-[10px] text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
                    id="refresh-models-btn"
                  >
                    {isFetchingModels ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                    Refresh Models
                  </button>
                </div>

                {/* Analysis Model */}
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Analysis & Context Tasks</label>
                  <p className="text-[10px] text-zinc-600 mb-2">Used for analyzing audio, parsing links, comparing songs, and structuring data.</p>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-indigo-400 transition-colors">
                      <Search className="w-4 h-4" />
                    </div>
                    <input
                      list="openrouter-models"
                      value={openRouterAnalysisModel}
                      onChange={(e) => setOpenRouterAnalysisModel(e.target.value)}
                      placeholder="auto (gemini-3-flash-preview)"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-10 py-3 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                      id="or-analysis-model-input"
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-zinc-500">
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-[10px] text-zinc-600 mt-1.5">
                    Selected: <span className="text-zinc-400">{openRouterAnalysisModel === 'auto' ? 'google/gemini-3-flash-preview' : openRouterAnalysisModel}</span>
                  </p>
                </div>

                {/* Creative Model */}
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Creative & Generative Tasks</label>
                  <p className="text-[10px] text-zinc-600 mb-2">Used for writing lyrics, punch-in rewrites, ghostwriting, and titling.</p>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-indigo-400 transition-colors">
                      <Search className="w-4 h-4" />
                    </div>
                    <input
                      list="openrouter-models"
                      value={openRouterCreativeModel}
                      onChange={(e) => setOpenRouterCreativeModel(e.target.value)}
                      placeholder="auto (claude-3.7-sonnet)"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-10 py-3 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                      id="or-creative-model-input"
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-zinc-500">
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-[10px] text-zinc-600 mt-1.5">
                    Selected: <span className="text-zinc-400">{openRouterCreativeModel === 'auto' ? 'anthropic/claude-3.7-sonnet' : openRouterCreativeModel}</span>
                  </p>
                </div>

                <datalist id="openrouter-models">
                  <option value="auto">Auto (Use default model for this task type)</option>
                  {availableModels.map(m => (
                    <option key={m.id} value={m.id}>{m.name || m.id}</option>
                  ))}
                </datalist>
              </div>
            </motion.div>
          )}

          {aiProvider === 'gemini' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-xl">
                <p className="text-sm text-indigo-300">
                  Using the default <span className="font-semibold text-white">Gemini 3.5 Flash</span> models directly via the frontend SDK.
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Gemini API Key</label>
                <input
                  type="password"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  id="gemini-api-key-input"
                />
                <p className="text-[10px] text-zinc-600 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> Keys are stored locally in your browser. Leave blank to use environment default.
                </p>
              </div>
            </motion.div>
          )}
        </div>

        <div className="p-6 bg-zinc-950/50 border-t border-zinc-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-sm font-medium transition-colors"
            id="save-settings-btn"
          >
            Save Changes
          </button>
        </div>
      </motion.div>
    </div>
  );
}
