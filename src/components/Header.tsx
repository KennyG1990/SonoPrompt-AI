import { Sparkles, Library, Settings2, FolderOpen } from 'lucide-react';

interface HeaderProps {
  onReset: () => void;
  onOpenVault: () => void;
  onOpenSettings: () => void;
}

export default function Header({ onReset, onOpenVault, onOpenSettings }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 glass-card border-b border-white/[0.03]">
      <div className="max-w-[1440px] mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={onReset}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform rotate-2">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              SonoPrompt <span className="text-indigo-400 font-black text-[10px] bg-indigo-500/10 px-2 py-0.5 rounded-full tracking-widest uppercase">Elite</span>
            </h1>
            <p className="text-[10px] text-zinc-400 font-mono tracking-wider">CREATIVE INTELLIGENCE DAEMON</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={onOpenVault}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-zinc-800/80 bg-zinc-900/40 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white transition-all text-xs font-black uppercase tracking-widest cursor-pointer shadow-sm"
          >
            <FolderOpen className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Tape Vault</span>
          </button>
          <div className="w-px h-6 bg-white/[0.05]"></div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-400 text-[9px] font-black tracking-widest uppercase border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]">Engine Online</span>
          </div>
          <button 
            onClick={onOpenSettings}
            className="p-2 rounded-xl border border-zinc-800/80 bg-zinc-900/40 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white transition-all shadow-sm cursor-pointer"
            title="Configure AI Models & APIs"
          >
            <Settings2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
