const fs = require('fs');
const content = fs.readFileSync('src/App.tsx', 'utf8');

const resultStart = content.indexOf('{/* Result Section */}');
const mainEnd = content.indexOf('</div>\n        </div>\n      </main>');

const code = content.slice(resultStart, mainEnd);

const imports = `import { motion } from 'motion/react';
import { Music, Loader2, Sparkles, Mic, FileText, ChevronRight } from 'lucide-react';
import { useAppState } from '../hooks/useAppState';
import AnalyzeResultView from './AnalyzeResultView';
import ErrorBoundary from './ErrorBoundary';
import Studio from './Studio';

export default function ResultPanel() {
  const state = useAppState();
  const {
    activeTab,
    isAnalyzing, generatedLyrics, result,
    handleDeployToStudio
  } = state;

  return (
    <>
      ${code.trim()}
    </>
  );
}
`;

fs.writeFileSync('src/components/ResultPanel.tsx', imports);
