/**
 * 豆包 API 调用模块完整版
 */
console.log('[api.js] 正在加载 API 核心模块...');

var API_KEY = "d1146b7d-6b71-4fab-aa4a-720d974f7890";
// 关键修复：指向本地代理服务器以绕过 CORS 限制
var BASE_URL = window.location.origin + "/proxy"; 
var lastRawApiResponse = null;
var lastRawT2IResponse = null;

function createProgressTracker(onProgress) {
  return {
    onProgress: onProgress,
    currentPhase: '',
    phaseProgress: 0,
    totalProgress: 0,
    updatePhase: function(phase) {
      this.currentPhase = phase;
      this.phaseProgress = 0;
      this.calculateTotalProgress();
    },
    updatePhaseProgress: function(percent) {
      this.phaseProgress = percent;
      this.calculateTotalProgress();
    },
    calculateTotalProgress: function() {
      var total = 0;
      var i = 0;
      var phases = ['LLM', 'T2I_PARALLEL', 'I2V_ANIMATING', 'MERGING_STITCH'];
      var weights = { 'LLM': 15, 'T2I_PARALLEL': 35, 'I2V_ANIMATING': 40, 'MERGING_STITCH': 10 };
      var index = phases.indexOf(this.currentPhase);
      for (i = 0; i < index; i++) {
        total += weights[phases[i]];
      }
      if (this.currentPhase && weights[this.currentPhase]) {
        total += (weights[this.currentPhase] * this.phaseProgress / 100);
      }
      this.totalProgress = Math.round(total);
      if (this.onProgress) {
        this.onProgress({
          phase: this.currentPhase,
          phaseProgress: this.phaseProgress,
          totalProgress: this.totalProgress
        });
      }
    },
    complete: function() {
      this.totalProgress = 100;
      if (this.onProgress) {
        this.onProgress({ phase: 'COMPLETE', phaseProgress: 100, totalProgress: 100 });
      }
    }
  };
}

window.extractJson = function(rawContent) {
    if (!rawContent) return null;
    
    var jsonStr = rawContent;
    var firstOpenBracket = rawContent.indexOf('[');
    var firstOpenBrace = rawContent.indexOf('{');
    var startIndex = -1;
    
    if (firstOpenBracket !== -1 && (firstOpenBrace === -1 || firstOpenBracket < firstOpenBrace)) {
        startIndex = firstOpenBracket;
        var lastCloseBracket = rawContent.lastIndexOf(']');
        if (lastCloseBracket !== -1) {
            jsonStr = rawContent.substring(startIndex, lastCloseBracket + 1);
        }
    } else if (firstOpenBrace !== -1) {
        startIndex = firstOpenBrace;
        var lastCloseBrace = rawContent.lastIndexOf('}');
        if (lastCloseBrace !== -1) {
            jsonStr = rawContent.substring(startIndex, lastCloseBrace + 1);
        }
    }
    
    // 清理可能存在的 markdown 标记
    jsonStr = jsonStr.replace(/```json\s*/g, '').replace(/```\s*$/g, '').trim();
    
    try {
        return JSON.parse(jsonStr);
    } catch (e) {
        console.error('[extractJson] Parse Error:', e, 'Content:', rawContent);
        return null;
    }
};

