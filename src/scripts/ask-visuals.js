// src/scripts/ask-visuals.js — the evidence panel beside an Illumi answer (tabs, hover/tap/keyboard detail, filters).
// All content is static markup from AskVisuals.astro; this file only switches panels and toggles classes.
import { reduced } from './motion/core.js';

export const VISUALS = ['impact', 'career', 'stack', 'agent'];
let root = null;
let stepTimer = null;
let agentTouched = false;

function panel(id) { return root?.querySelector(`.viz-panel[data-panel="${id}"]`); }

function setDetail(p, title, body) {
  const d = p.querySelector('.viz-detail'); if (!d) return;
  d.querySelector('strong').textContent = title || '';
  d.querySelector('span').textContent = body || d.dataset.default || '';
}

function clearSelection(p) {
  p.classList.remove('has-on');
  p.querySelectorAll('.is-on, .is-rel').forEach((el) => { el.classList.remove('is-on', 'is-rel'); el.setAttribute('aria-pressed', 'false'); });
  setDetail(p, '', '');
}

function select(item) {
  const p = item.closest('.viz-panel'); if (!p) return;
  p.querySelectorAll('.is-on, .is-rel, .is-step').forEach((el) => { el.classList.remove('is-on', 'is-rel', 'is-step'); el.setAttribute('aria-pressed', 'false'); });
  item.classList.add('is-on'); item.setAttribute('aria-pressed', 'true');
  // Connections read both ways: a node is related if it lists the selected one or the selected one lists it.
  const me = item.dataset.node; const mine = (item.dataset.rel || '').split(' ');
  if (me) p.querySelectorAll('[data-node]').forEach((n) => {
    if (n !== item && (mine.includes(n.dataset.node) || (n.dataset.rel || '').split(' ').includes(me))) n.classList.add('is-rel');
  });
  p.classList.add('has-on');
  setDetail(p, item.dataset.detailTitle, item.dataset.detail);
  if (p.dataset.panel === 'agent') { agentTouched = true; stopSteps(); }
}

function stopSteps() { if (stepTimer) { clearInterval(stepTimer); stepTimer = null; } root?.querySelectorAll('.is-step').forEach((el) => el.classList.remove('is-step')); }

/** Until someone touches it, the agent loop steps through plan → act → observe → reflect on its own. */
function startSteps() {
  stopSteps();
  if (agentTouched || reduced()) return;
  const nodes = [...(panel('agent')?.querySelectorAll('.ring-node') || [])]; if (!nodes.length) return;
  let i = 0;
  const tick = () => {
    nodes.forEach((n) => n.classList.remove('is-step'));
    if (i >= nodes.length * 2) { stopSteps(); return; }     // two walks round the loop, then rest
    nodes[i % nodes.length].classList.add('is-step'); i++;
  };
  tick(); stepTimer = setInterval(tick, 1500);
}

/** Show one figure. Called by tab clicks and by ask.js when an answer names its evidence. */
export function showVisual(id, { focusTab = false } = {}) {
  if (!root || !VISUALS.includes(id)) return;
  root.dataset.active = id;
  root.querySelectorAll('.viz-tab').forEach((t) => {
    const on = t.dataset.viz === id;
    t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
    if (on && focusTab) t.focus();
  });
  root.querySelectorAll('.viz-panel').forEach((p) => {
    const on = p.dataset.panel === id;
    if (on === !p.hidden && p.classList.contains('is-active') === on) return;
    p.hidden = !on; p.classList.toggle('is-active', on); p.classList.remove('is-in');
    if (on) requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('is-in'))); // let the bars grow in
  });
  if (id === 'agent') startSteps(); else stopSteps();
}

export function initVisuals() {
  root = document.getElementById('ask-viz');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = '1';

  const tabs = [...root.querySelectorAll('.viz-tab')];
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => showVisual(t.dataset.viz));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'Home' ? -i : e.key === 'End' ? tabs.length - 1 - i : 0;
      if (!d) return;
      e.preventDefault(); showVisual(tabs[(i + d + tabs.length) % tabs.length].dataset.viz, { focusTab: true });
    });
  });

  root.querySelectorAll('.viz-item').forEach((item) => {
    item.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') select(item); });
    item.addEventListener('focus', () => select(item));
    item.addEventListener('click', () => select(item));
  });
  root.querySelectorAll('.viz-panel').forEach((p) => {
    p.addEventListener('keydown', (e) => { if (e.key === 'Escape') clearSelection(p); });
    p.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !p.contains(document.activeElement)) clearSelection(p); });   // hover is a preview; click or focus keeps it
  });

  // Impact filter: dims the outcomes outside the chosen area; nothing is removed or recoloured.
  const filters = [...root.querySelectorAll('.filter-btn')];
  filters.forEach((b) => b.addEventListener('click', () => {
    filters.forEach((f) => f.setAttribute('aria-pressed', f === b ? 'true' : 'false'));
    const cat = b.dataset.filter;
    const p = b.closest('.viz-panel'); if (p) clearSelection(p);
    root.querySelectorAll('.bar-row').forEach((r) => r.classList.toggle('is-muted', cat !== 'all' && r.dataset.cat !== cat));
  }));
}
