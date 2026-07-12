const fs = require('fs');
const content = fs.readFileSync('src/App.tsx', 'utf8');

const inputStart = content.indexOf('{/* Input Section */}');
const resultStart = content.indexOf('{/* Result Section */}');

const code = content.slice(inputStart, resultStart);

// We need to add all the imports and the hook
const imports = `import { motion, AnimatePresence } from 'motion/react';
import { useDropzone } from 'react-dropzone';
import { Sparkles, ChevronDown, Music, Cpu, Mic2, FileText, Loader2, RefreshCw, AlertCircle, GitCompare, LayoutDashboard } from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import InputSelector from './InputSelector';
import WaveformVisualizer from './WaveformVisualizer';
import CompareView from './CompareView';
import ErrorBoundary from './ErrorBoundary';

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
    songTitle, setSongTitle
  } = state;

  return (
    <>
      ${code.trim()}
    </>
  );
}
`;

fs.writeFileSync('src/components/InputPanel.tsx', imports);
