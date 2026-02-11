function ArticleManager({ article, setArticle }) {
  try {
    return (
      <div className="glass-panel h-full flex flex-col" data-name="article-manager" data-file="components/ArticleManager.js">
        <div className="px-5 py-3.5 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="icon-file-text text-blue-400 text-lg"></div>
            <span className="font-black text-xs tracking-widest uppercase text-[#CBD5E1]">剧本输入区</span>
          </div>
          <div className="flex gap-4 items-center">
            <button className="text-[10px] font-black uppercase tracking-tighter text-slate-500 hover:text-white transition-colors flex items-center gap-1" onClick={() => setArticle('')}>
              <div className="icon-trash-2"></div> 清空
            </button>
            <div className="w-px h-3 bg-slate-800"></div>
            <button className="text-[10px] font-black uppercase tracking-tighter text-blue-500 hover:text-blue-400 transition-colors flex items-center gap-1">
              <div className="icon-file-up"></div> 导入剧本
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-hidden bg-slate-950/20">
          <textarea 
            className="w-full h-full bg-transparent p-6 text-sm text-[#E2E8F0] outline-none focus:bg-slate-900/10 transition-all custom-scrollbar resize-none leading-relaxed placeholder:text-slate-700"
            placeholder="请在此直接输入您的短视频剧本、文章原文或创意分镜脚本..."
            value={article}
            onChange={(e) => setArticle(e.target.value)}
          />
        </div>

        <div className="px-5 py-2 bg-slate-900/40 flex items-center justify-end text-[9px] text-slate-600 font-mono border-t border-slate-800/30">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">CHAR: <span className="text-slate-400">{article?.length || 0}</span></span>
            <span className="flex items-center gap-1.5">WORDS: <span className="text-slate-400">{(article?.trim().split(/\s+/).filter(x => x.length > 0).length || 0)}</span></span>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ArticleManager component error:', error);
    return null;
  }
}