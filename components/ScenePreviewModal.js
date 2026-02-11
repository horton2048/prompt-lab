function ScenePreviewModal({ scene, onClose }) {
  try {
    const imageUrl = scene.image_url || null;
    const videoUrl = scene.video_url || null;
    
    // 显示状态判断
    const isGenerating = scene.status === 'generating' || scene.status === 'pending' || !videoUrl;
    const isError = scene.status === 'error';
    const isSuccess = scene.status === 'success';
    
    return (
      <div className="modal-overlay" onClick={onClose} data-name="scene-preview-modal" data-file="components/ScenePreviewModal.js">
        <div className="glass-panel w-full max-w-4xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
          <div className="px-6 py-4 bg-slate-800/80 flex justify-between items-center border-b border-slate-700">
            <div className="flex items-center gap-3">
              <span className="text-blue-400 font-mono">#{scene.id.toString().padStart(3, '0')}</span>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold">{scene.name}</h2>
                {scene.type === 'program' && <span className="text-[10px] bg-blue-600/30 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded uppercase font-bold">Code2V</span>}
              </div>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <div className="icon-x text-2xl"></div>
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-slate-900/50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs text-slate-500 uppercase tracking-wider font-bold">分镜旁白</label>
                  <p className="p-4 bg-slate-950/50 rounded-lg text-slate-300 leading-relaxed italic border border-slate-800">
                    "{scene.narration || '暂无旁白内容'}"
                  </p>
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs text-slate-500 uppercase tracking-wider font-bold">T2I 静态底图</label>
                  <div className="relative group rounded-lg overflow-hidden border border-slate-800">
                    <img src={imageUrl} alt="Scene Preview" className="w-full h-auto object-cover aspect-video" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <div className="icon-search text-white text-3xl"></div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs text-slate-500 uppercase tracking-wider font-bold">I2V 动态效果</label>
                  <div className="rounded-lg overflow-hidden border border-slate-800 bg-black aspect-video flex items-center justify-center relative">
                    {isGenerating ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="icon-loader animate-spin text-blue-500 text-3xl"></div>
                        <span className="text-xs text-slate-500">
                          {scene.i2v_status === 'processing' ? '正在合成视频...' : '等待生成...'}
                        </span>
                      </div>
                    ) : isError ? (
                      <div className="flex flex-col items-center gap-2 p-4">
                        <div className="icon-circle-alert text-red-500 text-3xl"></div>
                        <span className="text-xs text-red-400">视频生成失败</span>
                        <span className="text-[10px] text-slate-500">请检查 API 配置或网络连接</span>
                      </div>
                    ) : videoUrl ? (
                      <video 
                        className="w-full h-full object-cover" 
                        controls 
                        autoPlay 
                        loop
                        muted
                        playsInline
                      >
                        <source src={videoUrl} type="video/mp4" />
                        您的浏览器不支持视频播放
                      </video>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <div className="icon-video text-slate-600 text-3xl"></div>
                        <span className="text-xs text-slate-500">暂无视频</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-slate-500 uppercase tracking-wider font-bold">审计状态</label>
                  <div className={`p-4 rounded-lg border ${
                    scene.status === 'success' ? 'bg-green-500/10 border-green-500/30 text-green-400' :
                    scene.status === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-400' :
                    'bg-slate-800 border-slate-700 text-slate-400'
                  }`}>
                    <div className="flex items-center gap-2 mb-2 font-bold">
                      <div className={`icon-${scene.status === 'success' ? 'circle-check' : 'circle-alert'}`}></div>
                      <span>{scene.status === 'success' ? '通过' : '未通过'}</span>
                    </div>
                    {scene.audits?.map((a, i) => (
                      <div key={i} className="text-sm ml-6 mb-1 opacity-80">• {a.message}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 bg-slate-800/50 flex justify-end gap-3 border-t border-slate-700">
            <button className="btn-primary bg-slate-700 hover:bg-slate-600">
              <div className="icon-pencil"></div> 调整 Prompt
            </button>
            <button className="btn-primary">
              <div className="icon-download"></div> 导出当前分镜
            </button>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ScenePreviewModal component error:', error);
    return null;
  }
}