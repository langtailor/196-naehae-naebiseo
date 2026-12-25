export const chatGPT = ["ChatGPT", "https://chatgpt.com/", "chatgpt.svg"] as const;
export const claude = ["Claude", "https://claude.ai/", "claude.svg"] as const;
export const gemini = ["Gemini", "https://gemini.google.com/", "gemini.svg"] as const;
export const grok = ["Grok", "https://grok.com/", "grok.svg"] as const;
const qwen = ["Qwen", "https://chat.qwen.ai/", "qwen.svg"] as const;

export const officeTools = [qwen, claude, chatGPT, gemini, grok] as const;

export const aiChatTools = [chatGPT, claude, gemini, grok] as const;

export const aiExtensions = [
  ["Hugging Face", "https://huggingface.co/langtailor", "huggingface.svg"],
  ["Higgsfield", "https://higgsfield.ai/", "higgsfield.png"],
  ["Ollama", "https://ollama.com/", "ollama.svg"],
] as const;

export const aiTools = [...aiChatTools, ...aiExtensions] as const;
