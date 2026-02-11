function ComparePanel({ history, selection, onToggleSelection, compareMode }) {
  try {
    return (
      <div className="glass-panel h-full flex flex-col" data-name="compare-panel" data-file="components/ComparePanel.js">
        <div className="px-4 py-4 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="icon-columns text-blue-400 text-lg"></div>
            <span className="font-black text-xs tracking-[0.1em] uppercase text-[#CBD5E1]">对比控制中心</span>
          </div>
          {compareMode && (
            <div className="px-2 py-0.5 bg-blue-600 rounded-full text-[9px] font-bold text-white uppercase shadow-lg shadow-blue-900/40">
              Active
            </div>
          )}
        </div>

        <div className="p-4 space-y-5 flex-1 overflow-y-auto custom-scrollbar bg-slate-950/20">
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest opacity-80">选择对比版本</label>
              <span className="text-[10px] text-blue-500 font-black">{selection.length}/2</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              {history.slice(0, 5).map(ver => {
                const isSelected = selection.includes(ver.id);
                const order = selection.indexOf(ver.id) + 1;
                
                return (
                  <button
                    key={ver.id}
                    onClick={() => onToggleSelection(ver.id)}
                    className={`relative w-full text-left p-3.5 rounded-xl border transition-all flex flex-col gap-2 ${isSelected ? 'border-blue-500 bg-blue-600/10 shadow-[0_0_20px_rgba(59,130,246,0.1)]' : 'border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-800/40'}`}
                  >
                    <div className="flex justify-between items-center">
                      <span className={`text-xs font-black ${isSelected ? 'text-blue-400' : 'text-[#E2E8F0]'}`}>{ver.id}</span>
                      <span className="text-[10px] text-slate-600 font-mono">{ver.timestamp.split(' ')[1]}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <div className="flex items-center gap-1 px-1.5 py-0.5 bg-slate-950 rounded text-[9px] text-slate-400 border border-slate-800/50">
                        <span className="text-blue-500 font-bold">LLM</span> {ver.config.llm}
                      </div>
                      <div className="flex items-center gap-1 px-1.5 py-0.5 bg-slate-950 rounded text-[9px] text-slate-400 border border-slate-800/50">
                        <span className="text-purple-500 font-bold">I2V</span> {ver.config.i2v}
                      </div>
                    </div>
                    {isSelected && (
                      <div className="absolute -right-2 -top-2 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-[10px] font-black text-white border-2 border-slate-950 shadow-xl">
                        {order === 1 ? 'A' : 'B'}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {compareMode && (
            <div className="pt-6 border-t border-slate-800/60 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest opacity-80">核心压测指标对照</label>
              
              <div className="grid grid-cols-1 gap-4">
                 {selection.map(id => {
                   const ver = history.find(v => v.id === id);
                   const isA = id === selection[0];
                   return (
                     <div key={id} className={`p-4 rounded-xl border flex flex-col gap-4 relative overflow-hidden ${isA ? 'bg-blue-600/5 border-blue-500/20' : 'bg-indigo-600/5 border-indigo-500/20'}`}>
                        <div className="absolute top-0 right-0 px-3 py-1 bg-slate-900 rounded-bl-xl border-l border-b border-slate-800 text-[10px] font-black text-slate-500">
                          {isA ? 'WINDOW A' : 'WINDOW B'}
                        </div>
                        
                        <div className="grid grid-cols-3 gap-2 mt-2">
                           <div className="flex flex-col">
                             <span className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter mb-1 flex items-center gap-1">
                               <div className="icon-clock text-blue-500"></div> 耗时
                             </span>
                             <span className="text-xs font-mono text-[#E2E8F0]">24.5s</span>
                           </div>
                           <div className="flex flex-col">
                             <span className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter mb-1 flex items-center gap-1">
                               <div className="icon-cpu text-purple-500"></div> Token
                             </span>
                             <span className="text-xs font-mono text-[#E2E8F0]">1.2k</span>
                           </div>
                           <div className="flex flex-col">
                             <span className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter mb-1 flex items-center gap-1">
                               <div className="icon-dollar-sign text-green-500"></div> 成本
                             </span>
                             <span className="text-xs font-mono text-[#E2E8F0]">${ver.metrics.cost}</span>
                           </div>
                        </div>

                        <div className="flex items-center gap-3 bg-slate-950/40 rounded-lg p-2 border border-slate-800/40">
                           <div className="flex-1">
                             <div className="text-[8px] text-slate-600 font-bold uppercase mb-1 tracking-widest">全链路配置</div>
                             <div className="text-[10px] font-black text-blue-400 truncate">
                               {ver.config.llm} + {ver.config.t2i} + {ver.config.i2v}
                             </div>
                           </div>
                           <div className="text-right">
                             <div className="text-[8px] text-slate-600 font-bold uppercase mb-1 tracking-widest">评估分</div>
                             <div className="text-xs font-mono font-bold text-green-400">{(ver.metrics.success_rate * 100).toFixed(0)}</div>
                           </div>
                        </div>
                     </div>
                   );
                 })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  } catch (error) {
    console.error('ComparePanel error:', error);
    return null;
  }
}