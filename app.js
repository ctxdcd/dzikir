'use strict';

const DHIKR = {
  subhanallah: ['Subhanallah', 'سُبْحَانَ اللَّهِ', 'Glory be to Allah'],
  alhamdulillah: ['Alhamdulillah', 'الْحَمْدُ لِلَّهِ', 'All praise is due to Allah'],
  allahuakbar: ['Allahu Akbar', 'اللَّهُ أَكْبَرُ', 'Allah is the Greatest'],
  astaghfirullah: ['Astaghfirullah', 'أَسْتَغْفِرُ اللَّهَ', 'I seek forgiveness from Allah'],
  tahlil: ['La ilaha illallah', 'لَا إِلَٰهَ إِلَّا اللَّهُ', 'There is no god but Allah'],
    salawat: ['Allahumma salli ‘ala Muhammad', 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ', 'O Allah, send blessings upon Muhammad'],
  custom: ['Custom dhikr', '', '']
};
const KEY = 'dzikir-state';
const $ = (id) => document.getElementById(id);

/* ---------- State and storage ---------- */
// target 0 means unlimited. Each dhikr keeps its own count.
const defaults = () => ({ dhikr: 'subhanallah', target: 33, label: '', haptic: false, counts: {} });
const isWhole = (n) => Number.isSafeInteger(n) && n >= 0;

function load() {
  const state = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    if (Object.hasOwn(DHIKR, saved.dhikr)) state.dhikr = saved.dhikr;
    if (isWhole(saved.target)) state.target = saved.target;
    if (typeof saved.label === 'string') state.label = saved.label.slice(0, 80);
    state.haptic = saved.haptic === true;
    for (const id of Object.keys(DHIKR)) {
      if (isWhole(saved.counts?.[id])) state.counts[id] = saved.counts[id];
    }
  } catch { /* unreadable storage: start fresh */ }
  return state;
}

let state = load();

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { $('message').textContent = 'This browser could not save your count.'; }
}

const getCount = () => state.counts[state.dhikr] || 0;

function setCount(value) {
  state.counts[state.dhikr] = value;
  save();
  render();
}

/* ---------- Screen ---------- */
function render() {
  const count = getCount();
  const { target } = state;
  const custom = state.dhikr === 'custom';
  const [name, arabic, meaning] = DHIKR[state.dhikr];

  $('dhikr').value = state.dhikr;
  $('editLabel').hidden = !custom;
  $('arabic').textContent = arabic;
  $('arabic').hidden = custom;
  $('latin').textContent = custom ? state.label || name : name;
  $('meaning').textContent = meaning;
  $('meaning').hidden = custom;
  $('count').textContent = count;
  $('targetText').textContent = target ? `Target: ${target}` : 'Unlimited';
  $('bar').hidden = !target;
  $('bar').value = target ? Math.min(count / target, 1) : 0;
  $('message').textContent = target && count >= target ? 'Alhamdulillah. Target reached.' : '';
  $('undo').disabled = $('reset').disabled = count === 0;
  $('haptic').checked = state.haptic;
}

/* ---------- Actions ---------- */
function tap() {
  setCount(getCount() + 1);
  if (state.haptic) navigator.vibrate?.(getCount() === state.target ? [40, 60, 40] : 20);
}

function setTarget(value) {
  state.target = value;
  save();
  render();
  $('targetDialog').close();
}

function openLabel() {
  $('label').value = state.label;
  $('labelError').textContent = '';
  $('labelDialog').showModal();
}

/* ---------- Events ---------- */
for (const [id, [name]] of Object.entries(DHIKR)) $('dhikr').add(new Option(name, id));

$('dhikr').addEventListener('change', (event) => {
  state.dhikr = event.target.value;
  save();
  render();
  if (state.dhikr === 'custom' && !state.label) openLabel();
});

$('tap').addEventListener('click', tap);
// Holding Enter must not count repeatedly.
$('tap').addEventListener('keydown', (event) => { if (event.repeat) event.preventDefault(); });
$('undo').addEventListener('click', () => setCount(Math.max(getCount() - 1, 0)));
$('reset').addEventListener('click', () => $('resetDialog').showModal());
$('confirmReset').addEventListener('click', () => { setCount(0); $('resetDialog').close(); });
$('haptic').addEventListener('change', (event) => { state.haptic = event.target.checked; save(); });
$('editLabel').addEventListener('click', openLabel);

$('saveLabel').addEventListener('click', () => {
  const value = $('label').value.trim();
  if (!value) { $('labelError').textContent = 'Type a name or phrase.'; return; }
  state.label = value;
  save();
  render();
  $('labelDialog').close();
});

$('changeTarget').addEventListener('click', () => {
  $('customError').textContent = '';
  $('custom').value = '';
  document.querySelectorAll('[data-target]').forEach((button) =>
    button.setAttribute('aria-pressed', Number(button.dataset.target) === state.target));
  $('targetDialog').showModal();
});

document.querySelectorAll('[data-target]').forEach((button) =>
  button.addEventListener('click', () => setTarget(Number(button.dataset.target))));

$('setCustom').addEventListener('click', () => {
  const text = $('custom').value.trim();
  if (!/^\d{1,7}$/.test(text) || Number(text) < 1) {
    $('customError').textContent = 'Enter a whole number from 1 to 9999999.';
    return;
  }
  setTarget(Number(text));
});

document.querySelectorAll('[data-close]').forEach((button) =>
  button.addEventListener('click', () => button.closest('dialog').close()));

// Keep two open tabs in step.
window.addEventListener('storage', () => { state = load(); render(); });

render();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js').catch(console.warn);
}