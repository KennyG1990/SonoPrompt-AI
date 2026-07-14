import { motion } from 'motion/react';
import { X, FolderOpen, Save, Library, Trash2 } from 'lucide-react';

interface VaultDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  saveProjectName: string;
  setSaveProjectName: (name: string) => void;
  handleSaveProject: () => void;
  songTitle: string | null;
  dawProjects: any[];
  activeProjectId: string | null;
  handleLoadProject: (id: string) => void;
  handleDeleteProject: (id: string, e: React.MouseEvent) => void;
}

export default function VaultDrawer({
  isOpen, onClose, saveProjectName, setSaveProjectName, handleSaveProject, songTitle,
  dawProjects, activeProjectId, handleLoadProject, handleDeleteProject
}: VaultDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end" id="daw-tape-vault">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm z-0"
      />
      
      {/* Drawer Panel */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 22, stiffness: 180 }}
        className="relative w-full max-w-md h-full bg-zinc-950 border-l border-white/[0.05] shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col z-10 overflow-hidden"
      >
        {/* Top Bar */}
        <div className="p-6 border-b border-white/[0.03] flex items-center justify-between bg-zinc-900/10">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-white">DAW Tape Vault</h3>
              <p className="text-[9px] text-zinc-500 font-mono">RECALL MULTITRACK SONG SESSIONS</p>
            </div>
          </div>
          <button
            aria-label="Close Tape Vault"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Save Section */}
        <div className="p-6 border-b border-white/[0.03] bg-zinc-950/40 space-y-3">
          <label className="block text-[8px] font-black text-zinc-500 uppercase tracking-widest">
            Save Active Board State
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder={songTitle || "Name this session..."}
              value={saveProjectName}
              onChange={(e) => setSaveProjectName(e.target.value)}
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:border-indigo-500 transition-all font-mono"
            />
            <button
              aria-label="Save Project"
              onClick={handleSaveProject}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save
            </button>
          </div>
        </div>

        {/* Project List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          <label className="block text-[8px] font-black text-zinc-500 uppercase tracking-widest mb-2">
            Recalled Tape Reel ({dawProjects.length})
          </label>
          
          {dawProjects.length === 0 ? (
            <div className="h-48 border border-zinc-900 border-dashed rounded-2xl flex flex-col items-center justify-center text-center p-4">
              <Library className="w-8 h-8 text-zinc-800 mb-2 animate-pulse" />
              <p className="text-xs text-zinc-600 font-bold uppercase tracking-widest">Vault is Vacuum Empty</p>
              <p className="text-[9px] text-zinc-700 mt-1">Save your lyrics and steering settings to recall them later.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {dawProjects.map((p) => {
                const isActive = p.id === activeProjectId;
                return (
                  <div
                    key={p.id}
                    onClick={() => handleLoadProject(p.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer group flex items-start justify-between ${
                      isActive 
                        ? 'bg-indigo-500/10 border-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.08)]' 
                        : 'bg-zinc-900/40 border-zinc-900 hover:border-zinc-800 hover:bg-zinc-900/60'
                    }`}
                  >
                    <div className="space-y-1.5 flex-1 min-w-0 pr-4">
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-mono font-bold uppercase ${isActive ? 'text-indigo-400' : 'text-zinc-500'}`}>
                          {isActive ? '• CURRENT ACTIVE' : '• REEL'}
                        </span>
                        <span className="text-[8px] text-zinc-600 font-mono">
                          {new Date(p.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <h4 className="text-xs font-black uppercase text-zinc-200 tracking-tight truncate group-hover:text-white transition-colors">
                        {p.name}
                      </h4>
                      {p.songTitle && (
                        <p className="text-[10px] text-zinc-500 truncate italic">
                          "{p.songTitle}"
                        </p>
                      )}
                      {p.lyricsTheme && (
                        <p className="text-[9px] text-zinc-600 truncate uppercase tracking-wider">
                          Theme: {p.lyricsTheme}
                        </p>
                      )}
                    </div>
                    <button
                      aria-label="Delete Project"
                      onClick={(e) => handleDeleteProject(p.id, e)}
                      className="p-1.5 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-colors self-center opacity-0 group-hover:opacity-100 cursor-pointer"
                      title="Purge tape reel"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
