import { Music, Upload, X } from 'lucide-react';
import { SongInput } from '../services/geminiService';

interface InputSelectorProps {
  label: string;
  song: SongInput | null;
  inputType: 'upload' | 'link';
  setInputType: (type: 'upload' | 'link') => void;
  linkValue: string;
  setLinkValue: (val: string) => void;
  getRootProps: any;
  getInputProps: any;
  isDragActive: boolean;
  onRemoveFile: () => void;
}

export default function InputSelector({
  label,
  song,
  inputType,
  setInputType,
  linkValue,
  setLinkValue,
  getRootProps,
  getInputProps,
  isDragActive,
  onRemoveFile
}: InputSelectorProps) {
  return (
    <div className="space-y-2.5" id={`input-selector-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] pl-1">
          {label}
        </label>
        <div className="flex bg-zinc-950 rounded-lg p-0.5 border border-zinc-800/80">
          <button
            type="button"
            onClick={() => setInputType('link')}
            className={`px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-md transition-all ${
              inputType === 'link' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-400'
            }`}
          >
            Link
          </button>
          <button
            type="button"
            onClick={() => setInputType('upload')}
            className={`px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-md transition-all ${
              inputType === 'upload' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-400'
            }`}
          >
            Upload
          </button>
        </div>
      </div>

      {inputType === 'link' ? (
        <input
          type="text"
          value={linkValue}
          onChange={(e) => setLinkValue(e.target.value)}
          placeholder="e.g., 'Bohemian Rhapsody' or YouTube link"
          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
        />
      ) : (
        <div 
          {...getRootProps()} 
          className={`border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-5 text-center cursor-pointer transition-all duration-300 ${
            isDragActive ? 'border-indigo-500 bg-indigo-500/5' : 
            (song && song.type === 'file') ? 'border-zinc-700 bg-zinc-800/20' : 'border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/10'
          }`}
        >
          <input {...getInputProps()} />
          {(song && song.type === 'file') ? (
            <div className="flex items-center gap-3 w-full">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                <Music className="w-4 h-4" />
              </div>
              <div className="flex-1 text-left overflow-hidden">
                <p className="font-bold text-zinc-200 truncate text-xs">{song.file.name}</p>
                <p className="text-[10px] font-mono text-zinc-600">{(song.file.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
              <button 
                type="button"
                onClick={(e) => { e.stopPropagation(); onRemoveFile(); }}
                className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-white transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Upload className="w-4 h-4 text-zinc-600 mx-auto" />
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Drop audio / video</p>
                <p className="text-[9px] text-zinc-600 font-mono uppercase mt-0.5">MP3, WAV, MP4 &bull; Max 15MB</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
