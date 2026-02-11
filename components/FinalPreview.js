function FinalPreview({ compareMode, versions, currentVersion, isTesting, onRefresh, generationProgress }) {
  try {
      const [isPlaying, setIsPlaying] = React.useState(false);
      const [videoError, setVideoError] = React.useState(null);
      const videoRefA = React.useRef(null);
      const videoRefB = React.useRef(null);
      
      // 进度条显示逻辑
      const showProgress = generationProgress && generationProgress.isGenerating;
  
      const togglePlay = async () => {
        const state = !isPlaying;
        setIsPlaying(state);
        setVideoError(null);
      
      const playVideo = async (ref) => {
        if (ref.current && document.body.contains(ref.current)) {
          try {
            if (state) {
              await ref.current.play();
            } else {
              ref.current.pause();
            }
          } catch (err) {
            if (err.name !== 'AbortError') {
              console.error("Video playback error:", err);
            }
          }
        }
      };

      await Promise.all([playVideo(videoRefA), playVideo(videoRefB)]);
    };

    const handleDownload = (id) => {
      console.log(`Downloading assets for version: ${id}`);
    };

    const renderVideo = (ver, label, ref, side) => {
      const isReady = ver && ver.scenes && ver.scenes.length > 0;
      const firstScene = ver?.scenes?.[0];
      const videoUrl = firstScene?.video_url || null;
      const sceneStatus = firstScene?.status || 'pending';
      
      // 判断视频状态
      const isGenerating = sceneStatus === 'generating' || sceneStatus === 'pending';
      const isError = sceneStatus === 'error';
      const isSuccess = sceneStatus === 'success';
      
      return (
        <div className={`flex-1 flex flex-col relative bg-black group/vid ${side === 'left' ? 'border-r border-slate-800' : ''}`}>
           <div className="absolute top-4 left-4 z-20 flex flex-col gap-1.5">
             <div className={`px-2.5 py-1 rounded-md text-[10px] font-black text-white shadow-xl flex items-center gap-2 ${side === 'left' ? 'bg-blue-600' : side === 'center' ? 'bg-slate-800' : 'bg-indigo-600'}`}>
               <div className={`w-1.5 h-1.5 rounded-full bg-white ${isPlaying ? 'animate-pulse' : ''}`}></div>
               {label}: {ver?.id || 'NO DATA'}
             </div>
             {isReady && (
               <div className="bg-black/50 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/10 text-[9px] text-slate-300 font-mono flex items-center gap-2">
                 <div className="icon-cpu text-[10px]"></div> {ver.config.i2v} 引擎输出
               </div>
             )}
           </div>

           {isReady && (
             <div className="absolute top-4 right-4 z-20 opacity-0 group-hover/vid:opacity-100 transition-all duration-300 flex gap-2 translate-y-2 group-hover/vid:translate-y-0">
               <button 
                 onClick={() => handleDownload(ver.id)}
                 className="w-8 h-8 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 rounded-lg flex items-center justify-center text-white transition-all shadow-2xl"
                 title="导出全包"
               >
                 <div className="icon-download text-sm"></div>
               </button>
             </div>
           )}

            <div className="flex-1 flex items-center justify-center overflow-hidden">
              {!isReady ? (
                 <div className="text-center opacity-20">
                    <div className="icon-clapperboard text-5xl mb-4 mx-auto animate-pulse"></div>
                    <span className="text-[10px] uppercase font-black tracking-[0.3em] block">Waiting for Engine</span>
                 </div>
              ) : isGenerating ? (
                <div className="text-center">
                  <div className="icon-loader animate-spin text-blue-500 text-4xl mx-auto mb-2"></div>
                  <span className="text-[10px] uppercase font-black tracking-[0.2em] text-blue-400 block">生成中...</span>
                  <span className="text-[9px] text-slate-500 mt-1 block">请稍候</span>
                </div>
              ) : isError || videoError ? (
                <div className="text-center p-6">
                  <div className="icon-circle-alert text-red-500 text-4xl mx-auto mb-2"></div>
                  <span className="text-[10px] uppercase font-black tracking-[0.2em] text-red-400 block">
                    {videoError ? '视频加载失败' : '生成失败'}
                  </span>
                  <span className="text-[9px] text-slate-500 mt-1 block">
                    {videoError ? '请检查网络连接或尝试更换引擎' : '请检查 API 配置'}
                  </span>
                </div>
              ) : videoUrl ? (
                <video 
                  key={videoUrl}
                  ref={ref}
                  className="w-full h-full object-cover"
                  loop
                  muted
                  autoPlay
                  playsInline
                  preload="auto"
                  onError={(e) => {
                    console.error("Video load error:", e);
                    setVideoError(true);
                  }}
                >
                  <source src={videoUrl} type="video/mp4" />
                  您的浏览器不支持 HTML5 视频播放。
                </video>
              ) : (
                <div className="text-center opacity-40">
                  <div className="icon-video text-5xl mb-4 mx-auto"></div>
                  <span className="text-[10px] uppercase font-black tracking-[0.2em] block">暂无视频</span>
                </div>
              )}
            </div>
         </div>
      );
    };

    return (
      <div className="glass-panel flex-1 flex flex-col relative overflow-hidden group" data-name="final-preview">
        <div className="h-12 border-b border-slate-800 flex items-center justify-between px-5 bg-slate-900/90 backdrop-blur-md z-30">
          <div className="flex items-center gap-4">
            <div className={`p-1.5 rounded-lg ${compareMode ? 'bg-blue-600/20 text-blue-400' : 'bg-slate-800 text-slate-400'}`}>
              <div className={`icon-${compareMode ? 'columns' : 'clapperboard'} text-lg`}></div>
            </div>
            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-[#E2E8F0]">{compareMode ? '多版本同步压测对比' : '成品全片预览'}</h3>
              <div className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">Sync Mode: <span className={compareMode ? 'text-green-500' : 'text-blue-500'}>{compareMode ? 'ACTIVE' : 'STANDBY'}</span></div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {isTesting && (
              <div className="flex items-center gap-2.5 px-3 py-1 bg-blue-600/10 rounded-full border border-blue-500/20 text-[10px] text-blue-400 font-black animate-pulse">
                <div className="icon-loader animate-spin"></div>
                <span>RENDERING...</span>
              </div>
            )}
            <div className="flex items-center bg-slate-950/80 border border-slate-800 rounded-lg p-1 gap-1 shadow-inner">
               <button onClick={togglePlay} className="w-8 h-8 flex items-center justify-center rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-all">
                 <div className={`icon-${isPlaying ? 'pause' : 'play'} text-sm`}></div>
               </button>
               <div className="w-px h-4 bg-slate-800 mx-1"></div>
               <button onClick={onRefresh} className="w-8 h-8 flex items-center justify-center rounded-md text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition-all">
                 <div className="icon-refresh-cw text-xs"></div>
               </button>
            </div>
          </div>
        </div>

        <div className="flex-1 flex min-h-0 bg-black">
          {compareMode ? (
            <React.Fragment>
              {renderVideo(versions[0], "WINDOW A", videoRefA, 'left')}
              {renderVideo(versions[1], "WINDOW B", videoRefB, 'right')}
            </React.Fragment>
          ) : (
            renderVideo(currentVersion, "MAIN VIEW", videoRefA, 'center')
          )}

          {!isPlaying && !isTesting && (
            <div 
              className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 cursor-pointer backdrop-blur-[1px]"
              onClick={togglePlay}
            >
              <div className="w-20 h-20 rounded-full bg-blue-600/90 flex items-center justify-center shadow-[0_0_50px_rgba(59,130,246,0.5)] transition-all hover:scale-110 hover:bg-blue-500 active:scale-95 group/play">
                 <div className="icon-circle-play text-4xl text-white ml-1 group-hover/play:scale-110 transition-transform"></div>
              </div>
            </div>
          )}
        </div>

        {/* 进度条 - 显示生成进度 */}
        {showProgress && (
          <div className="h-12 bg-slate-900/90 border-t border-slate-800 flex items-center px-4 gap-3">
            <div className="flex items-center gap-2 min-w-[100px]">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                {generationProgress.phaseName}
              </span>
            </div>
            
            <div className="flex-1 flex flex-col gap-1">
              {/* 总进度条 */}
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-500 transition-all duration-300 ease-out"
                  style={{ width: `${generationProgress.totalProgress}%` }}
                ></div>
              </div>
              
              {/* 当前阶段进度条 */}
              <div className="h-1 bg-slate-800/50 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-400/60 transition-all duration-300"
                  style={{ width: `${generationProgress.phaseProgress}%` }}
                ></div>
              </div>
            </div>
            
            <div className="min-w-[60px] text-right">
              <span className="text-[11px] font-mono text-slate-400">
                {generationProgress.totalProgress}%
              </span>
            </div>
          </div>
        )}
        
        {/* 默认时间轴（非生成状态） */}
        {!showProgress && (
          <div className="h-2 bg-slate-900 relative cursor-pointer group/timeline">
            <div className="absolute top-0 left-0 h-full w-1/3 bg-gradient-to-r from-blue-600 to-indigo-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]"></div>
            <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-2xl scale-0 group-hover/timeline:scale-100 transition-transform z-20 border-2 border-blue-600"></div>
            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover/timeline:opacity-100 transition-opacity"></div>
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('FinalPreview error:', error);
    return null;
  }
}