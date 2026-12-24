// src/scripts/ask.js — "Ask the system" live console (streams from /api/chat)
import { gsap, reduced } from './motion/core.js';
import { initVisuals, showVisual, VISUALS } from './ask-visuals.js';

let initialized = false;

/** Legacy card names (older model replies, saved-answer categories) → the evidence figure that backs them. */
const CHART_FOR_CARD = { metric: 'impact', alert: 'stack', experience: 'career', skills: 'stack', ai: 'agent' };
const pickChart = (v) => (VISUALS.includes(v) ? v : CHART_FOR_CARD[v] || null);

function fadeSwap(el, apply) {
  if (!el) return;
  gsap.to(el, { opacity: 0, duration: 0.18, onComplete: () => { apply(); gsap.to(el, { opacity: 1, duration: 0.4 }); } });
}

/** Screen readers hear the finished answer once, from a hidden status node, never token by token. */
function announce(text) { const sr = document.getElementById('ask-sr'); if (sr) sr.textContent = text || ''; }

async function streamAnswer(prompt, abort) {
  const out = document.getElementById('ai-response-text');
  const dots = document.getElementById('ai-dots');
  const status = document.getElementById('ask-status');
  let shown = '';
  if (dots) dots.hidden = false;
  if (out) out.textContent = '';
  try {
    const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt }), signal: abort.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let full = '', buf = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n'); buf = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const raw = line.slice(6).trim();
        if (raw === '[DONE]') {
          if (dots) dots.hidden = true;
          try {
            const parsed = JSON.parse(full);
            const chart = pickChart(parsed.chart) || pickChart(parsed.highlight_card);
            if (chart) showVisual(chart);
            if (typeof parsed.text === 'string' && parsed.text && out) { out.textContent = parsed.text; shown = parsed.text; }
            announce(shown);
            if (status) status.textContent = '';
            return { ok: true };
          } catch { return { ok: shown.length > 0 }; }
        }
        try {
          const { delta, error } = JSON.parse(raw);
          if (error) throw new Error(error);
          if (delta) {
            full += delta;
            const m = full.match(/"text"\s*:\s*"((?:[^"\\]|\\.)*)/); // partial match: stream as it arrives
            if (m) {
              const txt = m[1].replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
              if (txt !== shown && out) { shown = txt; out.textContent = txt; }
            }
          }
        } catch (e) { if (!(e instanceof SyntaxError)) throw e; }
      }
    }
  } catch (err) {
    if (err.name === 'AbortError') return { ok: false, aborted: true };
    if (dots) dots.hidden = true;
    if (status) status.textContent = 'SIGNAL LOST — TRY AGAIN';
    return { ok: false, error: err };
  }
  return { ok: shown.length > 0 };
}

