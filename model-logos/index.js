// Match display names in results.json. A project or publisher can represent several models.
const entries = [
  // Generators
  ['LongCat-Video', 'Meituan', 'longcat-color.svg'],
  ['SkyReels-V2', 'Skywork AI', 'skywork-color.svg'],
  ['Helios', 'Peking University', 'helios.png'],
  ['LTX-2.5', 'Lightricks', 'lightricks.svg'],
  ['Cosmos-Predict2.5', 'NVIDIA', 'nvidia-color.svg'],
  ['MAGI-1', 'Sand AI', 'sand-ai.webp'],
  ['MiniMax-H3', 'MiniMax', 'minimax-color.svg'],
  ['FLUX 3 Video', 'Black Forest Labs', 'flux.svg'],
  ['Seedance 2.5', 'ByteDance', 'bytedance-color.svg'],
  ['Wan 3.0', 'Alibaba', 'wan.webp'],
  ['Omni', 'Google DeepMind', 'deepmind-color.svg'],
  ['Grok Imagine 1.5', 'xAI', 'grok.svg'],
  ['Kling 3.0', 'Kuaishou', 'kling-color.svg'],
  ['Veo 3.1 Fast', 'Google DeepMind', 'deepmind-color.svg'],
  ['Gen-4.5', 'Runway', 'runway.svg'],
  ['Sora 2', 'OpenAI', 'sora-color.svg'],
  // Judges and the separate generation detector
  ['PhyJudge-9B', 'PhyGround', 'phyground.png'],
  ['VideoCon-Physics', 'VideoPhy', 'videophy.webp'],
  ['VideoPhy-2', 'VideoPhy', 'videophy.webp'],
  ['Gemini 3.8 Flash', 'Google DeepMind', 'gemini-color.svg'],
  ['UnifiedReward 2.0', 'UnifiedReward', 'unified-reward.webp'],
  ['VideoAlign', 'Kling Team', 'kling-color.svg'],
  ['Qwen3-VL-8B', 'Alibaba', 'qwen-color.svg'],
  ['VideoScore2', 'TIGER-Lab', 'tiger.webp'],
  ['Qwen3.5-27B', 'Alibaba', 'qwen-color.svg'],
  ['HPSv3', 'Mizzen AI', 'mizzenai.webp'],
  ['VBench', 'Vchitect', 'vchitect.webp'],
  ['DeeptraceReward', 'Deeptrace Reward Bench', 'deeptrace.webp'],
]

export const modelLogos = Object.fromEntries(
  entries.map(([name, , file]) => [name, 'model-logos/' + file]),
)
export const modelMakers = Object.fromEntries(entries.map(([name, maker]) => [name, maker]))
