/* ECO-SORT audio: everything is synthesised with Web Audio (no sound files needed).
   Public API: window.ECOSND = { play(name,arg), setScene(obj), unlock(), setMusic(on), setSfx(on), ... } */
(() => {
  'use strict';
  const A = { ctx:null, ready:false, sfxOn:true, musicOn:true, names:[] };
  let ctx, master, sfxBus, musBus, musLP, ambBus, ambLP, noiseW, noiseP;
  let amb = null, tickTimer = null;
  const vol = { music:0.8, sfx:0.8, amb:0.8 };
  const scene = { mode:'menu', stage:0, overflow:0, slowed:false, wx:'clear', wxk:0, paused:false };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  try {
    const s = JSON.parse(localStorage.getItem('ecosort_audio') || '{}');
    if (s.sfx === false) A.sfxOn = false;
    if (s.music === false) A.musicOn = false;
    ['music','sfx','amb'].forEach(k => { if (typeof s['v_'+k] === 'number') vol[k] = clamp(s['v_'+k], 0, 1); });
  } catch (e) {}
  const save = () => { try { localStorage.setItem('ecosort_audio', JSON.stringify({ sfx:A.sfxOn, music:A.musicOn, v_music:vol.music, v_sfx:vol.sfx, v_amb:vol.amb })); } catch (e) {} };

  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- graph ---------- */
  A.init = function (c) {
    ctx = A.ctx = c;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18;
    master = ctx.createGain(); master.gain.value = 0.9;
    master.connect(comp); comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = A.sfxOn ? 1.5 * vol.sfx : 0; sfxBus.connect(master);
    musLP = ctx.createBiquadFilter(); musLP.type = 'lowpass'; musLP.frequency.value = 18000;
    musBus = ctx.createGain(); musBus.gain.value = A.musicOn ? 0.4 * vol.music : 0;
    musLP.connect(musBus); musBus.connect(master);
    ambLP = ctx.createBiquadFilter(); ambLP.type = 'lowpass'; ambLP.frequency.value = 18000;
    ambBus = ctx.createGain(); ambBus.gain.value = A.sfxOn ? 0.7 * vol.amb : 0;
    ambLP.connect(ambBus); ambBus.connect(master);

    const sr = ctx.sampleRate;
    noiseW = ctx.createBuffer(1, sr * 3, sr);
    noiseP = ctx.createBuffer(1, sr * 4, sr);
    const w = noiseW.getChannelData(0), p = noiseP.getChannelData(0);
    for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1;
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < p.length; i++) {
      const x = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + x * 0.0555179; b1 = 0.99332 * b1 + x * 0.0750759; b2 = 0.969 * b2 + x * 0.153852;
      b3 = 0.8665 * b3 + x * 0.3104856; b4 = 0.55 * b4 + x * 0.5329522; b5 = -0.7616 * b5 - x * 0.016898;
      p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + x * 0.5362) * 0.11; b6 = x * 0.115926;
    }
    buildAmbience();
    A.ready = true;
  };

  function loopNoise(buf, node) {
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(node); s.start(0, Math.random()); return s;
  }
  function buildAmbience() {
    const mk = (buf, nodes) => {
      const g = ctx.createGain(); g.gain.value = 0;
      let prev = null; const chain = nodes.map(([type, f, q]) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q || 0.7; return n; });
      chain.forEach((n, i) => { if (i) chain[i - 1].connect(n); });
      loopNoise(buf, chain[0]); chain[chain.length - 1].connect(g); g.connect(ambLP);
      return { g, chain };
    };
    const river = mk(noiseP, [['lowpass', 650, 0.5]]);
    const rain = mk(noiseP, [['highpass', 650, 0.5], ['lowpass', 5200, 0.5]]);
    const wind = mk(noiseW, [['bandpass', 420, 0.9]]);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 260;
    lfo.connect(lg); lg.connect(wind.chain[0].frequency); lfo.start();
    const lfo2 = ctx.createOscillator(), lg2 = ctx.createGain(); lfo2.frequency.value = 0.2; lg2.gain.value = 0.12;
    lfo2.connect(lg2); lg2.connect(river.g.gain); lfo2.start();
    const padG = ctx.createGain(); padG.gain.value = 0; padG.connect(ambLP);
    const padA = ctx.createOscillator(), padB = ctx.createOscillator();
    padA.type = 'sine'; padB.type = 'sine'; padA.frequency.value = 110; padB.frequency.value = 164.8;
    padA.connect(padG); padB.connect(padG); padA.start(); padB.start();
    amb = { river, rain, wind, padG, padA, padB, nextDrop: 0, nextBird: 0, nextBeat: 0 };
  }

  /* ---------- synth helpers ---------- */
  function osc(type, f0, f1, t, dur, vol, bus, o = {}) {
    const n = ctx.createOscillator(), g = ctx.createGain();
    n.type = type; n.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) n.frequency.exponentialRampToValueAtTime(f1, t + (o.glide || dur));
    if (o.detune) n.detune.value = o.detune;
    const a = o.attack || 0.006;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; n.connect(f); f.connect(g); } else n.connect(g);
    let out = g;
    if (o.pan) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p); out = p; }
    out.connect(bus || sfxBus);
    n.start(t); n.stop(t + dur + 0.05);
  }
  function nz(t, dur, vol, type, f0, f1, q, bus, o = {}) {
    const s = ctx.createBufferSource(); s.buffer = o.pink ? noiseP : noiseW; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    f.Q.value = q || 1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    if (o.rise) { g.gain.linearRampToValueAtTime(vol, t + dur * 0.9); g.gain.linearRampToValueAtTime(0.0001, t + dur); }
    else { g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
    s.connect(f); f.connect(g); g.connect(bus || sfxBus);
    s.start(t, rnd(0, 1)); s.stop(t + dur + 0.05);
  }
  function bell(m, t, vol, dur, bus) {
    const f = mtof(m);
    [[1, 1], [2.76, 0.45], [5.4, 0.22], [8.9, 0.1]].forEach(([r, v], i) => osc('sine', f * r, f * r, t, dur / (1 + i * 0.7), vol * v, bus, { attack: 0.003 }));
  }
  const LADDER = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

  /* ---------- one-shot effects ---------- */
  const SFX = {
    pickup(t) { osc('triangle', 420, 760, t, .09, .22); osc('sine', 1200, 1800, t, .05, .07); nz(t, .03, .05, 'bandpass', 3000, 0, 1); },
    trayIn(t) { osc('sine', 260, 120, t, .12, .28); nz(t, .05, .12, 'lowpass', 1500, 400); },
    trayOut(t) { osc('triangle', 520, 880, t, .08, .2); osc('sine', 880, 1320, t + .05, .07, .1); },
    plop(t) { osc('sine', 420, 110, t, .16, .28); nz(t, .18, .14, 'bandpass', 900, 300, 2); },
    sort(t, a = {}) {
      // pentatonic ladder that bounces up and down inside ~1.5 octaves, so long streaks never get shrill
      const PENT = [0, 2, 4, 7, 9], n = Math.max(0, (a.combo || 1) - 1), span = 7;
      const k = n % (span * 2); const idx = k <= span ? k : span * 2 - k;
      const semi = PENT[idx % 5] + 12 * Math.floor(idx / 5), m = 62 + semi + (Math.random() < .5 ? 0 : 0);
      const f = mtof(m), hi = clamp(1 - (m - 62) / 30, .35, 1);
      osc('sine', f, f, t, .26, .26); osc('triangle', f * 2, f * 2, t, .14, .07 * hi);
      nz(t, .2, .13, 'bandpass', 1800, 700, .8);
      if (n >= 7) osc('sine', f / 2, f / 2, t, .2, .1);            // deeper body on long streaks instead of more treble
      if (a.type === 'golden') SFX.goldenRecycle(t + .05);
    },
    sortAuto(t) { osc('triangle', 600, 900, t, .12, .16); nz(t, .2, .12, 'bandpass', 2000, 700, .8); },
    wrong(t) { osc('sawtooth', 160, 70, t, .28, .22, null, { lp: 900 }); osc('square', 120, 60, t, .28, .1, null, { lp: 600 }); nz(t, .15, .1, 'lowpass', 700, 200); },
    comboUp(t, mult = 2) {
      // bigger multipliers get a richer chord, not a higher one
      const tier = mult >= 15 ? 3 : mult >= 8 ? 2 : mult >= 5 ? 1 : 0, b = [64, 65, 67, 69][tier];
      [0, 4, 7, 12].forEach((st, i) => osc('triangle', mtof(b + st), mtof(b + st), t + i * .075, .26, .14, null, { lp: 2600 }));
      if (tier >= 1) osc('sine', mtof(b - 24), mtof(b - 24), t, .5, .24);
      if (tier >= 2) [0, 4, 7].forEach(st => osc('triangle', mtof(b - 12 + st), mtof(b - 12 + st), t + .3, .9, .06, null, { lp: 1500, attack: .08 }));
      if (tier >= 3) { bell(b + 12, t + .32, .07, 1.2); nz(t + .05, .5, .06, 'lowpass', 600, 120, 1, null, { pink: true }); }
    },
    comboBreak(t) { osc('sine', 500, 120, t, .35, .16); nz(t, .3, .08, 'lowpass', 1200, 200); },
    goldenRecycle(t) { [76, 79, 83, 88].forEach((m, i) => bell(m, t + i * .09, .1, .9)); },
    bonus(t) { bell(79, t, .14, .6); bell(86, t + .1, .14, .8); },
    slowmo(t) {
      nz(t, .45, .22, 'bandpass', 300, 3000, 1.2, null, { rise: true });
      osc('sine', 600, 90, t + .4, 1.1, .22, null, { glide: 1.0 }); osc('triangle', 300, 45, t + .4, 1.2, .12);
      nz(t + .4, 1.2, .18, 'lowpass', 4000, 200);
    },
    slowmoEnd(t) { osc('sine', 120, 520, t, .5, .16); nz(t, .5, .1, 'highpass', 400, 4000, 1, null, { rise: true }); },
    escape(t) { osc('sawtooth', 300, 70, t, .45, .16, null, { lp: 700 }); nz(t, .5, .2, 'lowpass', 2500, 200); },
    magnet(t) { osc('square', 900, 300, t, .12, .12, null, { lp: 2500 }); bell(84, t + .05, .13, .5); },
    quack(t) { osc('sawtooth', 380, 300, t, .09, .14, null, { lp: 1400 }); osc('sawtooth', 330, 260, t + .12, .1, .12, null, { lp: 1300 }); },
    bird(t) { for (let i = 0; i < 3; i++) osc('sine', 2800 + i * 250, 3600 + i * 300, t + i * .09, .07, .08, null, { pan: rnd(-.5, .5) }); },
    gameover(t) {
      [60, 57, 53, 48].forEach((m, i) => osc('triangle', mtof(m), mtof(m) * .97, t + i * .3, .45, .22, null, { lp: 1800 }));
      osc('sine', 70, 35, t + .3, 1.4, .25); nz(t, 1.4, .12, 'lowpass', 800, 150, 1, null, { pink: true });
    },
    victory(t) {
      [67, 72, 76, 79, 84].forEach((m, i) => { osc('triangle', mtof(m), mtof(m), t + i * .12, .5, .2, null, { lp: 4000 }); bell(m + 12, t + i * .12, .08, 1.2); });
      [72, 76, 79, 84].forEach(m => osc('triangle', mtof(m), mtof(m), t + .7, 1.6, .12, null, { lp: 3000, attack: .05 }));
      nz(t + .7, 1.2, .1, 'highpass', 5000, 9000, 1, null, { rise: true });
    },
    shiftStart(t) { osc('square', 392, 392, t, .18, .12, null, { lp: 1400 }); osc('square', 523, 523, t + .2, .4, .13, null, { lp: 1600 }); nz(t, .5, .08, 'bandpass', 400, 2500, 1, null, { rise: true }); },
    shiftEnd(t) { [79, 76, 72].forEach((m, i) => bell(m, t + i * .22, .16, 1.2)); },
    tick(t, a = 0) { const f = a ? 1500 : 1000; osc('square', f, f, t, .045, .07, null, { lp: 3000 }); },
    cardsIn(t) { for (let i = 0; i < 3; i++) { nz(t + i * .12, .25, .12, 'bandpass', 500, 2600, 1.5); osc('triangle', 500 + i * 150, 900 + i * 200, t + i * .12, .15, .08); } },
    cardHover(t) { osc('sine', 900, 1100, t, .05, .07); },
    perkPick(t, r = 'common') {
      if (r === 'epic') { [79, 84, 88, 91].forEach((m, i) => bell(m, t + i * .06, .14, 1.6)); osc('sine', 80, 40, t, .5, .3); nz(t, .6, .12, 'highpass', 3000, 9000, 1, null, { rise: true }); }
      else if (r === 'rare') { bell(79, t, .15, 1); bell(84, t + .09, .15, 1.1); bell(91, t + .18, .12, 1.2); }
      else { bell(79, t, .14, .8); osc('triangle', 700, 900, t, .1, .1); }
    },
    /* ---------- Lucky Lagoon slot machine ---------- */
    betChip(t) { osc('triangle', 800, 1100, t, .05, .1); nz(t, .02, .05, 'highpass', 4000, 0, 1); },
    slotLever(t) {
      for (let i = 0; i < 7; i++) osc('square', 900 - i * 70, 0, t + i * .035, .02, .06, null, { lp: 2500 });
      osc('sine', 150, 55, t + .22, .22, .34); nz(t + .22, .12, .16, 'lowpass', 900, 200);
      nz(t + .25, .5, .1, 'bandpass', 400, 2200, 1, null, { rise: true });
    },
    reelTick(t, a = 0) { osc('square', 1300 + a * 180, 1300 + a * 180, t, .018, .035, null, { lp: 4200 }); },
    reelStop(t) { osc('sine', 190, 70, t, .14, .34); nz(t, .05, .2, 'bandpass', 1500, 600, 1.2); osc('square', 2100, 1800, t, .03, .05, null, { lp: 3500 }); },
    slotAnticip(t) {
      osc('sawtooth', 160, 780, t, 1.5, .08, null, { lp: 1800, glide: 1.5, attack: .2 });
      osc('triangle', 320, 1560, t, 1.5, .06, null, { glide: 1.5, attack: .2 });
      nz(t, 1.5, .12, 'bandpass', 500, 5000, 2, null, { rise: true });
      for (let i = 0; i < 12; i++) osc('square', 600 + i * 90, 0, t + i * .125, .03, .05, null, { lp: 3000 });
    },
    slotLose(t) {
      [[330, 0], [311, .2], [294, .4], [247, .62]].forEach(([f, d]) => osc('triangle', f, f * .985, t + d, .3, .14, null, { lp: 1400 }));
      osc('sine', 90, 50, t + .62, .5, .2); nz(t + .1, .6, .05, 'lowpass', 600, 150, 1, null, { pink: true });
    },
    coinTick(t, a = 0) { const m = 84 + Math.round(clamp(a, 0, 1) * 12); osc('sine', mtof(m), mtof(m), t, .1, .07, null, { attack: .002 }); osc('square', mtof(m + 12), mtof(m + 12), t, .03, .02, null, { lp: 5000 }); },
    slotWin(t, tier = 1) {
      const rattle = (n, span, v) => { for (let i = 0; i < n; i++) { const d = rnd(0, span); osc('square', rnd(2200, 3700), 0, t + d, .03, v, null, { lp: 6500 }); if (i % 3 === 0) bell(rnd(88, 100) | 0, t + d, v * .8, .35); } };
      if (tier <= 0) { bell(79, t, .13, .7); bell(84, t + .1, .13, .8); rattle(6, .4, .04); }
      else if (tier === 1) { [72, 76, 79, 84, 88].forEach((m, i) => { osc('triangle', mtof(m), mtof(m), t + i * .08, .3, .16, null, { lp: 3500 }); bell(m + 12, t + i * .08, .06, .7); }); rattle(16, 1, .045); osc('sine', 90, 45, t, .3, .25); }
      else if (tier === 2) {
        [60, 64, 67, 72, 76, 79, 84, 88].forEach((m, i) => { osc('triangle', mtof(m), mtof(m), t + i * .07, .4, .17, null, { lp: 3500 }); bell(m + 12, t + i * .07, .07, 1); });
        [72, 76, 79, 84].forEach(m => osc('triangle', mtof(m), mtof(m), t + .6, 1.4, .1, null, { lp: 2600, attack: .05 }));
        rattle(34, 2, .05); osc('sine', 80, 38, t, .5, .38); nz(t + .55, 1, .1, 'highpass', 5000, 9000, 1, null, { rise: true });
      } else {
        [48, 55, 60, 64, 67, 72, 76, 79, 84, 88, 91].forEach((m, i) => { osc('triangle', mtof(m), mtof(m), t + i * .06, .55, .17, null, { lp: 3800 }); bell(m + 12, t + i * .06, .08, 1.3); });
        [60, 64, 67, 72, 79].forEach(m => { osc('triangle', mtof(m), mtof(m), t + .75, 2.2, .11, null, { lp: 2800, attack: .06 }); osc('sawtooth', mtof(m) / 2, mtof(m) / 2, t + .75, 2.2, .03, null, { lp: 1200, attack: .1 }); });
        rattle(70, 3.2, .05); osc('sine', 70, 32, t, .7, .45); nz(t, .7, .2, 'lowpass', 900, 120, 1);
        if (tier >= 4) { osc('sawtooth', 500, 1200, t + 1, 1.2, .05, null, { lp: 2200, glide: .6, detune: 9 }); [91, 95, 100, 103].forEach((m, i) => bell(m, t + 1.2 + i * .12, .08, 1.6)); }
      }
    },
    hover(t) { osc('sine', 1000, 1000, t, .025, .04); },
    click(t) { osc('triangle', 700, 500, t, .06, .14); nz(t, .02, .06, 'highpass', 3000, 0, 1); },
    buy(t) { bell(88, t, .14, .7); bell(95, t + .07, .14, .9); nz(t, .2, .08, 'highpass', 6000, 9000, 1); for (let i = 0; i < 4; i++) osc('square', rnd(2500, 3500), 0, t + .12 + i * .035, .03, .04, null, { lp: 5000 }); },
    denied(t) { osc('square', 180, 140, t, .14, .12, null, { lp: 700 }); osc('square', 170, 130, t + .17, .14, .12, null, { lp: 700 }); },
    invest(t, p = 1) {
      const n = Math.ceil(p * 6) + 2;
      for (let i = 0; i < n; i++) osc('sine', mtof(84 + i * 2), mtof(84 + i * 2), t + i * .06, .25, .1);
      nz(t, .5, .12, 'bandpass', 300, 1500, 1, null, { rise: true });
    },
    stageUp(t) {
      [60, 64, 67, 72].forEach(m => osc('triangle', mtof(m), mtof(m), t, 2.2, .1, null, { lp: 2400, attack: .4 }));
      [84, 88, 91, 96].forEach((m, i) => bell(m, t + .4 + i * .15, .1, 1.2));
      SFX.bird(t + .9); SFX.bird(t + 1.4);
    },
    milestone(t) { [72, 76, 79, 84].forEach((m, i) => bell(m, t + i * .1, .13, 1)); },
    start(t) { SFX.shiftStart(t); },
    pause(t) { osc('sine', 600, 300, t, .15, .15); },
    resume(t) { osc('sine', 300, 600, t, .15, .15); },
    unlock(t) { bell(84, t, .14, .6); bell(91, t + .12, .14, .9); },
    fish(t) { nz(t, .12, .1, 'bandpass', 1500, 600, 1); osc('sine', 500, 150, t, .1, .1); },
    crack(t) { nz(t, .1, .22, 'highpass', 4000, 0, 1); },
    thunder(t, a = {}) {
      t += a.delay || 0;
      nz(t, 3.2, .38, 'lowpass', 500, 70, .7, null, { pink: true }); nz(t + .05, .5, .3, 'lowpass', 1800, 300); osc('sine', 55, 30, t, 2.5, .28);
    }
  };
  A.names = Object.keys(SFX);
  A.sfx = SFX;
  A.play = function (name, arg) {
    if (!A.ready || !A.sfxOn || !SFX[name]) return;
    try { SFX[name](ctx.currentTime + 0.001, arg); } catch (e) { /* audio must never break the game */ }
  };

  /* ---------- music ---------- */
  const PROGS = {
    play: [[45, [0, 3, 7, 10]], [41, [0, 4, 7, 11]], [48, [0, 4, 7, 11]], [43, [0, 4, 7, 10]]],
    menu: [[48, [0, 4, 7, 11]], [45, [0, 3, 7, 10]], [41, [0, 4, 7, 11]], [43, [0, 4, 7, 10]]],
    shop: [[41, [0, 4, 7, 11]], [43, [0, 4, 7, 10]], [40, [0, 3, 7, 10]], [45, [0, 3, 7, 10]]],
    win: [[48, [0, 4, 7]], [43, [0, 4, 7]], [45, [0, 3, 7]], [41, [0, 4, 7]]]
  };
  const M = { style: null, out: null, nextT: 0, step: 0, bar: 0 };
  const styleOf = m => ({ menu: 'menu', playing: 'play', paused: 'play', perk: 'shop', shop: 'shop', victory: 'win' }[m] || null);

  function switchStyle(st) {
    const t = ctx.currentTime;
    if (M.out) { const o = M.out; o.gain.cancelScheduledValues(t); o.gain.setTargetAtTime(0, t, 0.15); setTimeout(() => { try { o.disconnect(); } catch (e) {} }, 1500); }
    M.style = st; M.out = null;
    if (st) { M.out = ctx.createGain(); M.out.gain.value = 1; M.out.connect(musLP); M.nextT = t + 0.12; M.step = 0; M.bar = 0; }
  }
  function playStep(t, s, bar, st, sd) {
    const [root, ch] = PROGS[st][bar % 4], tones = ch.map(x => root + x), out = M.out;
    const inten = clamp(scene.overflow / 100, 0, 1), P = (ty, f0, f1, d, v, o) => osc(ty, f0, f1, t, d, v, out, o);
    if (s === 0) tones.forEach(m => osc('triangle', mtof(m + 12), mtof(m + 12), t, sd * 15.5, .034, out, { lp: 1400, attack: .3 }));
    const bassS = { play: [0, 6, 10], shop: [0, 3, 6, 8, 11], win: [0, 4, 8, 12], menu: [] }[st];
    if (bassS.includes(s)) P('triangle', mtof(root), mtof(root), sd * 2.4, .17, { lp: 700 });
    const kick = { play: inten > .5 ? [0, 8, 10] : [0, 8], shop: [0, 8], win: [0, 4, 8, 12], menu: [] }[st];
    if (kick.includes(s)) { P('sine', 120, 45, .2, st === 'shop' ? .22 : .3); }
    if (st !== 'menu' && (s === 4 || s === 12)) { nz(t, .12, .06, 'bandpass', 1800, 0, 1, out); P('sine', 190, 150, .08, .04); }
    if (st === 'menu') { if (s % 4 === 2) nz(t, .04, .012, 'highpass', 7000, 0, 1, out); }
    else if (s % 2 === 0 || (inten > .5 && st === 'play')) nz(t, .04, (s % 4 === 2 ? .035 : .02) * (s % 2 ? .6 : 1), 'highpass', 7000, 0, 1, out);
    const arp = { play: [0, 3, 6, 8, 11, 14], menu: [0, 6, 10], shop: [0, 2, 4, 6, 8, 10, 12, 14], win: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] }[st];
    const k = arp.indexOf(s);
    if (k >= 0) {
      const m = tones[(k + bar) % tones.length] + (st === 'win' ? 12 : 24) - (st === 'menu' ? 0 : 0), f = mtof(m);
      if (st === 'shop') { P('sine', f, f, .22, .08); P('sine', f * 4, f * 4, .05, .025); }
      else if (st === 'menu') { P('sine', f, f, .8, .06); }
      else {
        P('triangle', f, f, .22, st === 'win' ? .06 : .07, { lp: 2200 });
        if (st === 'play') osc('triangle', f, f, t + sd * 3, .22, .025, out, { lp: 1800 });
      }
    }
    if (st === 'play' && scene.stage >= 2 && (s === 7 || s === 15) && (bar + s) % 3 === 0) bell(tones[(bar + s) % tones.length] + 36, t, .028, 1.2, out);
  }
  function musicTick() {
    if (!A.ready) return;
    const want = A.musicOn ? styleOf(scene.mode) : null;
    if (want !== M.style) switchStyle(want);
    if (!M.style) return;
    const inten = clamp(scene.overflow / 100, 0, 1);
    const bpm = { menu: 84, play: 96 + inten * 22, shop: 100, win: 124 }[M.style], sd = 60 / bpm / 4;
    const until = ctx.currentTime + 0.18;
    while (M.nextT < until) {
      const swing = (M.style === 'shop' && M.step % 2) ? sd * .18 : 0;
      playStep(M.nextT + swing, M.step, M.bar, M.style, sd);
      M.nextT += sd;
      if (++M.step >= 16) { M.step = 0; M.bar++; }
    }
  }
  A.musicTick = musicTick;

  /* ---------- ambience + alarms ---------- */
  function ambTick() {
    if (!A.ready || !amb) return;
    const t = ctx.currentTime, m = scene.mode, playing = m === 'playing';
    const wk = scene.wxk, wx = scene.wx;
    const filt = scene.paused ? 700 : scene.slowed ? 1100 : 18000;
    musLP.frequency.setTargetAtTime(filt, t, .1); ambLP.frequency.setTargetAtTime(scene.paused ? 600 : 18000, t, .1);
    const live = playing || scene.paused;
    amb.river.g.gain.setTargetAtTime(m === 'menu' ? .05 : live ? .13 : .02, t, .5);
    const rainLvl = live ? wk * (wx === 'storm' ? .24 : wx === 'rain' ? .12 : 0) : 0;
    amb.rain.g.gain.setTargetAtTime(rainLvl, t, .6);
    const windLvl = live ? wk * ({ storm: .22, fog: .08, haze: .06, rain: .05 }[wx] || 0) : 0;
    amb.wind.g.gain.setTargetAtTime(windLvl, t, .8);
    const padLvl = live ? wk * ({ fog: .07, haze: .05 }[wx] || 0) : 0;
    amb.padG.gain.setTargetAtTime(padLvl, t, 1);
    amb.padA.frequency.setTargetAtTime(wx === 'fog' ? 98 : 196, t, .5); amb.padB.frequency.setTargetAtTime(wx === 'fog' ? 147 : 247, t, .5);
    if (!live) return;
    if (!scene.paused) {
      if ((wx === 'rain' || wx === 'storm') && wk > .3 && t > amb.nextDrop) {
        amb.nextDrop = t + rnd(.12, .45);
        osc('sine', rnd(1500, 3200), rnd(900, 1800), t, .03, .012 * wk, ambLP, { pan: rnd(-.8, .8) });
      }
      if (scene.stage >= 1 && playing && t > amb.nextBird) {
        amb.nextBird = t + rnd(5, 12) / (1 + scene.stage * .5) / Math.max(.15, 1 - wk);
        if (wk < .5) SFX.bird(t + .01);
      }
      if (playing && scene.overflow >= 70 && t > amb.nextBeat) {
        const k = (scene.overflow - 70) / 30;
        amb.nextBeat = t + 0.95 - 0.5 * k;
        osc('sine', 70, 40, t, .14, .26); osc('sine', 66, 38, t + .18, .14, .18);
        if (scene.overflow >= 88) osc('square', 880, 880, t, .07, .035, null, { lp: 1500 });
      }
    }
  }

  /* ---------- scene / ui ---------- */
  A.setScene = o => Object.assign(scene, o);
  const applyVol = () => { if (!A.ready) return; const t = ctx.currentTime;
    musBus.gain.setTargetAtTime(A.musicOn ? .4 * vol.music : 0, t, .05);
    sfxBus.gain.setTargetAtTime(A.sfxOn ? 1.5 * vol.sfx : 0, t, .05);
    ambBus.gain.setTargetAtTime(A.sfxOn ? .7 * vol.amb : 0, t, .05); };
  A.getVolumes = () => ({ music: vol.music, sfx: vol.sfx, amb: vol.amb });
  A.setVolume = (k, v) => { if (!(k in vol)) return; vol[k] = clamp(+v || 0, 0, 1); applyVol(); save(); };
  A.setMusic = on => { A.musicOn = !!on; applyVol(); save(); sync(); };
  A.setSfx = on => { A.sfxOn = !!on; applyVol(); save(); sync(); };
  A.unlock = function () {
    if (!A.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      A.init(new AC());
      tickTimer = setInterval(() => { try { musicTick(); ambTick(); } catch (e) {} }, 40);
    }
    if (A.ctx.state === 'suspended') A.ctx.resume();
  };
  ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, A.unlock, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (A.ctx && A.ctx.state !== 'closed') { document.hidden ? A.ctx.suspend() : A.ctx.resume(); } });

  let bm, bs;
  const ICON = {
    note: '<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="7" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/></svg>',
    spk: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9c1.5 1.5 1.5 4.500 0 6M18.500 6.500c3 3 3 8 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  function sync() { if (!bm) return; bm.classList.toggle('off', !A.musicOn); bs.classList.toggle('off', !A.sfxOn); }
  function buildUi() {
    const host = document.getElementById('stage') || document.body;
    const box = document.createElement('div'); box.id = 'sndBtns';
    bm = document.createElement('button'); bm.type = 'button'; bm.title = 'Music (N)'; bm.innerHTML = ICON.note; bm.dataset.nosnd = '1';
    bs = document.createElement('button'); bs.type = 'button'; bs.title = 'Sound effects (M)'; bs.innerHTML = ICON.spk; bs.dataset.nosnd = '1';
    bm.onclick = () => { A.setMusic(!A.musicOn); A.play('click'); };
    bs.onclick = () => { A.setSfx(!A.sfxOn); A.play('click'); };
    box.append(bm, bs); host.appendChild(box); sync();
  }
  window.addEventListener('keydown', e => { if (e.key === 'm' || e.key === 'M') A.setSfx(!A.sfxOn); else if (e.key === 'n' || e.key === 'N') A.setMusic(!A.musicOn); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildUi); else buildUi();

  window.ECOSND = A;
})();
