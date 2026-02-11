function ModelConfig({ configs, setConfigs }) {
  try {
    const handleChange = (type, value) => {
      setConfigs(prev => ({ ...prev, [type]: value }));
    };

    const models = {
      llm: ["Doubao-1.5-Pro", "DeepSeek", "GPT-4o", "Claude 3.5"],
      t2i: ["Doubao-Seed-1.6", "Gemini 2.5 Flash", "DALL-E 3", "Flux.1"],
      i2v: ["Doubao-Seedance-Lite", "Kling", "Luma", "Runway"]
    };

    return (
      <div className="glass-panel p-4" data-name="model-config" data-file="components/ModelConfig.js">
        <div className="flex items-center gap-2 mb-4">
          <div className="icon-settings-2 text-blue-400"></div>
          <h2 className="text-sm font-bold">模型链路配置区</h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">脚本模型 (LLM)</label>
            <select 
              className="select-dark"
              value={configs.llm}
              onChange={(e) => handleChange('llm', e.target.value)}
            >
              {models.llm.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">绘图模型 (T2I)</label>
            <select 
              className="select-dark"
              value={configs.t2i}
              onChange={(e) => handleChange('t2i', e.target.value)}
            >
              {models.t2i.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">动态模型 (I2V)</label>
            <select 
              className="select-dark"
              value={configs.i2v}
              onChange={(e) => handleChange('i2v', e.target.value)}
            >
              {models.i2v.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ModelConfig component error:', error);
    return null;
  }
}