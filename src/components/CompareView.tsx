import { useDropzone } from 'react-dropzone';
import { GitCompare, Loader2 } from 'lucide-react';
import { SongInput } from '../services/geminiService';
import InputSelector from './InputSelector';

interface CompareViewProps {
  compareSong1: SongInput | null;
  compareSong2: SongInput | null;
  compareInputType1: 'upload' | 'link';
  compareInputType2: 'upload' | 'link';
  compareLink1: string;
  compareLink2: string;
  setCompareSong1: (song: SongInput | null) => void;
  setCompareSong2: (song: SongInput | null) => void;
  setCompareInputType1: (type: 'upload' | 'link') => void;
  setCompareInputType2: (type: 'upload' | 'link') => void;
  setCompareLink1: (link: string) => void;
  setCompareLink2: (link: string) => void;
  isAnalyzing: boolean;
  currentAction: string | null;
  onCompare: () => void;
  onAnalyzeSong1?: () => void;
  onAnalyzeSong2?: () => void;
}

export default function CompareView({
  compareSong1,
  compareSong2,
  compareInputType1,
  compareInputType2,
  compareLink1,
  compareLink2,
  setCompareSong1,
  setCompareSong2,
  setCompareInputType1,
  setCompareInputType2,
  setCompareLink1,
  setCompareLink2,
  isAnalyzing,
  currentAction,
  onCompare,
  onAnalyzeSong1,
  onAnalyzeSong2
}: CompareViewProps) {
  const dropzoneConfig = {
    accept: {
      'audio/*': ['.mp3', '.wav', '.m4a', '.ogg', '.webm', '.flac'],
      'video/*': ['.mp4', '.mov', '.avi', '.mkv']
    },
    maxFiles: 1,
    maxSize: 15 * 1024 * 1024 // 15MB
  };

  const { getRootProps: getRootProps1, getInputProps: getInputProps1, isDragActive: isDragActive1 } = useDropzone({
    onDrop: (acceptedFiles) => {
      if (acceptedFiles && acceptedFiles.length > 0) {
        setCompareSong1({ type: 'file', file: acceptedFiles[0] });
      }
    },
    ...dropzoneConfig
  });

  const { getRootProps: getRootProps2, getInputProps: getInputProps2, isDragActive: isDragActive2 } = useDropzone({
    onDrop: (acceptedFiles) => {
      if (acceptedFiles && acceptedFiles.length > 0) {
        setCompareSong2({ type: 'file', file: acceptedFiles[0] });
      }
    },
    ...dropzoneConfig
  });

  const isButtonDisabled = isAnalyzing || 
    (compareInputType1 === 'link' && !compareLink1.trim()) || 
    (compareInputType1 === 'upload' && !compareSong1) ||
    (compareInputType2 === 'link' && !compareLink2.trim()) || 
    (compareInputType2 === 'upload' && !compareSong2);

  return (
    <div className="flex flex-col gap-6" id="compare-view-container">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch relative">
        {/* Column 1: Song 1 */}
        <div className="space-y-4 flex flex-col h-full justify-between bg-zinc-950/25 border border-zinc-900/80 p-5 rounded-3xl backdrop-blur-sm shadow-xl relative z-0">
          <InputSelector
            label="Song 1 (Target Sound)"
            song={compareSong1}
            inputType={compareInputType1}
            setInputType={setCompareInputType1}
            linkValue={compareLink1}
            setLinkValue={setCompareLink1}
            getRootProps={getRootProps1}
            getInputProps={getInputProps1}
            isDragActive={isDragActive1}
            onRemoveFile={() => setCompareSong1(null)}
          />
          {onAnalyzeSong1 && ((compareInputType1 === 'link' && compareLink1.trim()) || (compareInputType1 === 'upload' && compareSong1)) && (
            <div className="flex justify-end pt-2 pl-1">
              <button
                onClick={onAnalyzeSong1}
                className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-[9px] font-black uppercase tracking-widest text-zinc-400 hover:text-indigo-400 transition-colors border border-zinc-800/60 shadow-md"
              >
                → Analyze Song 1
              </button>
            </div>
          )}
        </div>

        {/* Floating/Absolute VS Badge in Center on Desktop */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:flex items-center justify-center z-10 pointer-events-none">
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 bg-indigo-500/15 rounded-full blur-xl w-14 h-14" />
            <div className="relative w-11 h-11 rounded-full bg-zinc-950 border border-zinc-800/80 flex items-center justify-center text-xs font-black text-indigo-400 tracking-widest shadow-[0_0_20px_rgba(99,102,241,0.25)]">
              VS
            </div>
          </div>
        </div>

        {/* Mobile-only VS separator line */}
        <div className="relative flex items-center justify-center py-2 md:hidden">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-800"></div>
          </div>
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 bg-indigo-500/10 rounded-full blur-md" />
            <div className="relative w-8 h-8 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center text-[9px] font-black text-indigo-400 tracking-widest shadow-lg">
              VS
            </div>
          </div>
        </div>

        {/* Column 2: Song 2 */}
        <div className="space-y-4 flex flex-col h-full justify-between bg-zinc-950/25 border border-zinc-900/80 p-5 rounded-3xl backdrop-blur-sm shadow-xl relative z-0">
          <InputSelector
            label="Song 2 (Current Sound)"
            song={compareSong2}
            inputType={compareInputType2}
            setInputType={setCompareInputType2}
            linkValue={compareLink2}
            setLinkValue={setCompareLink2}
            getRootProps={getRootProps2}
            getInputProps={getInputProps2}
            isDragActive={isDragActive2}
            onRemoveFile={() => setCompareSong2(null)}
          />
          {onAnalyzeSong2 && ((compareInputType2 === 'link' && compareLink2.trim()) || (compareInputType2 === 'upload' && compareSong2)) && (
            <div className="flex justify-end pt-2 pl-1">
              <button
                onClick={onAnalyzeSong2}
                className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-[9px] font-black uppercase tracking-widest text-zinc-400 hover:text-indigo-400 transition-colors border border-zinc-800/60 shadow-md"
              >
                → Analyze Song 2
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8">
        <button
          onClick={onCompare}
          disabled={isButtonDisabled}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-wider text-xs py-3.5 px-5 rounded-xl transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] active:scale-[0.98]"
          id="trigger-compare-btn"
        >
          {isAnalyzing && currentAction === 'compare' ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> RUNNING COMP_ENGINE...</>
          ) : (
            <><GitCompare className="w-4 h-4" /> INITIATE COMPARISON</>
          )}
        </button>
      </div>
    </div>
  );
}