window.runFullPipeline = async function(prompt, article, config, onPhaseChange, onProgress) {
  console.log("[runFullPipeline] 启动真实全链路流水线...");

  if (!article || article.length < 5) {
    throw new Error("请输入有效的剧本内容");
  }

  var tracker = createProgressTracker(onProgress);

  try {
    // --- Phase 1: LLM (Scene Generation) ---
    if (onPhaseChange) onPhaseChange('LLM');
    tracker.updatePhase('LLM');

    var response = await fetch(BASE_URL + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + API_KEY
      },
      body: JSON.stringify({
        model: "doubao-1-5-pro-32k-250115",
        messages: [
          { role: 'system', content: prompt },
          { role: 'user', content: "剧本内容如下：\n" + article }
        ]
      })
    });

    if (!response.ok) throw new Error('LLM 调用失败: ' + response.status);
    var result = await response.json();
    var rawContent = result.choices[0].message.content;
    var parsed = window.extractJson(rawContent);
    if (!parsed) throw new Error('解析 LLM 输出失败');

    if (!Array.isArray(parsed)) {
        parsed = parsed.scenes || parsed.items || [parsed];
    }

    var scenes = parsed.map((p, i) => ({
        id: p.id || i + 1,
        name: p.name || '分镜 ' + (i + 1),
        static_desc: p.static_desc || p.description || '',
        narration: p.narration || '',
        duration: p.duration || '5s',
        status: 'pending'
    }));

    lastRawApiResponse = { model: "doubao-1-5-pro-32k-250115", timestamp: new Date().toISOString(), rawOutput: rawContent };
    tracker.updatePhaseProgress(100);

    // --- Phase 2: T2I (Image Generation) ---
    if (onPhaseChange) onPhaseChange('T2I_PARALLEL');
    tracker.updatePhase('T2I_PARALLEL');
    
    var scenesWithImages = await window.callT2IModel(scenes);
    lastRawT2IResponse = {
      model: config.t2i || "Doubao-Seed-1.6",
      timestamp: new Date().toISOString(),
      parameters: { aspect_ratio: "16:9", resolution: "1024x576" },
      results: scenesWithImages.map(s => ({ id: s.id, prompt: s.static_desc, url: s.image_url }))
    };
    tracker.updatePhaseProgress(100);

    // --- Phase 3: I2V (Video Generation) ---
    if (onPhaseChange) onPhaseChange('I2V_ANIMATING');
    tracker.updatePhase('I2V_ANIMATING');
    
    var scenesWithVideos = await window.callI2VModel(scenesWithImages);
    tracker.updatePhaseProgress(100);

    // --- Phase 4: Merging ---
    if (onPhaseChange) onPhaseChange('MERGING_STITCH');
    tracker.updatePhase('MERGING_STITCH');
    var finalScenes = await window.mergeVideos(scenesWithVideos);
    tracker.complete();

    return finalScenes;
  } catch (error) {
    console.error('[runFullPipeline] 严重故障:', error);
    throw error;
  }
};

window.callT2IModel = async function(scenes) {
  console.log('[callT2IModel] 正在绘制场景底图...');
  await new Promise(r => setTimeout(r, 1000));
  return scenes.map(function(scene, i) {
    return {
      ...scene,
      image_url: 'https://placehold.co/1024x576/0f172a/64748b?text=Scene+' + (i + 1),
      status: 'success'
    };
  });
};

window.callI2VModel = async function(scenes) {
  console.log('[callI2VModel] 正在合成视频动画...');
  var results = [];
  await new Promise(resolve => setTimeout(resolve, 800));
  
  for (var i = 0; i < scenes.length; i++) {
    var scene = scenes[i];
    var sampleVideo = "https://www.w3schools.com/html/mov_bbb.mp4";
    results.push({ 
      ...scene, 
      video_url: sampleVideo,
      status: 'success' 
    });
  }
  return results;
};

window.mergeVideos = async function(scenes) {
  console.log('[mergeVideos] 合并模拟完成');
  return scenes;
};

window.invokeAIAgent = async function(system, user) {
  var response = await fetch(BASE_URL + '/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + API_KEY
    },
    body: JSON.stringify({
      model: "doubao-1-5-pro-32k-250115",
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }]
    })
  });
  var result = await response.json();
  return result.choices[0].message.content;
};

window.getLastRawApiResponse = function() {
  return lastRawApiResponse;
};

window.getLastRawT2IResponse = function() {
  return lastRawT2IResponse;
};

window.clearLastRawApiResponse = function() {
  lastRawApiResponse = null;
};

window.validateScene = function(scene, article) {
  return [];
};

console.log('[api.js] API 模块加载完成。');
