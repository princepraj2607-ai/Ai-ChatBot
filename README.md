# Nexus AI — AI Chatbot

A modern AI workspace built with React and Google Gemini. Includes chat, image generation UI, Google sign-in, and a light-themed responsive interface.

## Features

- **AI Chat** — Streaming replies powered by Gemini 2.5 Flash
- **Google Sign-In** — Firebase Authentication
- **Image Generator** — Text-to-image UI (requires Gemini image API)
- **Voice input** — Browser speech recognition
- **File attachments** — Add context from local files
- **Chat history** — Saved per user in browser localStorage

## Tech Stack

- React 19 + Vite
- Firebase Auth (Google)
- Google Generative AI SDK

## Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/princepraj2607-ai/Ai-ChatBot.git
   cd Ai-ChatBot
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file (copy from `.env.example`):

   ```env
   VITE_GEMINI_API_KEY=your_google_ai_studio_api_key
   ```

   Get a key from [Google AI Studio](https://aistudio.google.com/app/apikey).

4. Enable **Google** sign-in in [Firebase Console](https://console.firebase.google.com) and add `localhost` to **Authorized domains**.

5. Run the dev server:

   ```bash
   npm run dev
   ```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

## Notes

- Run commands from this folder (`nexus-ai` / repo root), not the parent `nexus` directory.
- Subscription and dashboard usage stats are UI demos for portfolio presentation.
- Do not commit your `.env` file or API keys to GitHub.

## License

MIT — portfolio / educational use.