// Canned answers (verified facts only) so the console never dead-ends when the model is offline.
const CANNED = {
  'How did you use Azure OpenAI in production?': { card: 'metric', text: 'Azure OpenAI runs inside Dynamics 365 procurement: it classifies inbound documents, matches them to purchase orders and routes approvals. Manual order-processing time fell 68% and the forecasting agents lifted accuracy 13%.' },
  'What is your Microsoft Dynamics 365 expertise?': { card: 'experience', text: 'I led the full IBM AS400 → Dynamics 365 migration for Kohl & Frisch, Canada\'s national pharmaceutical distributor: an 18-month program, a 45-person team, 30% lower operating cost, and no shipments stopped at cut-over.' },
  'Tell me about the $2.4M cost reduction you drove': { card: 'metric', text: 'The $2.4M is operational cost removed at Kohl & Frisch across three programs taken together: a formulary program, a missed-shipment program and a lead-time program. It is the combined figure for all three, not the result of any one of them.' },
  'How do you build agents in Copilot Studio?': { card: 'stack', text: 'I start from the data model and the permissions, then build the agent in Copilot Studio on top of them. Each agent is grounded in governed sources such as SharePoint, Dataverse and Microsoft Fabric, and acts through narrow Power Automate actions with confirmation before any write. I publish to Microsoft Teams and Microsoft 365 Copilot; one of these agents handles 90% of tier-1 IT queries for 2,400 staff.' },
  'What results have you driven at Kohl & Frisch?': { card: 'metric', text: 'Seven distribution centres on one ERP and WMS, 99.7% pick accuracy, +15% throughput, −5% labour cost per order, 16 processes automated end-to-end by agents, and $2.4M in operational savings.' },
};
let online = null;
let qaPromise = null;
/** Upstream Q&A (saved answers). Loaded only when needed so it stays out of the main bundle. */
function loadQa() {
  if (!qaPromise) qaPromise = import('../content/agent-qa.json').then((m) => (m.default || m).questions || []).catch(() => []);
  return qaPromise;
}
const STOP = new Set(['the', 'a', 'an', 'you', 'your', 'me', 'my', 'what', 'how', 'did', 'do', 'does', 'is', 'are', 'about', 'tell', 'with', 'for', 'and', 'or', 'of', 'in', 'on', 'to', 'at', 'have', 'has', 'can', 'describe', 'time', 'when']);
const tokens = (s) => s.toLowerCase().replace(/[^a-z0-9$% ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
async function bestQa(prompt) {
  const qa = await loadQa();
  const q = new Set(tokens(prompt));
  let best = null, bestScore = 0;
  for (const item of qa) {
    const kws = (item.keywords || []).map((k) => k.toLowerCase());
    const qt = tokens(item.question || '');
    let score = 0, hits = 0;
    for (const w of q) { if (kws.includes(w)) { score += 2; hits++; } else if (qt.includes(w)) { score += 1; hits++; } }
    if (hits >= 2 && score > bestScore) { bestScore = score; best = item; }   // one shared word is not a match
  }
  return bestScore >= 3 ? best : null;
}
const CARD_FOR = { microsoft: 'stack', behavioral: 'experience', domain: 'experience', 'agent-engineering': 'ai', 'agent-security': 'ai', 'ai-engineering': 'ai', 'how-to-ai': 'ai', research: 'ai' };

async function checkHealth() {
  try {
    const r = await fetch('/api/chat', { method: 'GET', cache: 'no-store' });
    const j = r.ok ? await r.json() : { ok: false };
    online = !!j.ok;
  } catch { online = false; }
  setHealth(online);
}
function setHealth(isOnline) {
  online = isOnline;
  const el = document.getElementById('ask-health'); const txt = document.getElementById('ask-health-text');
  if (el) el.dataset.state = isOnline ? 'live' : 'offline';
  if (txt) txt.textContent = isOnline ? 'Live' : 'Offline · saved answers';
}

export function initAsk() {
  const root = document.getElementById('ask-bento');
  if (!root || initialized) return;
  initialized = true;
  initVisuals();
  checkHealth();

  const input = document.getElementById('ask-input');
  const send = document.getElementById('ask-send');
  const status = document.getElementById('ask-status');
  const promptEl = document.getElementById('ai-prompt-text');
  const dots = document.getElementById('ai-dots');
  const out = document.getElementById('ai-response-text');
  let current = null;

  input?.addEventListener('input', () => { if (send) send.disabled = !input.value.trim(); });
  let touched = false;
  document.querySelectorAll('.ask-chip, .ask-more-btn').forEach((chip) => chip.addEventListener('click', () => {
    const p = chip.dataset.prompt; if (!p) return;
    touched = true; chip.classList.add('is-asked'); demoText = false;
    if (input) input.value = p; if (send) send.disabled = false; ask(p);
  }));
  let demoText = false;                                   // true while the input holds the auto-typed sample
  input?.addEventListener('focus', () => {
    touched = true;
    if (demoText) { input.value = ''; demoText = false; if (send) send.disabled = true; }   // never leave a half-typed sample behind
    else input.select();
  });
  send?.addEventListener('click', () => { const p = input?.value.trim(); if (p) ask(p); });
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { const p = input.value.trim(); if (p) { e.preventDefault(); ask(p); } }
  });

  // First time the console is mostly on screen and nobody has touched it: type one question and show its saved answer
  // (never the live model, so a page view costs nothing). Reduced motion: the answer just appears.
  const consoleEl = document.querySelector('#ask .console');
  if (consoleEl && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      setTimeout(() => { if (!touched) demo(); }, 1100);
    }, { threshold: 0.55 });
    io.observe(consoleEl);
  }
  async function demo() {
    const prompt = 'What results have you driven at Kohl & Frisch?'; const canned = CANNED[prompt]; if (!canned || !input) return;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    demoText = true;
    if (!reducedMotion) for (let i = 1; i <= prompt.length; i++) { if (touched) return; input.value = prompt.slice(0, i); await new Promise((r) => setTimeout(r, 22)); }
    if (touched) { return; }
    input.value = prompt; if (send) send.disabled = false;
    if (promptEl) fadeSwap(promptEl, () => { promptEl.textContent = prompt; });
    showVisual(pickChart(canned.card));
    fadeSwap(document.getElementById('ai-response-text'), () => { document.getElementById('ai-response-text').textContent = canned.text; });
    if (status) status.textContent = phone() ? 'SAMPLE ANSWER BELOW · ASK YOUR OWN HERE' : 'SAMPLE ANSWER · ASK YOUR OWN ABOVE';
    document.querySelector('.ask-chip[data-prompt="' + prompt.replace(/"/g, '\\"') + '"]')?.classList.add('is-asked');
  }

  const phone = () => window.innerWidth < 900;
  function showSaved(canned, label) {
    showVisual(pickChart(canned.card));
    fadeSwap(out, () => { out.textContent = canned.text; });
    announce(canned.text);
    if (status) status.textContent = label;
  }
  async function ask(prompt) {
    if (current) current.abort();
    const ctrl = new AbortController(); current = ctrl;      // each question owns its controller, so a superseded one can never write
    const mine = () => current === ctrl;
    if (status) status.textContent = 'PROCESSING…';
    announce('');
    if (promptEl) fadeSwap(promptEl, () => { promptEl.textContent = prompt; });
    if (phone()) {                                           // phones: the answer is far below the input, and the keyboard covers it
      input?.blur();
      document.getElementById('card-ai')?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    }
    const exact = CANNED[prompt];
    const near = exact ? null : await bestQa(prompt);
    if (!mine()) return;
    const canned = exact || (near ? { card: CARD_FOR[near.category] || 'ai', text: near.text, from: near.question } : null);
    const savedLabel = (why) => (canned?.from ? `${why} · CLOSEST SAVED ANSWER: “${canned.from}”` : why);
    if (online === false) {
      if (dots) dots.hidden = true;
      if (canned) showSaved(canned, savedLabel('SAVED ANSWER · ILLUMI IS OFFLINE'));
      else {
        const msg = 'Illumi is offline right now and has no saved answer for that one. Try a prompt above, or ask about agents, Fabric, Power Platform, Copilot Studio, ERP, WMS, security or leadership.';
        fadeSwap(out, () => { out.textContent = msg; }); announce(msg);
        if (status) status.textContent = 'NO SAVED ANSWER';
      }
      current = null;
      return;
    }
    const r = await streamAnswer(prompt, ctrl);
    if (!mine()) return;                                     // a newer question took over: leave its status, dots and text alone
    current = null;
    if (dots) dots.hidden = true;
    if (!r?.ok) {
      setHealth(false);                                      // the badge must not keep saying Live after a failed request
      if (canned) showSaved(canned, savedLabel('LIVE MODEL UNAVAILABLE'));
      else {
        const msg = 'The live model is unreachable right now. Try one of the prompts above for a saved answer.';
        if (out) out.textContent = msg; announce(msg);
        if (status) status.textContent = 'SIGNAL LOST — TRY AGAIN';
      }
    } else if (status && status.textContent === 'PROCESSING…') status.textContent = '';
  }
}
