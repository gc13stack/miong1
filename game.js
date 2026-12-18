const byId = id => document.getElementById(id);
const game = byId('game');
const stage = byId('stage');
const canvas = byId('canvas');
const ctx = canvas.getContext('2d');
const backdrop = document.createElement('canvas');
const backdropCtx = backdrop.getContext('2d');
const arenaNames = { fish: 'Kolam Koi', mouse: 'Lantai Kayu', glow: 'Taman Malam' };
const speedNames = ['Sangat pelan', 'Pelan', 'Sedang', 'Cepat', 'Sangat cepat'];
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const toyButtons = document.querySelectorAll('[data-toy]');
const toyScale = 1.2;
const target = { x: 0, y: 0, angle: 0, turn: 0 };
let width = 0;
let height = 0;
let pixelRatio = 1;
let toy = 'fish';
let state = 'ready';
let score = 0;
let speed = 3;
let previous = 0;
let elapsed = 0;
let frame = 0;
let rings = [];
let audio;
let soundOn = false;

function updateBackdrop() {
  backdropCtx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawBackground(backdropCtx, toy, width, height);
}

function resetTarget() {
  target.x = width * .36;
  target.y = height * .31;
  target.angle = .22;
  target.turn = 0;
}

function resize() {
  const rect = stage.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const oldWidth = width;
  const oldHeight = height;
  width = rect.width;
  height = rect.height;
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = backdrop.width = Math.round(width * pixelRatio);
  canvas.height = backdrop.height = Math.round(height * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  if (oldWidth && state !== 'ready') {
    target.x *= width / oldWidth;
    target.y *= height / oldHeight;
  } else {
    resetTarget();
  }
  rings = [];
  updateBackdrop();
  for (const button of toyButtons) {
    const icon = button.querySelector('canvas');
    const iconCtx = icon.getContext('2d');
    iconCtx.clearRect(0, 0, icon.width, icon.height);
    drawToy(iconCtx, button.dataset.toy, 46, 44, -.55, 0, .77 * toyScale);
  }
  render();
}

function render() {
  if (!width || !height) return;
  ctx.drawImage(backdrop, 0, 0, width, height);
  if (state === 'ready') {
    drawToy(ctx, toy, width * .32, height * .29, .38, 0, toyScale);
    if (width > 520) drawToy(ctx, toy, width * .72, height * .66, -2.67, 1, .72 * toyScale);
  } else {
    drawToy(ctx, toy, target.x, target.y, target.angle, elapsed, toyScale);
  }
  for (const ring of rings) {
    const alpha = Math.max(0, 1 - ring.age / .58);
    stroke(ctx, 'rgba(218, 255, 181, ' + alpha + ')', 2, p => p.arc(ring.x, ring.y, 9 + ring.age * 81, 0, Math.PI * 2));
    stroke(ctx, 'rgba(255, 248, 210, ' + alpha * .65 + ')', 1.5, p => p.arc(ring.x, ring.y, 5 + ring.age * 69, 0, Math.PI * 2));
  }
}

function tick(now) {
  const step = previous ? Math.min((now - previous) / 1000, .05) : 0;
  previous = now;
  elapsed += step;
  const padding = Math.min(56 * toyScale, width / 3, height / 3);
  const nearEdge = target.x < padding || target.x > width - padding ||
    target.y < padding || target.y > height - padding;
  if (nearEdge) {
    const towardCenter = Math.atan2(height / 2 - target.y, width / 2 - target.x);
    const diff = towardCenter - target.angle;
    target.angle += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, step * 7);
  } else {
    target.turn -= step;
    if (target.turn <= 0) {
      target.turn = .45 + Math.random() * 1.1;
      target.angle += (Math.random() - .5) * (toy === 'mouse' ? 1.9 : 1.35);
    }
    target.angle += Math.sin(elapsed * 2.6) * step * .85;
  }
  const base = 30 + speed * 22;
  const pace = base * (motion.matches ? .68 : 1) * (toy === 'mouse' ? 1.15 : 1);
  const margin = Math.min(46 * toyScale, padding);
  target.x = Math.max(margin, Math.min(width - margin, target.x + Math.cos(target.angle) * pace * step));
  target.y = Math.max(margin, Math.min(height - margin, target.y + Math.sin(target.angle) * pace * step));
  for (const ring of rings) ring.age += step;
  rings = rings.filter(ring => ring.age < .58);
  render();
  frame = requestAnimationFrame(tick);
}

