const API_URL = "https://klaus63-qwen-2-5.hf.space/chat";
const HEALTH_URL = "https://klaus63-qwen-2-5.hf.space/";

const messagesEl = document.getElementById('messages');
const inputEl = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const wakeScreen = document.getElementById('wake-screen');
const wakeBar = document.getElementById('wake-bar');
const wakeStatus = document.getElementById('wake-status');
const wakeTitle = document.getElementById('wake-title');
const wakeError = document.getElementById('wake-error');
const retryBtn = document.getElementById('retry-btn');

// Session memory
let conversationHistory = [];
let hasMessages = false;
let waking = false;

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ── WAKE UP ──────────────────────────────────────────────
function setStep(n) {
  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById('s' + i);
    el.classList.remove('active', 'done');
    if (i < n) el.classList.add('done');
    else if (i === n) el.classList.add('active');
  }
  wakeBar.style.width = ((n - 1) / 3 * 85) + '%';
}

async function startWakeUp() {
  if (waking) return;
  waking = true;
  wakeError.style.display = 'none';
  retryBtn.style.display = 'none';
  wakeBar.style.width = '0%';

  setStep(1); wakeStatus.textContent = 'Connecting to Hugging Face...';
  await sleep(600);
  setStep(2); wakeStatus.textContent = 'Starting container...';

  let connected = false;
  for (let i = 0; i < 15; i++) {
    try {
      const res = await fetch(HEALTH_URL);
      if (res.ok) { connected = true; break; }
    } catch(e) {}
    if (i === 1) { setStep(3); wakeStatus.textContent = 'Loading model weights...'; }
    if (i === 5) wakeStatus.textContent = 'Still waking up...';
    if (i === 9) wakeStatus.textContent = 'Almost there...';
    await sleep(6000);
  }

  waking = false;

  if (!connected) {
    wakeError.style.display = 'block';
    wakeError.textContent = 'Could not reach the Space. Check your HF logs or try again.';
    retryBtn.style.display = 'block';
    wakeStatus.textContent = '';
    return;
  }

  setStep(4);
  wakeBar.style.width = '100%';
  wakeTitle.textContent = 'Qwen is ready';
  wakeStatus.textContent = 'Unlocking chat...';
  await sleep(600);
  wakeScreen.classList.add('hidden');
  inputEl.disabled = false;
  sendBtn.disabled = false;
  inputEl.focus();
}

// ── INPUT HANDLERS ────────────────────────────────────────
inputEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});
inputEl.addEventListener('input', () => {
  inputEl.style.height = 'auto';
  inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
});

function sendSuggestion(text) { inputEl.value = text; sendMessage(); }

// ── CHAT HELPERS ──────────────────────────────────────────
function clearEmpty() {
  if (!hasMessages) {
    const e = document.getElementById('empty-state');
    if (e) e.remove();
    hasMessages = true;
  }
}

function clearChat() {
  conversationHistory = [];
  hasMessages = false;
  messagesEl.innerHTML = `
    <div id="empty-state">
      <div class="big-label">Ask me anything</div>
      <p>Powered by your self-hosted Qwen 2.5 1.5B model</p>
      <div class="suggestions">
        <button class="suggestion-btn" onclick="sendSuggestion('What is machine learning?')">What is machine learning?</button>
        <button class="suggestion-btn" onclick="sendSuggestion('Write a short poem about Budapest')">Poem about Budapest</button>
        <button class="suggestion-btn" onclick="sendSuggestion('Explain black holes simply')">Explain black holes</button>
        <button class="suggestion-btn" onclick="sendSuggestion('Give me 3 startup ideas')">Startup ideas</button>
      </div>
    </div>`;
}

function addMessage(role, text) {
  clearEmpty();
  const div = document.createElement('div');
  div.className = 'msg ' + role;
  const label = document.createElement('div');
  label.className = 'msg-label';
  label.textContent = role === 'user' ? 'You' : 'Qwen';
  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';
  bubble.textContent = text;
  div.appendChild(label);
  div.appendChild(bubble);
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function addTyping() {
  clearEmpty();
  const div = document.createElement('div');
  div.className = 'msg assistant';
  div.id = 'typing-indicator';
  const label = document.createElement('div');
  label.className = 'msg-label';
  label.textContent = 'Qwen';
  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble typing-bubble';
  bubble.innerHTML = '<span></span><span></span><span></span>';
  div.appendChild(label);
  div.appendChild(bubble);
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function removeTyping() {
  const t = document.getElementById('typing-indicator');
  if (t) t.remove();
}

// ── SEND MESSAGE ──────────────────────────────────────────
async function sendMessage() {
  const text = inputEl.value.trim();
  if (!text) return;
  inputEl.value = '';
  inputEl.style.height = 'auto';
  sendBtn.disabled = true;
  inputEl.disabled = true;

  conversationHistory.push({ role: 'user', content: text });
  addMessage('user', text);
  addTyping();

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: conversationHistory, max_tokens: 300 })
    });
    const data = await res.json();
    removeTyping();
    const reply = data.response || 'Something went wrong.';
    conversationHistory.push({ role: 'assistant', content: reply });
    addMessage('assistant', reply);
  } catch(e) {
    removeTyping();
    conversationHistory.pop();
    addMessage('assistant', 'Request failed. The Space may be sleeping — refresh to wake it again.');
  }

  sendBtn.disabled = false;
  inputEl.disabled = false;
  inputEl.focus();
}

// ── INIT ──────────────────────────────────────────────────
startWakeUp();
