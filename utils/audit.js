/**
 * 自动化审计算法
 * @param {Object} scene - 分镜数据
 * @param {string} article - 文章原文
 * @returns {Array} 审计结果列表 [{type: 'ERROR'|'WARNING', message: ''}]
 */
const validateScene = (scene, article) => {
  const results = [];
  
  // 1. 时长审计
  const shotLength = parseFloat(scene.duration) || 0;
  if (shotLength > 10) {
    results.push({ type: 'ERROR', message: `时长超标（${shotLength}s > 10s）` });
  }

  // 2. 语速审计
  const narrationLength = scene.narration ? scene.narration.length : 0;
  if (narrationLength * 4 > shotLength && shotLength > 0) {
    results.push({ type: 'ERROR', message: '旁白过长，语速将超负荷' });
  }

  // 3. 模式决策审计
  const academicKeywords = ['公式', '数学', '图表', '原理', '数据', '理论', '逻辑'];
  const hasAcademic = article && academicKeywords.some(kw => article.includes(kw));
  if (hasAcademic && scene.type !== 'program') {
    results.push({ type: 'WARNING', message: '检测到专业知识点，建议 Prompt 强化程序生成决策' });
  }

  // 4. 描述质量审计
  const descLength = scene.static_desc ? scene.static_desc.length : 0;
  if (descLength < 100) {
    results.push({ type: 'WARNING', message: '静态描述过短，可能影响绘图精细度' });
  }

  return results;
};

// 导出到全局
if (typeof window !== 'undefined') {
  window.validateScene = validateScene;
}