function setState(next) {
  state = next;
  const playing = next === 'playing';
  byId('stage-overlay').hidden = playing;
  stage.classList.toggle('is-playing', playing);
  byId('keyboard-target').hidden = !playing;
  byId('start-label').textContent = next === 'paused' ? 'Lanjut bermain' : 'Mulai bermain';
  byId('stage-hint').textContent = next === 'paused' ? 'Permainan dijeda' : 'Ketuk mainan yang bergerak';
  byId('arena-status').textContent = { ready: 'Siap bermain', playing: 'Sedang bermain', paused: 'Dijeda' }[next];
  byId('pause').disabled = next === 'ready';
  byId('pause-label').textContent = next === 'paused' ? 'Lanjut' : 'Jeda';
  cancelAnimationFrame(frame);
  previous = 0;
  if (playing) frame = requestAnimationFrame(tick);
  render();
}

function restart() {
  score = 0;
  elapsed = 0;
  rings = [];
  resetTarget();
  byId('score').textContent = score;
  setState('ready');
}

function playTone() {
  if (!soundOn || !audio || audio.state !== 'running') return;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  const now = audio.currentTime;
  tone.frequency.setValueAtTime(490, now);
  tone.frequency.exponentialRampToValueAtTime(260, now + .15);
  volume.gain.setValueAtTime(.045, now);
  volume.gain.exponentialRampToValueAtTime(.001, now + .17);
  tone.connect(volume).connect(audio.destination);
  tone.start(now);
  tone.stop(now + .18);
}

function capture() {
  if (state !== 'playing') return;
  score += 1;
  byId('score').textContent = score;
  if (!motion.matches) rings.push({ x: target.x, y: target.y, age: 0 });
  target.x = target.x < width / 2 ? width * .74 : width * .26;
  target.y = height * (.26 + Math.random() * .48);
  target.angle = target.x < width / 2 ? .5 : Math.PI - .5;
  playTone();
  render();
}

canvas.addEventListener('pointerdown', event => {
  if (state !== 'playing' || event.button !== 0) return;
  const rect = canvas.getBoundingClientRect();
  const dx = event.clientX - rect.left - target.x;
  const dy = event.clientY - rect.top - target.y;
  const hitRadius = (event.pointerType === 'touch' ? 49 : 39) * toyScale;
  if (Math.hypot(dx, dy) < hitRadius) capture();
});
byId('keyboard-target').addEventListener('click', capture);
byId('start').addEventListener('click', event => {
  setState('playing');
  if (event.detail === 0) byId('keyboard-target').focus();
});
byId('pause').addEventListener('click', () => setState(state === 'playing' ? 'paused' : 'playing'));
byId('reset').addEventListener('click', restart);
byId('speed').addEventListener('input', event => {
  speed = Number(event.target.value);
  const label = speedNames[speed - 1];
  byId('speed-label').value = label;
  event.target.setAttribute('aria-valuetext', label);
});
for (const button of toyButtons) {
  const key = button.dataset.toy;
  button.addEventListener('click', () => {
    if (key === toy) return;
    toy = key;
    for (const item of toyButtons) item.setAttribute('aria-pressed', String(item === button));
    byId('arena-title').textContent = arenaNames[toy];
    updateBackdrop();
    restart();
  });
}

byId('sound').addEventListener('click', async () => {
  soundOn = !soundOn;
  if (soundOn) {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) {
      soundOn = false;
      byId('sound-label').textContent = 'Suara tidak tersedia';
      return;
    }
    try {
      audio ||= new AudioEngine();
      await audio.resume();
    } catch {
      soundOn = false;
    }
  }
  byId('sound').setAttribute('aria-pressed', String(soundOn));
  byId('sound-label').textContent = soundOn ? 'Suara aktif' : 'Suara mati';
});

function updateFullscreen() {
  const expanded = Boolean(document.fullscreenElement) || game.classList.contains('expanded');
  byId('fullscreen-label').textContent = expanded ? 'Keluar layar penuh' : 'Layar penuh';
  byId('fullscreen').setAttribute('aria-pressed', String(expanded));
}

function setExpanded(expanded) {
  game.classList.toggle('expanded', expanded);
  document.body.classList.toggle('has-expanded', expanded);
  updateFullscreen();
}

byId('fullscreen').addEventListener('click', async () => {
  if (document.fullscreenElement) {
    await document.exitFullscreen();
  } else if (game.classList.contains('expanded')) {
    setExpanded(false);
  } else {
    try {
      if (!game.requestFullscreen) {
        setExpanded(true);
        return;
      }
      await game.requestFullscreen();
    } catch {
      setExpanded(true);
    }
  }
});
document.addEventListener('fullscreenchange', updateFullscreen);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && game.classList.contains('expanded')) setExpanded(false);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'playing') setState('paused');
});

new ResizeObserver(resize).observe(stage);
updateFullscreen();
resize();

if (window.isSecureContext && location.protocol !== 'file:' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => { byId('offline').hidden = false; })
    .catch(error => console.warn('Mode offline belum tersedia.', error));
}
