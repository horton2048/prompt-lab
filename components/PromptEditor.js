function PromptEditor({ content, setContent, history, currentId, onSwitch, onRunTest, diffMode, setDiffMode, prevContent, pendingChange, onAccept, onReject, isTesting, lastScriptResult }) {
  try {
    const [showHistory, setShowHistory] = React.useState(false);
    const [auditTab, setAuditTab] = React.useState('script'); // 'script' | 'drawing'
    const [showAuditModal, setShowAuditModal] = React.useState(false);
    const [selectedAuditIdx, setSelectedAuditIdx] = React.useState(0);

    const getDiffLayout = (curr, prev) => {

      if (!prev) return curr.split('\n').map((line, i) => ({ type: 'normal', content: line, id: i }));
      const currLines = curr.split('\n');
      const prevLines = prev.split('\n');
      const layout = [];
      let pIdx = 0;
      currLines.forEach((line, cIdx) => {
        if (pIdx < prevLines.length && line === prevLines[pIdx]) {
          layout.push({ type: 'normal', content: line, id: `c${cIdx}` });
          pIdx++;
        } else {
          const nextMatchIdx = prevLines.indexOf(line, pIdx);
          if (nextMatchIdx > -1) {
            for (let i = pIdx; i < nextMatchIdx; i++) {
              layout.push({ type: 'removed', content: prevLines[i], id: `r${i}` });
            }
            layout.push({ type: 'normal', content: line, id: `c${cIdx}` });
            pIdx = nextMatchIdx + 1;
          } else {
            layout.push({ type: 'added', content: line, id: `a${cIdx}` });
          }
        }
      });
      while (pIdx < prevLines.length) {
        layout.push({ type: 'removed', content: prevLines[pIdx], id: `r${pIdx}` });
        pIdx++;
      }
      return layout;
    };

    const renderDiffView = () => {
      const diffLayout = getDiffLayout(pendingChange ? pendingChange.newPrompt : content, prevContent);
      let lineNumber = 1;
      return (
        <div className="w-full h-full bg-[var(--bg-input)] overflow-y-auto custom-scrollbar font-mono text-[11px] leading-[1.6] py-4">
          {diffLayout.map((line, i) => {
            const isRemoved = line.type === 'removed';
            const isAdded = line.type === 'added';
            const currentLineNum = isRemoved ? '-' : lineNumber++;
            return (
              <div key={line.id} className={`flex group transition-colors ${isAdded ? 'diff-added' : isRemoved ? 'diff-removed' : 'hover:bg-slate-900/40'}`}>
                <div className="diff-line-number">{currentLineNum}</div>
                <div className="flex-1 px-4 whitespace-pre-wrap break-all relative">
                  {isAdded && <span className="absolute -left-1 top-0 text-green-500 font-bold opacity-0 group-hover:opacity-100">+</span>}
                  {isRemoved && <span className="absolute -left-1 top-0 text-red-500 font-bold opacity-0 group-hover:opacity-100">-</span>}
                  <span className={isRemoved ? 'opacity-60' : ''}>{line.content || ' '}</span>
                  {(isAdded || isRemoved) && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                       <span className={`text-[8px] px-1.5 py-0.5 rounded uppercase font-black tracking-tighter shadow-sm ${isAdded ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
                         {isAdded ? 'Added' : 'Removed'}
                       </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      );
    };

    return (
      <div className="glass-panel h-full flex flex-col border-slate-800/80 shadow-inner" data-name="prompt-editor" data-file="components/PromptEditor.js">
        <div className="px-5 py-3.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className={`p-1.5 rounded-lg ${diffMode ? 'bg-amber-500/20 text-amber-400' : 'bg-blue-500/20 text-blue-400'}`}>
              <div className={`icon-${diffMode ? 'git-compare' : 'scroll'} text-lg`}></div>
            </div>
            <div>
              <span className="font-black text-[11px] tracking-[0.15em] uppercase text-[#CBD5E1]">Prompt 版本控制</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[9px] text-slate-500 font-mono">{currentId}</span>
                {diffMode && <span className="text-[8px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-1 rounded">Diff Active</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-1 shadow-inner">
               <button 
                 onClick={() => setDiffMode(!diffMode)}
                 className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all flex items-center gap-1.5 ${diffMode ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
               >
                 <div className={`icon-${diffMode ? 'pencil' : 'git-compare'}`}></div>
                 {diffMode ? '退出对比' : '差异修订'}
               </button>
               <div className="w-px h-3 bg-slate-800 mx-1"></div>
                <button 
                  onClick={() => { setAuditTab('script'); setShowAuditModal(true); }}
                  className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all flex items-center gap-1.5 ${showAuditModal && auditTab === 'script' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  <div className="icon-code-xml"></div>
                  查看脚本
                </button>
                <div className="w-px h-3 bg-slate-800 mx-1"></div>
                <button 
                  onClick={() => { setAuditTab('drawing'); setShowAuditModal(true); }}
                  className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all flex items-center gap-1.5 ${showAuditModal && auditTab === 'drawing' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  <div className="icon-image"></div>
                  查看绘图
                </button>
            </div>
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all border ${showHistory ? 'bg-blue-600/20 border-blue-500/50 text-blue-400' : 'text-slate-400 hover:bg-slate-800 border-transparent hover:border-slate-700'}`}
              title="版本选择"
            >
              <div className="icon-history text-lg"></div>
            </button>
          </div>
        </div>

        {showAuditModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 md:p-12 animate-in fade-in zoom-in duration-300">
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" onClick={() => setShowAuditModal(false)}></div>
            
            <div className="bg-[#0A0C10] w-full max-w-7xl h-[88vh] flex flex-col relative shadow-[0_50px_100px_rgba(0,0,0,0.8)] border border-white/5 rounded-[32px] overflow-hidden" onClick={e => e.stopPropagation()}>
              {/* Header */}
              <div className="px-8 py-6 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-6">
                  <div className="flex flex-col">
                    <h3 className="text-lg font-bold text-white tracking-tight">实验室全链路审计</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-slate-500 font-mono uppercase tracking-[0.2em]">Production Pipeline Auditor v2.5</span>
                      <div className="w-1 h-1 rounded-full bg-blue-500"></div>
                      <span className="text-[10px] text-blue-500/80 font-bold uppercase tracking-widest">Live Sync</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center bg-white/5 rounded-2xl p-1.5 border border-white/5">
                  <button 
                    onClick={() => setAuditTab('script')}
                    className={`px-8 py-2 rounded-xl text-xs font-bold transition-all ${auditTab === 'script' ? 'bg-white text-black shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    脚本审计
                  </button>
                  <button 
                    onClick={() => setAuditTab('drawing')}
                    className={`px-8 py-2 rounded-xl text-xs font-bold transition-all ${auditTab === 'drawing' ? 'bg-white text-black shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    绘图审计
                  </button>
                </div>

                <button 
                  onClick={() => setShowAuditModal(false)}
                  className="w-12 h-12 rounded-2xl hover:bg-white/5 flex items-center justify-center text-slate-500 hover:text-white transition-all group"
                >
                  <div className="icon-x text-2xl group-hover:rotate-90 transition-transform duration-300"></div>
                </button>
              </div>

              {/* Main Area */}
              <div className="flex-1 flex overflow-hidden">
                {auditTab === 'script' ? (
                  <div className="flex-1 flex flex-col p-10 overflow-hidden bg-[#0D0F14]">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Model Response (JSON)</span>
                      </div>
                      <button 
                        onClick={() => {
                          const rawResponse = typeof getLastRawApiResponse === 'function' ? getLastRawApiResponse() : null;
                          const text = rawResponse ? JSON.stringify(rawResponse, null, 2) : '';
                          navigator.clipboard.writeText(text);
                          alert('已复制到剪贴板');
                        }}
                        className="flex items-center gap-2 px-5 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold border border-white/5 shadow-sm"
                      >
                        <div className="icon-copy text-sm"></div> 复制数据
                      </button>
                    </div>
                    <div className="flex-1 bg-black/40 rounded-[24px] border border-white/5 overflow-hidden flex flex-col shadow-inner">
                      <div className="flex items-center gap-2 px-6 py-3 border-b border-white/5 bg-white/5">
                         <div className="w-3 h-3 rounded-full bg-[#FF5F56]"></div>
                         <div className="w-3 h-3 rounded-full bg-[#FFBD2E]"></div>
                         <div className="w-3 h-3 rounded-full bg-[#27C93F]"></div>
                         <span className="ml-4 text-[11px] text-slate-500 font-mono tracking-wider">production_payload.json</span>
                      </div>
                      <pre className="flex-1 overflow-y-auto p-8 text-[13px] font-mono text-blue-300/90 leading-[1.8] custom-scrollbar selection:bg-blue-500/30">
                        {(() => {
                          const rawResponse = typeof getLastRawApiResponse === 'function' ? getLastRawApiResponse() : null;
                          if (rawResponse) {
                            return JSON.stringify(rawResponse, null, 2);
                          } else if (lastScriptResult) {
                            return JSON.stringify({
                              "project_id": currentId,
                              "engine": "Doubao-1.5-Pro",
                              "pipeline_status": "generated",
                              "timestamp": new Date().toISOString(),
                              "scenes": lastScriptResult
                            }, null, 2);
                          } else {
                            return '// 暂无生成数据，请先点击【运行脚本模型】按钮';
                          }
                        })()}
                      </pre>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex overflow-hidden">
                    <div className="w-80 border-r border-white/5 flex flex-col bg-[#0D0F14]/50">
                      <div className="p-8 pb-4">
                        <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-500">分镜索引库</h4>
                      </div>
                      <div className="flex-1 overflow-y-auto custom-scrollbar px-6 space-y-3 pb-10">
                         {(lastScriptResult || []).map((scene, idx) => (
                           <button 
                             key={idx} 
                             onClick={() => setSelectedAuditIdx(idx)}
                             className={`w-full text-left p-5 rounded-2xl transition-all border ${selectedAuditIdx === idx ? 'bg-white border-white' : 'border-white/5 bg-white/5 hover:bg-white/[0.08]'}`}
                           >
                             <div className="flex items-center justify-between mb-2">
                               <span className={`text-[10px] font-mono ${selectedAuditIdx === idx ? 'text-black/60' : 'text-blue-500'}`}>SHOT {scene.id.toString().padStart(3, '0')}</span>
                               <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter ${selectedAuditIdx === idx ? 'bg-black/10 text-black' : 'bg-green-500/10 text-green-500'}`}>Success</span>
                             </div>
                             <div className={`text-xs font-bold line-clamp-1 ${selectedAuditIdx === idx ? 'text-black' : 'text-slate-300'}`}>{scene.name}</div>
                           </button>
                         ))}
                         {(!lastScriptResult || lastScriptResult.length === 0) && (
                           <div className="text-center py-20 px-8 opacity-20 flex flex-col items-center">
                             <div className="icon-inbox text-4xl mb-4"></div>
                             <span className="text-xs italic">等待流水线启动数据...</span>
                           </div>
                         )}
                      </div>
                    </div>

                    <div className="flex-1 flex flex-col p-10 overflow-y-auto custom-scrollbar bg-[#0D0F14]">
                      <div className="max-w-5xl mx-auto w-full space-y-10">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <label className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">Master Render Preview</label>
                            <span className="text-[11px] font-mono text-slate-600">RESOLUTION: 1024 x 576</span>
                          </div>
                          <div className="aspect-video bg-black rounded-[32px] border border-white/10 overflow-hidden shadow-2xl relative group">
                             {lastScriptResult && lastScriptResult.length > selectedAuditIdx ? (
                               <img 
                                 src={lastScriptResult[selectedAuditIdx].image_url} 
                                 className="w-full h-full object-cover" 
                                 alt="Render"
                               />
                             ) : (
                               <div className="absolute inset-0 flex flex-col items-center justify-center opacity-10">
                                  <div className="icon-image text-6xl mb-4"></div>
                                  <span className="text-xs uppercase tracking-[0.5em]">No Data</span>
                               </div>
                             )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                           <div className="space-y-4">
                              <label className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">中间提示词 (Prompt Lineage)</label>
                              <div className="bg-black/40 rounded-[24px] border border-white/5 p-8 min-h-[200px] flex flex-col shadow-inner">
                                <pre className="text-[12px] font-mono text-purple-300/90 leading-[1.8] whitespace-pre-wrap break-all overflow-y-auto custom-scrollbar flex-1">
                                  {(() => {
                                    if (typeof getLastRawT2IResponse === 'function') {
                                      const rawT2I = getLastRawT2IResponse();
                                      if (rawT2I && rawT2I.results?.[selectedAuditIdx]) {
                                        return rawT2I.results[selectedAuditIdx].prompt;
                                      }
                                    }
                                    return lastScriptResult?.[selectedAuditIdx]?.static_desc || "// 暂无提示词审计数据";
                                  })()}
                                </pre>
                              </div>
                           </div>

                           <div className="space-y-4">
                              <label className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">引擎参数 (Inference Config)</label>
                              <div className="bg-black/40 rounded-[24px] border border-white/5 p-8 flex flex-col gap-6 shadow-inner">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-slate-500 font-bold uppercase tracking-tight">Engine</span>
                                  <span className="text-xs text-blue-400 font-mono font-black tracking-widest bg-blue-500/10 px-3 py-1 rounded-lg border border-blue-500/20">Doubao-Seed-1.6</span>
                                </div>
                                <div className="h-px bg-white/5"></div>
                                <div className="grid grid-cols-2 gap-6">
                                  <div>
                                    <div className="text-[10px] text-slate-600 font-bold uppercase mb-2">Aspect Ratio</div>
                                    <div className="text-xs text-slate-300 font-mono">16 : 9</div>
                                  </div>
                                  <div>
                                    <div className="text-[10px] text-slate-600 font-bold uppercase mb-2">Sampling</div>
                                    <div className="text-xs text-slate-300 font-mono">Euler a</div>
                                  </div>
                                  <div>
                                    <div className="text-[10px] text-slate-600 font-bold uppercase mb-2">Steps</div>
                                    <div className="text-xs text-slate-300 font-mono">35</div>
                                  </div>
                                  <div>
                                    <div className="text-[10px] text-slate-600 font-bold uppercase mb-2">Guidance</div>
                                    <div className="text-xs text-slate-300 font-mono">7.5</div>
                                  </div>
                                </div>
                              </div>
                           </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Status Bar */}
              <div className="px-10 py-5 bg-[#0A0C10] border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-8">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]"></div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pipeline Operational</span>
                  </div>
                  <div className="text-[10px] text-slate-600 font-mono uppercase">Authorized Access</div>
                </div>
                <div className="text-[10px] font-black text-slate-700 tracking-[0.4em] uppercase">
                   Authorized Developer Access Only
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 bg-[var(--bg-input)] relative overflow-hidden flex flex-col">
          {showHistory && (
            <div className="absolute inset-0 z-50 bg-slate-950/95 backdrop-blur-xl animate-in fade-in duration-300 p-6 flex flex-col">
              <div className="flex justify-between items-center mb-6">
                 <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-300">版本时间轴</h4>
                 </div>
                 <button onClick={() => setShowHistory(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-800 transition-colors">
                    <div className="icon-x text-slate-500"></div>
                 </button>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-2">
                {history.map((ver) => (
                  <button key={ver.id} onClick={() => { onSwitch(ver.id); setShowHistory(false); }} className={`w-full group text-left p-4 rounded-xl border transition-all flex items-center justify-between ${ver.id === currentId ? 'bg-blue-600/10 border-blue-500/50 shadow-lg' : 'border-slate-800/50 hover:bg-slate-900/50 hover:border-slate-700'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-2 h-2 rounded-full ${ver.id === currentId ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]' : 'bg-slate-700'}`}></div>
                      <div>
                        <div className={`text-xs font-bold flex items-center gap-2 ${ver.id === currentId ? 'text-blue-400' : 'text-slate-200'}`}>
                          {ver.id} {ver.id.includes('AI') && <span className="text-[9px] bg-purple-500/20 text-purple-400 px-1 rounded">✨ AI</span>}
                        </div>
                        <div className="text-[10px] text-slate-600 font-mono mt-0.5">{ver.timestamp}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {!diffMode && (
            <div className="absolute bottom-6 right-6 z-20 flex items-center gap-3">
               <button 
                 onClick={onRunTest} 
                 disabled={isTesting}
                 className={`h-10 px-6 text-white rounded-xl shadow-lg flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 ${isTesting ? 'bg-slate-700 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/40'}`}
               >
                 <div className={isTesting ? "icon-loader animate-spin" : "icon-wand-sparkles"}></div> 
                 {isTesting ? '正在运行脚本模型' : '运行脚本模型'}
               </button>
            </div>
          )}

          <div className="flex-1 relative">
            {diffMode ? (
              <div className="h-full flex flex-col">
                {pendingChange && (
                  <div className="bg-amber-500/10 border-b border-amber-500/20 px-5 py-3 flex items-center justify-between animate-in slide-in-from-top duration-500">
                    <div className="flex items-center gap-3">
                      <div className="icon-sparkles text-amber-500"></div>
                      <span className="text-[10px] font-bold text-amber-200 uppercase tracking-wider">AI 修改建议已就绪 - 请评审差异</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={onReject} className="px-3 py-1 bg-slate-800 hover:bg-red-950 text-slate-300 hover:text-red-400 rounded text-[10px] font-bold transition-all border border-slate-700">拒绝</button>
                      <button onClick={onAccept} className="px-3 py-1 bg-green-600 hover:bg-green-500 text-white rounded text-[10px] font-bold transition-all shadow-lg">接受并测试</button>
                    </div>
                  </div>
                )}
                <div className="flex-1 overflow-hidden">{renderDiffView()}</div>
              </div>
            ) : (
              <div className="h-full flex flex-col">
                 <div className="flex-1 relative">
                    <div className="absolute left-0 top-0 bottom-0 w-10 bg-slate-950/50 border-r border-slate-800/30 flex flex-col items-center py-4 text-[9px] text-slate-700 select-none font-mono">
                      {Array.from({ length: 50 }).map((_, i) => ( <div key={i} className="leading-[1.6] h-[1.625rem]">{i + 1}</div> ))}
                    </div>
                    <div className="ml-10 h-full">
                       <textarea className="w-full h-full bg-transparent text-[#E2E8F0] outline-none resize-none leading-[1.6] custom-scrollbar font-mono text-[11px] p-4 focus:ring-0" spellCheck="false" value={content} onChange={(e) => setContent(e.target.value)} placeholder="在此编写提示词逻辑..." />
                    </div>
                 </div>
              </div>
            )}
          </div>
        </div>

        <div className="px-5 py-2.5 bg-slate-900/60 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-500">
           <div className="flex items-center gap-6">
              <span className="flex items-center gap-2"><div className="icon-file-code text-blue-500/60"></div> {content.split('\n').length} LINES</span>
              <span className="flex items-center gap-2"><div className="icon-cursor-text text-purple-500/60"></div> {content.length} CHARS</span>
           </div>
           <div className="flex items-center gap-2"><span className="text-slate-700">•</span><span className="uppercase tracking-widest text-[9px] font-black opacity-40">Ready to audit</span></div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('PromptEditor error:', error);
    return null;
  }
}
