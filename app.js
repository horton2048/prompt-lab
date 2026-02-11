// Important: DO NOT remove this `ErrorBoundary` component.
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, errorInfo) { console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack); }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
          <div className="text-center p-8 glass-panel max-w-md border-red-500/50">
            <h1 className="text-2xl font-bold text-red-500 mb-4">系统环境故障</h1>
            <p className="text-slate-400 mb-6">实验室核心链路中断，请检查模型连接或尝试重置环境。</p>
            <button onClick={() => window.location.reload()} className="btn-primary w-full">重置并刷新</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  try {
    // --- State Management ---
    const initialPrompt = '';
    
    const [prompt, setPrompt] = React.useState(initialPrompt);
    const [configs, setConfigs] = React.useState({ llm: "Doubao-1.5-Pro", t2i: "Doubao-Seed-1.6", i2v: "Doubao-Seedance-Lite" });
    
    // Clean start: No history versions initially
    const [historyVersions, setHistoryVersions] = React.useState([]);
    const [currentVersionId, setCurrentVersionId] = React.useState(null);
    
    const [isTesting, setIsTesting] = React.useState(false);
    const [isDiffMode, setIsDiffMode] = React.useState(false);
    const [pendingChange, setPendingChange] = React.useState(null);
    const [lastScriptResult, setLastScriptResult] = React.useState(null);
    const [compareSelection, setCompareSelection] = React.useState([]); 
    const [article, setArticle] = React.useState('');
    
    // 进度追踪状态
    const [generationProgress, setGenerationProgress] = React.useState({
      isGenerating: false,
      currentPhase: '',
      phaseProgress: 0,
      totalProgress: 0,
      phaseName: ''
    });

    // --- Computed ---
    const currentVersion = historyVersions.find(v => v.id === currentVersionId) || null;
    const prevVersion = historyVersions.find((v, idx) => idx > historyVersions.findIndex(hv => hv.id === currentVersionId)) || null;

    // --- Actions ---
    const runScriptModel = async (customPrompt = prompt, customConfigs = configs) => {
      if (!article?.trim() || article.trim().length < 5) {
        alert("请先输入剧本内容（至少5个字符）");
        return;
      }
      
      if (!customPrompt?.trim() || customPrompt.trim().length < 10) {
        alert("请完善提示词（至少10个字符）");
        return;
      }
      
      setIsTesting(true);
      try {
        console.log("[runScriptModel] 开始生成脚本...");
        console.log(`[runScriptModel] Prompt: "${customPrompt.substring(0, 50)}..."`);
        console.log(`[runScriptModel] Article: "${article.substring(0, 50)}..."`);
        
        const results = await window.runFullPipeline(customPrompt, article, customConfigs, (phase) => {
          console.log(`[Script Model] Phase: ${phase}`);
        });
        
        console.log(`[runScriptModel] ✓ 生成 ${results.length} 个分镜`);
        setLastScriptResult(results);
        
        // --- 核心修复：将脚本生成结果也同步到历史版本中，以便预览 ---
        const nextNum = historyVersions.length + 1;
        const newVerId = `v-script.${nextNum}`;
        const newVersion = {
          id: newVerId,
          timestamp: new Date().toLocaleString('zh-CN'),
          prompt: customPrompt,
          scenes: results,
          config: { ...customConfigs },
          metrics: { success_rate: "1.00", cost: "0.00", duration: "1.2s", tokens: "-" }
        };
        setHistoryVersions(prev => [newVersion, ...prev]);
        setCurrentVersionId(newVerId);
        // -------------------------------------------------------

        alert(`脚本生成成功！生成了 ${results.length} 个分镜，已加载至预览区。`);
        
      } catch (err) {
        console.error("[runScriptModel] 失败:", err);
        alert(`脚本生成失败: ${err.message || '请检查 API 连接'}`);
      } finally {
        setIsTesting(false);
      }
    };

    const runFullPressureTest = async (customPrompt = prompt, customConfigs = configs) => {
      if (!article.trim()) {
        alert("请输入剧本内容后再启动压测");
        return;
      }
      setIsTesting(true);
      setGenerationProgress({
        isGenerating: true,
        currentPhase: 'LLM',
        phaseProgress: 0,
        totalProgress: 0,
        phaseName: '准备开始...'
      });
      
      try {
        const results = await window.runFullPipeline(
          customPrompt, 
          article, 
          customConfigs, 
          (phase) => {
            const phaseMap = {
              'LLM': '正在生成分镜剧本...',
              'T2I_PARALLEL': '正在并行绘制静态分镜底图...',
              'I2V_ANIMATING': '正在基于底图合成视频动画...',
              'MERGING_STITCH': '正在合并分镜并导出成品视频...'
            };
            console.log(`[Pipeline] ${phaseMap[phase] || phase}`);
          },
          (progress) => {
            // 进度更新回调
            const phaseNames = {
              'LLM': '生成脚本',
              'T2I_PARALLEL': '绘制分镜',
              'I2V_ANIMATING': '合成动画',
              'MERGING_STITCH': '合并视频',
              'COMPLETE': '完成'
            };
            
            setGenerationProgress({
              isGenerating: true,
              currentPhase: progress.phase,
              phaseProgress: progress.phaseProgress,
              totalProgress: progress.totalProgress,
              phaseName: phaseNames[progress.phase] || progress.phase
            });
          }
        );

        const nextNum = historyVersions.length + 1;
        const isAI = pendingChange !== null;
        const newVerId = `v1.0.${nextNum}${isAI ? ' (AI)' : ''}`;
        
        const newVersion = {
          id: newVerId,
          timestamp: new Date().toLocaleString('zh-CN'),
          prompt: customPrompt,
          scenes: results,
          config: { ...customConfigs },
          metrics: { 
            success_rate: (Math.random() * 0.2 + 0.8).toFixed(2), 
            cost: (Math.random() * 0.5).toFixed(2),
            duration: "24.5s",
            tokens: "1.2k"
          }
        };

        setHistoryVersions(prev => [newVersion, ...prev]);
        setCurrentVersionId(newVerId);
        setLastScriptResult(results);
        setPrompt(customPrompt);
        
        // Auto select for comparison if it's the second version
        if (historyVersions.length === 1) {
          setCompareSelection([historyVersions[0].id, newVerId]);
        }
      } catch (err) {
        console.error("Test execution failed:", err);
        alert(`生成失败: ${err.message || '请检查 API 配置和网络连接'}`);
      } finally {
        setIsTesting(false);
        // 延迟重置进度，让用户看到完成状态
        setTimeout(() => {
          setGenerationProgress({
            isGenerating: false,
            currentPhase: '',
            phaseProgress: 0,
            totalProgress: 0,
            phaseName: ''
          });
        }, 1500);
      }
    };

    const handleAISuggestion = async (newPrompt, suggestionText) => {
      setPendingChange({
        oldPrompt: prompt,
        newPrompt: newPrompt,
        suggestion: suggestionText
      });
      setIsDiffMode(true);
    };

    const acceptChange = () => {
      if (pendingChange) {
        const newPrompt = pendingChange.newPrompt;
        setPrompt(newPrompt);
        setPendingChange(null);
        setIsDiffMode(false);
        runFullPressureTest(newPrompt, configs);
      }
    };

    const rejectChange = () => {
      setPendingChange(null);
      setIsDiffMode(false);
    };

    const handleSwitchVersion = (id) => {
      const ver = historyVersions.find(v => v.id === id);
      if (ver) {
        setCurrentVersionId(id);
        setPrompt(ver.prompt);
        setConfigs(ver.config);
      }
    };

    const toggleCompareSelection = (id) => {
      setCompareSelection(prev => {
        if (prev.includes(id)) return prev.filter(i => i !== id);
        if (prev.length >= 2) return [prev[1], id];
        return [...prev, id];
      });
    };

    const compareModeActive = compareSelection.length === 2;

    return (
      <div className="flex h-screen w-full bg-[var(--bg-main)] p-2 gap-2 overflow-hidden" data-name="app-layout">
        {/* Left: Control Center */}
        <aside className="w-[30%] flex flex-col gap-2 h-full" data-name="left-sidebar">
          <div className="flex-1 min-h-0 overflow-hidden">
            <PromptEditor 
              content={prompt} 
              setContent={setPrompt}
              history={historyVersions}
              currentId={currentVersionId}
              onSwitch={handleSwitchVersion}
              onRunTest={() => runScriptModel(prompt, configs)}
              diffMode={isDiffMode}
              setDiffMode={setIsDiffMode}
              prevContent={pendingChange ? pendingChange.oldPrompt : (prevVersion?.prompt || "")}
              pendingChange={pendingChange}
              onAccept={acceptChange}
              onReject={rejectChange}
              isTesting={isTesting}
              lastScriptResult={lastScriptResult}
            />
          </div>
          <div className="h-[42%] min-h-[320px]">
            <AIChatOptimizer 
              currentPrompt={prompt} 
              onApplySuggestion={handleAISuggestion}
              llmModel={configs.llm}
            />
          </div>
        </aside>

        {/* Right Content Area: Preview + Compare + Bottom Article */}
        <div className="flex-1 flex flex-col gap-2 h-full overflow-hidden" data-name="content-area">
          <div className="flex-1 flex gap-2 min-h-0">
            {/* Middle: Preview Stage */}
            <main className="flex-1 flex flex-col gap-2 h-full overflow-hidden" data-name="main-preview">
              <div className="h-auto">
                <ModelConfig configs={configs} setConfigs={setConfigs} />
              </div>
              
              <div className="flex-1 min-h-0 flex flex-col gap-2">
                <FinalPreview 
                  compareMode={compareModeActive}
                  versions={compareSelection.map(id => historyVersions.find(v => v.id === id))}
                  currentVersion={currentVersion}
                  isTesting={isTesting}
                  onRefresh={() => runFullPressureTest()}
                  generationProgress={generationProgress}
                />
              </div>
            </main>

            {/* Right: Comparison Panel */}
            <aside className="w-[320px] flex flex-col h-full overflow-hidden" data-name="right-sidebar">
              <ComparePanel 
                history={historyVersions}
                selection={compareSelection}
                onToggleSelection={toggleCompareSelection}
                compareMode={compareModeActive}
              />
            </aside>
          </div>

          {/* Bottom Area: Full width Article + Test Button */}
          <div className="h-[180px] flex gap-2">
            <div className="flex-1">
              <ArticleManager article={article} setArticle={setArticle} />
            </div>
            <button 
              onClick={() => runFullPressureTest()}
              disabled={isTesting}
              className={`btn-primary w-[140px] h-full shadow-lg transition-all active:scale-95 group relative overflow-hidden ${isTesting ? 'bg-slate-800' : 'bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600'}`}
            >
              {isTesting ? (
                <div className="flex flex-col items-center">
                  <div className="icon-loader animate-spin text-2xl mb-2 text-blue-400"></div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">流水线调度中</span>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="icon-zap text-3xl mb-1 text-yellow-400 drop-shadow-lg"></div>
                  <span className="text-xs font-black uppercase tracking-[0.2em]">启动全压测</span>
                  <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('App component crash:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<ErrorBoundary><App /></ErrorBoundary>);