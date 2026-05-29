import { GoogleGenerativeAI } from '@google/generative-ai';

const MODEL = 'gemini-2.5-flash';

function toGeminiHistory(messages) {
  const history = [];
  for (const msg of messages) {
    const role = msg.sender === 'user' ? 'user' : 'model';
    if (history.length === 0 && role === 'model') continue;
    const last = history[history.length - 1];
    if (last?.role === role) {
      last.parts[0].text += `\n${msg.text}`;
    } else {
      history.push({ role, parts: [{ text: msg.text }] });
    }
  }
  return history;
}

function getGenAI() {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error('Missing VITE_GEMINI_API_KEY. Add it to your .env file.');
  return new GoogleGenerativeAI(apiKey);
}

export async function getGeminiReply(messages, userText, customInstructions) {
  const genAI = getGenAI();
  let systemInstruction = 'You are Nexus AI, a helpful, friendly, and smart AI assistant. Give clear, concise answers.';
  if (customInstructions?.trim()) {
    systemInstruction += `\n\nUser custom instructions:\n${customInstructions.trim()}`;
  }
  const model = genAI.getGenerativeModel({ model: MODEL, systemInstruction });
  const history = toGeminiHistory(messages);
  const chat = model.startChat({ history });
  const result = await chat.sendMessage(userText);
  return result.response.text();
}

export async function getGeminiReplyStream(messages, userText, customInstructions, onChunk) {
  const genAI = getGenAI();
  let systemInstruction = 'You are Nexus AI, a helpful, friendly, and smart AI assistant. Give clear, concise answers.';
  if (customInstructions?.trim()) {
    systemInstruction += `\n\nUser custom instructions:\n${customInstructions.trim()}`;
  }
  const model = genAI.getGenerativeModel({ model: MODEL, systemInstruction });
  const history = toGeminiHistory(messages);
  const chat = model.startChat({ history });
  const result = await chat.sendMessageStream(userText);
  let fullText = '';
  for await (const chunk of result.stream) {
    const text = chunk.text();
    fullText += text;
    onChunk(text);
  }
  return fullText;
}

export async function getGeminiImage(prompt) {
  try {
    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-preview-image-generation' });
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
    });
    const parts = result.response.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch {
    return null;
  }
}
