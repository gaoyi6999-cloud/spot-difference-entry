// Game state and interaction for Moonlit Market — Spot the Difference.
(function () {
  'use strict';
  var SD = window.SpotDifference;

  var DIFFICULTY = {
    relaxed: { label: 'Relaxed', timeScale: 1.6, missPenalty: 3 },
    classic: { label: 'Classic', timeScale: 1.0, missPenalty: 5 },
    sharp: { label: 'Sharp-eye', timeScale: 0.65, missPenalty: 8 }
  };

  var els = {};
  ['panelLeft', 'panelRight', 'levelName', 'tagline', 'remaining', 'foundCount',
   'timer', 'score', 'combo', 'hintsLeft', 'message', 'progress', 'difficulty',
   'hintBtn', 'restartBtn', 'dailyBtn', 'muteBtn', 'nextBtn', 'levelTabs'
  ].forEach(function (id) { els[id] = document.getElementById(id); });

  var state = {
    levelIndex: 0,
    active: [],          // differences in play this round
    found: new Set(),
    hinted: new Set(),
    revealed: new Set(),
    score: 0,
    combo: 0,
    bestCombo: 0,
    hints: 3,
    hintId: null,
    hintUntil: 0,
    timeLeft: 0,
    playing: false,
    cleared: [false, false, false],
    difficulty: 'classic',
    daily: false,
    muted: false,
    misses: 0
  };

  // ------------------------------------------------------------ audio
  var audioCtx = null;
  function tone(freq, start, dur, type, gain) {
    if (state.muted) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var osc = audioCtx.createOscillator();
      var amp = audioCtx.createGain();
      var t = audioCtx.currentTime + start;
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      amp.gain.setValueAtTime(gain || 0.12, t);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(amp); amp.connect(audioCtx.destination);
      osc.start(t); osc.stop(t + dur + 0.02);
    } catch (err) { /* audio is a garnish, never a blocker */ }
  }
  function soundFound(combo) {
    var base = 660 + Math.min(combo, 6) * 60;
    tone(base, 0, 0.16); tone(base * 1.5, 0.07, 0.22);
  }
  function soundMiss() { tone(160, 0, 0.2, 'square', 0.05); }
  function soundWin() { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.11, 0.3); }); }
  function soundLose() { [392, 330, 262].forEach(function (f, i) { tone(f, i * 0.16, 0.32, 'triangle'); }); }

  // ------------------------------------------------------------- flow
  function level() { return SD.LEVELS[state.levelIndex]; }
  function activeIds() { return new Set(state.active.map(function (d) { return d.id; })); }
  function remaining() { return state.active.length - state.found.size; }

  function startLevel(index, keepScore) {
    state.levelIndex = index;
    var lv = level();
    if (state.daily) {
      var today = new Date();
      var key = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
      state.active = SD.dailySubset(lv, key);
    } else {
      state.active = lv.differences.slice();
    }
    state.found = new Set();
    state.hinted = new Set();
    state.revealed = new Set();
    state.combo = 0;
    state.hints = 3;
    state.hintId = null;
    state.misses = 0;
    if (!keepScore) { state.score = 0; state.bestCombo = 0; state.cleared = [false, false, false]; }
    state.timeLeft = Math.round(lv.seconds * DIFFICULTY[state.difficulty].timeScale);
    state.playing = true;
    els.nextBtn.hidden = true;
    setMessage('Find all ' + state.active.length + ' differences. Click either picture!');
    render();
  }

  function setMessage(text) { els.message.textContent = text; }

  function finishLevel(won) {
    state.playing = false;
    state.hintId = null;
    if (won) {
      var bonus = state.timeLeft * 5;
      state.score += bonus;
      state.cleared[state.levelIndex] = true;
      soundWin();
      if (state.cleared.every(Boolean)) {
        setMessage('All three scenes cleared! Final score ' + state.score +
          ' · best combo x' + state.bestCombo + '. Sharp eyes indeed.');
        els.nextBtn.hidden = true;
      } else {
        setMessage('Level cleared! Time bonus +' + bonus + '. Score ' + state.score + '.');
        els.nextBtn.hidden = false;
        els.nextBtn.textContent = 'Next level →';
      }
    } else {
      state.active.forEach(function (d) {
        if (!state.found.has(d.id)) state.revealed.add(d.id);
      });
      soundLose();
      setMessage('Time up! The amber rings show what was hiding. Press Restart to try again.');
      els.nextBtn.hidden = true;
    }
    render();
  }

  // ---------------------------------------------------------- drawing
  function drawPanel(canvas, side, pulse) {
    var ctx = canvas.getContext('2d');
    SD.drawScene(ctx, level(), side, activeIds());
    SD.drawMarkers(ctx, level(), state.found, state.hintId, pulse, state.revealed);
  }
  function render(pulse) {
    var lv = level();
    els.levelName.textContent = lv.name + (state.daily ? ' · Daily seed' : '');
    els.tagline.textContent = lv.tagline;
    els.remaining.textContent = remaining();
    els.foundCount.textContent = state.found.size + ' / ' + state.active.length + ' found';
    var mm = Math.floor(state.timeLeft / 60), ss = state.timeLeft % 60;
    els.timer.textContent = mm + ':' + (ss < 10 ? '0' : '') + ss;
    els.timer.classList.toggle('urgent', state.playing && state.timeLeft <= 20);
    els.score.textContent = state.score;
    els.combo.textContent = state.combo > 1 ? 'x' + state.combo + ' combo' : '—';
    els.hintsLeft.textContent = state.hints;
    els.hintBtn.disabled = !state.playing || state.hints <= 0;
    els.progress.innerHTML = state.active.map(function (d) {
      return '<span class="dot' + (state.found.has(d.id) ? ' on' : '') + '"></span>';
    }).join('');
    Array.prototype.forEach.call(els.levelTabs.children, function (tab, i) {
      tab.classList.toggle('active', i === state.levelIndex);
      tab.classList.toggle('cleared', state.cleared[i]);
    });
    drawPanel(els.panelLeft, 'left', pulse || 0);
    drawPanel(els.panelRight, 'right', pulse || 0);
  }

  // Hint ring pulses via rAF only while a hint is on screen.
  function pulseLoop(now) {
    if (!state.hintId) return;
    if (now > state.hintUntil) { state.hintId = null; render(); return; }
    render(now / 1000);
    requestAnimationFrame(pulseLoop);
  }

  // ------------------------------------------------------- interaction
  function handleClick(event, canvas) {
    if (!state.playing) return;
    var rect = canvas.getBoundingClientRect();
    var x = (event.clientX - rect.left) * (SD.PANEL_W / rect.width);
    var y = (event.clientY - rect.top) * (SD.PANEL_H / rect.height);
    var hit = null;
    state.active.forEach(function (d) {
      if (state.found.has(d.id)) return;
      var dx = x - d.x, dy = y - d.y;
      if (Math.sqrt(dx * dx + dy * dy) <= d.r + 6) hit = d;
    });
    if (hit) {
      state.found.add(hit.id);
      if (state.hinted.has(hit.id)) {
        setMessage('Found it (hinted, no points): ' + hit.label + '. ' + remaining() + ' to go.');
      } else {
        state.combo += 1;
        state.bestCombo = Math.max(state.bestCombo, state.combo);
        var gained = 100 * state.combo;
        state.score += gained;
        setMessage('+' + gained + ' — ' + hit.label + '. ' + remaining() + ' to go.');
      }
      if (state.hintId === hit.id) state.hintId = null;
      soundFound(state.combo);
      render();
      if (remaining() === 0) finishLevel(true);
    } else {
      var penalty = DIFFICULTY[state.difficulty].missPenalty;
      state.misses += 1;
      state.combo = 0;
      state.timeLeft = Math.max(0, state.timeLeft - penalty);
      soundMiss();
      canvas.classList.remove('shake');
      void canvas.offsetWidth; // restart the CSS animation
      canvas.classList.add('shake');
      setMessage('Not there — minus ' + penalty + ' seconds. Combo lost.');
      render();
      if (state.timeLeft <= 0) finishLevel(false);
    }
  }
  els.panelLeft.addEventListener('click', function (e) { handleClick(e, els.panelLeft); });
  els.panelRight.addEventListener('click', function (e) { handleClick(e, els.panelRight); });

  function useHint() {
    if (!state.playing || state.hints <= 0) return;
    var unfound = state.active.filter(function (d) { return !state.found.has(d.id); });
    if (!unfound.length) return;
    var target = unfound[Math.floor(Math.random() * unfound.length)];
    state.hints -= 1;
    state.hinted.add(target.id);
    state.hintId = target.id;
    state.hintUntil = performance.now() + 2600;
    setMessage('Hint: look inside the pulsing ring. (' + state.hints + ' hints left)');
    render();
    requestAnimationFrame(pulseLoop);
  }
  els.hintBtn.addEventListener('click', useHint);
  els.restartBtn.addEventListener('click', function () { startLevel(state.levelIndex, true); });
  els.nextBtn.addEventListener('click', function () {
    var next = state.cleared.findIndex(function (c) { return !c; });
    startLevel(next === -1 ? (state.levelIndex + 1) % 3 : next, true);
  });
  els.dailyBtn.addEventListener('click', function () {
    state.daily = !state.daily;
    els.dailyBtn.classList.toggle('active', state.daily);
    els.dailyBtn.textContent = state.daily ? 'Daily seed: on' : 'Daily seed';
    startLevel(state.levelIndex, true);
  });
  els.muteBtn.addEventListener('click', function () {
    state.muted = !state.muted;
    els.muteBtn.textContent = state.muted ? 'Sound: off' : 'Sound: on';
  });
  els.difficulty.addEventListener('change', function () {
    state.difficulty = els.difficulty.value;
    startLevel(state.levelIndex, true);
  });
  Array.prototype.forEach.call(els.levelTabs.children, function (tab, i) {
    tab.addEventListener('click', function () { startLevel(i, true); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'h' || e.key === 'H') useHint();
    else if (e.key === 'r' || e.key === 'R') startLevel(state.levelIndex, true);
    else if (e.key === 'm' || e.key === 'M') els.muteBtn.click();
    else if (e.key >= '1' && e.key <= '3') startLevel(Number(e.key) - 1, true);
  });

  setInterval(function () {
    if (!state.playing) return;
    state.timeLeft -= 1;
    if (state.timeLeft <= 0) { state.timeLeft = 0; finishLevel(false); }
    else render();
  }, 1000);

  // ------------------------------------------------------------ boot
  // Hash state (also used for screenshots): #level=2&found=3&score=900
  // pre-marks the first N differences as found and pauses the clock
  // briefly so the scene can be inspected.
  function bootFromHash() {
    var params = new URLSearchParams(location.hash.replace(/^#/, ''));
    var lvl = Math.min(3, Math.max(1, Number(params.get('level')) || 1)) - 1;
    if (params.get('difficulty') && DIFFICULTY[params.get('difficulty')]) {
      state.difficulty = params.get('difficulty');
      els.difficulty.value = state.difficulty;
    }
    if (params.get('daily') === '1') {
      state.daily = true;
      els.dailyBtn.classList.add('active');
      els.dailyBtn.textContent = 'Daily seed: on';
    }
    startLevel(lvl, false);
    var preFound = Math.min(state.active.length, Math.max(0, Number(params.get('found')) || 0));
    for (var i = 0; i < preFound; i++) state.found.add(state.active[i].id);
    if (params.get('time')) {
      state.timeLeft = Math.max(0, Number(params.get('time')) || state.timeLeft);
    }
    if (preFound > 0) {
      state.combo = preFound;
      state.bestCombo = preFound;
      state.score = Number(params.get('score')) || preFound * 150;
      setMessage(preFound + ' found — ' + remaining() + ' differences still hiding. Keep going!');
    }
    if (params.get('hint') === '1') {
      var unfound = state.active.filter(function (d) { return !state.found.has(d.id); });
      if (unfound.length) {
        state.hintId = unfound[0].id;
        state.hintUntil = performance.now() + 60000;
        requestAnimationFrame(pulseLoop);
      }
    }
    render();
  }
  bootFromHash();
})();
