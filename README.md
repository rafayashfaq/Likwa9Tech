# Likva9 Cold-Calling AI Voice Agent (Grok API)

A fully functional, live-deployable cold-calling AI voice agent built for the **Likva9 Technical Assessment**. The agent engages in natural, human-like sales conversations with graceful objection handling, powered by **xAI Grok API** and browser Web Speech APIs.

---

## Technical Assessment Summary

- **Candidate**: Rafay
- **Project**: Cold-calling AI Voice Agent
- **LLM Engine**: xAI Grok API (`grok-2-1212` / `grok-beta`)
- **Voice Engine**: Browser Speech Recognition (STT) + Web Speech Synthesis (TTS)
- **Submission Email**: contact@likva9.tech
- **Deadline**: 25 August 2026

---

## Features

- **Grok AI Intelligence**: Connected to xAI's Grok API (`https://api.x.ai/v1`) for fast, natural conversational responses.
- **Natural Cold-Calling Persona**: Alex Rivera, SDR at CloudFlow (B2B Workflow Automation SaaS).
- **Graceful Objection Handling Matrix**: Includes dedicated handling logic for 8+ key objections:
  - *"Not interested"*
  - *"Bad time / Busy"*
  - *"Just send me an email"*
  - *"Too expensive / No budget"*
  - *"Already using competitor (Zapier/Make)"*
  - *"Is this AI?"*
  - *"Who gave you my number?"*
  - *"Take me off your list"*
- **1-Click Objection Testing Suite**: Interactive toolbar for Likva9 evaluators to trigger objection scenarios with one click during live calls.
- **Live Call Transcript**: Streamed speech display with timestamping, role badges, copy-to-clipboard, and text file export.
- **Dynamic Waveform Visualizer**: Real-time canvas audio visualizer reflecting mic activity and voice agent speech.
- **Zero-Downtime Deployment**: Configured with a server-side route handler and client API key setting drawer, with fallback engine support.

---

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                   Likva9 Web App UI                      │
│                                                          │
│   ┌─────────────────────┐      ┌─────────────────────┐   │
│   │ Web Speech STT      │      │ Web Speech TTS      │   │
│   │ (SpeechRecognition) │      │ (SpeechSynthesis)   │   │
│   └──────────┬──────────┘      └──────────▲──────────┘   │
└──────────────┼────────────────────────────┼──────────────┘
               │ User Speech Transcript     │ Agent Voice
               ▼                            │
┌───────────────────────────────────────────┴──────────────┐
│                    Next.js Backend                       │
│                 POST /api/grok Route                     │
│  - Reads GROK_API_KEY / XAI_API_KEY                      │
│  - Connects to xAI API: https://api.x.ai/v1              │
│  - System Prompt: Alex Rivera SDR Persona & Objections   │
└──────────────────────────────────────────────────────────┘
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- An xAI Grok API key (optional for basic simulation mode)

### Installation & Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env.local

# 3. Add your xAI Grok API Key to .env.local
GROK_API_KEY=xai-your-api-key-here

# 4. Start local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Click **Start Cold Call with Alex**, allow microphone access, and start conversing or click the objection buttons to test responses.

---

## Deployment (Vercel)

1. Push your code to a GitHub repository.
2. Import the project in [Vercel](https://vercel.com/new).
3. Add the Environment Variable:
   - `GROK_API_KEY` = your xAI Grok API key
4. Deploy the application.
5. Submit your live Vercel URL to **contact@likva9.tech**.

---

## Evaluation Criteria Alignment

| Evaluation Criterion | Implementation Details |
| -------------------- | ---------------------- |
| **Functionality** | Complete call lifecycle (connect, microphone listen, Grok reasoning, speak aloud, end call, reset). |
| **Conversational Quality** | Expert SDR persona prompt tailored for natural spoken English responses. |
| **Objection Handling** | Dedicated objection handling matrix covering 8+ objection categories with 1-click test suite. |
| **Fluidity of Speech** | Web Speech synthesis with rate tuning, voice selection, and dynamic wave visualizer. |
| **User Experience** | Modern dark glassmorphic interface, status indicators, and exportable transcript. |
| **Technical Implementation** | Server-side API key protection, Grok REST route handler, TypeScript safety. |

---

## License

MIT
