# API 环境变量配置模板

使用前请确保在后端环境中配置以下密钥：

- `LLM_API_KEY`: 用于脚本生成（DeepSeek, GPT-4o, etc.）
- `T2I_API_KEY`: 用于底图生成（Flux, DALL-E 3, etc.）
- `I2V_API_KEY`: 用于视频合成（Kling, Luma, etc.）
- `DOUBAO_API_KEY`: 豆包系列模型统一密钥 (d1146b7d-6b71-4fab-aa4a-720d974f7890)

注意：前端演示环境下将通过 Mock 逻辑模拟 API 响应，并支持模拟错误代码调试。