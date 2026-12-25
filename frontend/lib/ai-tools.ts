import { AudioLines, Clapperboard, CodeXml, Film, Heart, Layers, Music, PanelsTopLeft, Sailboat } from "lucide-react";

export const chatGPT = ["ChatGPT", "https://chatgpt.com/", "chatgpt.svg"] as const;
export const claude = ["Claude", "https://claude.ai/", "claude.svg"] as const;
export const gemini = ["Gemini", "https://gemini.google.com/", "gemini.svg"] as const;
export const grok = ["Grok", "https://grok.com/", "grok.svg"] as const;
export const qwen = ["Qwen", "https://chat.qwen.ai/", "qwen.svg"] as const;

export const officeTools = [qwen, claude, chatGPT, gemini, grok] as const;

export const aiDevelopment = [
  ["Hugging Face", "https://huggingface.co/langtailor", "huggingface.svg"],
  ["Replicate", "https://replicate.com/", Layers, "#303642"],
  ["Cursor", "https://cursor.com/", CodeXml, "#344252"],
  ["v0", "https://v0.app/", PanelsTopLeft, "#161616"],
  ["Lovable", "https://lovable.dev/", Heart, "#da406b"],
] as const;

export const aiCreation = [
  ["ElevenLabs", "https://elevenlabs.io/", AudioLines, "#171717"],
  ["Midjourney", "https://www.midjourney.com/", Sailboat, "#2465ab"],
  ["Runway", "https://runwayml.com/", Clapperboard, "#673eb1"],
  ["HeyGen", "https://www.heygen.com/", Film, "#097b87"],
  ["Suno", "https://suno.com/", Music, "#dd5429"],
] as const;

export const aiToolGroups = [
  ["개발 · 모델", aiDevelopment],
  ["콘텐츠 제작", aiCreation],
] as const;
