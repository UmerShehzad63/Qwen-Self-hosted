# Qwen 2.5 Chat UI

A clean, minimal chat interface for your self-hosted Qwen 2.5 1.5B model on Hugging Face Spaces.

## Project Structure

```
qwen-chat/
├── index.html        # Main HTML structure
├── css/
│   └── style.css     # All styles (dark glassmorphism theme)
├── js/
│   └── chat.js       # Chat logic, wake-up, session memory
└── README.md
```

## Features

- Wake-up screen that pings your HF Space on load
- Session memory — Qwen remembers the full conversation
- Clear chat button to reset memory
- Typing indicator while waiting for response
- Suggestion buttons for quick prompts
- Dark glassmorphism UI
- Keyboard shortcut: Enter to send, Shift+Enter for new line

## Setup

1. Make sure your HF Space is running at `https://klaus63-qwen-2-5.hf.space`
2. Open `index.html` in any browser — no server needed
3. Wait for the wake-up screen to connect
4. Start chatting

## Changing the API URL

If you rename your HF Space, update these two lines at the top of `js/chat.js`:

```javascript
const API_URL = "https://YOUR-USERNAME-YOUR-SPACE.hf.space/chat";
const HEALTH_URL = "https://YOUR-USERNAME-YOUR-SPACE.hf.space/";
```

## Backend (HF Space)

The backend is a FastAPI app running Qwen 2.5 1.5B Instruct.

**API Endpoint:** `POST /chat`

**Request body:**
```json
{
  "messages": [
    { "role": "user", "content": "Hello!" },
    { "role": "assistant", "content": "Hi! How can I help?" },
    { "role": "user", "content": "What is AI?" }
  ],
  "max_tokens": 200
}
```

**Response:**
```json
{
  "response": "Artificial intelligence is..."
}
```

## Notes

- Free CPU tier = ~6-10 sec response time with Qwen 1.5B
- Space sleeps after 48hrs of inactivity — wake screen handles reconnection
- Session memory is in-browser only — refreshing the page resets it
