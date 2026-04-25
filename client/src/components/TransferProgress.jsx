import React from 'react';
import { File, CheckCircle, Download, ArrowUpRight, ArrowDownLeft, X } from 'lucide-react';

export const TransferProgress = ({ transfers, onRemove }) => {
  const transferList = Object.entries(transfers).sort((a, b) => b[1].timestamp - a[1].timestamp);
  
  if (transferList.length === 0) return null;

  return (
    <div className="mt-8 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em]">Live Activity</h3>
        <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded text-gray-400">{transferList.length} total</span>
      </div>
      
      {transferList.map(([id, t]) => {
        const isComplete = t.status === 'completed';
        const isIncoming = t.direction === 'in';
        
        return (
          <div key={id} className="glass glass-hover p-4 rounded-2xl flex flex-col gap-3 group relative overflow-hidden">
            {/* Status Background Glow */}
            <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl opacity-10 pointer-events-none -mr-16 -mt-16 transition-colors ${isComplete ? 'bg-green-500' : 'bg-blue-500'}`}></div>

            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isComplete ? 'bg-green-500/20 text-green-400' : 'bg-[#4f8eff]/10 text-[#4f8eff]'
                }`}>
                  {isComplete ? <Download size={20} /> : (isIncoming ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />)}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm truncate pr-2">{t.file.name}</div>
                  <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                    {(t.file.size / (1024 * 1024)).toFixed(2)} MB • {isIncoming ? 'Incoming' : 'Outgoing'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isComplete && isIncoming && t.downloadUrl && (
                  <a 
                    href={t.downloadUrl} 
                    download={t.file.name}
                    className="flex items-center gap-2 px-4 py-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 rounded-xl transition-all border border-green-500/20 group/dl"
                    title="Download File"
                  >
                    <Download size={16} className="group-hover/dl:scale-110 transition-transform" />
                    <span className="text-[10px] font-black tracking-widest">DOWNLOAD</span>
                  </a>
                )}
                <button 
                  onClick={() => onRemove(id)}
                  className="p-2 bg-white/5 hover:bg-red-500/20 hover:text-red-400 rounded-xl transition-all md:opacity-0 md:group-hover:opacity-100"
                  title="Remove"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            
            {!isComplete && (
              <div className="relative pt-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-[10px] font-mono text-[#4f8eff]">{t.progress.toFixed(1)}%</div>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#4f8eff] to-[#00d4ff] progress-bar-fill"
                    style={{ width: `${t.progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
