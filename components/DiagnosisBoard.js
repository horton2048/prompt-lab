function DiagnosisBoard({ scenes, title = "生成结果概览", onSceneClick, compact = false, readOnly = false }) {
  try {
    return (
      <div className="glass-panel h-full flex flex-col" data-name="diagnosis-board" data-file="components/DiagnosisBoard.js">
        <div className="px-3 py-2 bg-slate-800/50 flex items-center justify-between border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <div className="icon-layout-list text-blue-400"></div>
            <span className="font-bold text-xs truncate max-w-[150px]">{title}</span>
          </div>
          <div className="text-[9px] text-slate-500 font-mono">SCENES: {scenes.length}</div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2 bg-slate-950/20">
          {scenes.map(scene => (
            <div 
              key={scene.id} 
              onClick={() => onSceneClick(scene)}
              className="group relative bg-slate-800/40 border border-slate-700/50 rounded-lg overflow-hidden hover:border-blue-500/50 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3 p-2">
                <div className="w-16 h-10 rounded bg-slate-900 flex-shrink-0 overflow-hidden relative flex items-center justify-center">
                   {scene.image_url ? (
                     <img src={scene.image_url} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                   ) : (
                     <div className="icon-image text-slate-600 text-lg"></div>
                   )}
                   {scene.video_url && (
                     <div className="absolute inset-0 flex items-center justify-center">
                       <div className="icon-circle-play text-white/50 group-hover:text-white transition-colors"></div>
                     </div>
                   )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[9px] font-mono text-slate-500">#{scene.id.toString().padStart(2, '0')}</span>
                    <span className="text-[11px] font-medium text-slate-300 truncate">{scene.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${scene.status === 'success' ? 'bg-green-500' : scene.status === 'error' ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                    <span className="text-[9px] text-slate-500 uppercase tracking-tighter">
                      {scene.status === 'success' ? 'Ready' : scene.status}
                    </span>
                  </div>
                </div>

                <div className="pr-1">
                  <div className="icon-chevron-right text-slate-700 group-hover:text-blue-500 transition-colors"></div>
                </div>
              </div>
            </div>
          ))}
          {scenes.length === 0 && (
             <div className="h-full flex flex-col items-center justify-center opacity-20 py-10">
               <div className="icon-file-video text-4xl mb-2"></div>
               <span className="text-xs">暂无数据</span>
             </div>
          )}
        </div>
      </div>
    );
  } catch (error) {
    console.error('DiagnosisBoard component error:', error);
    return null;
  }
}