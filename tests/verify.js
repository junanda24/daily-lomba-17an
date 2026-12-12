/* Independent verification harness for LOMBA 17AN! — Pesta Rakyat RT.
 * Loads exported artifact HTML in jsdom, canvas 2d stubbed with a no-op proxy,
 * rAF stubbed into a deterministic queue (16ms game time per frame).
 * Full tournament driven through real DOM events: menu -> pilih Bu Ani ->
 * kerupuk (miss + PAS bites to 14) -> karung (oleng + alternating hops to
 * finish) -> pinang (hold, slip, wind gust, smart climb to summit) -> final
 * -> rekor localStorage -> main lagi. Second run checks timeout placements
 * (kerupuk by bites, pinang by best height) with white-box aim only. */
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/tagihkandulu/node_modules/jsdom');

const HTML_PATH = '/home/hatch/workspace/daily-webs/2026-12-13-lomba-17an/src/index.html';
const raw = fs.readFileSync(HTML_PATH, 'utf8');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('PASS  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra ? ' — ' + extra : '')); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function pump(ms) { window.__pump(ms); await sleep(0); }
async function waitGame(fn, gameMs, label) {
  let advanced = 0;
  while (advanced < gameMs) {
    if (fn()) return true;
    await pump(160); advanced += 160;
  }
  const ok = fn();
  if (!ok) console.log('TIMEOUT waiting: ' + label);
  return ok;
}

const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail || e.message || e)));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
vc.on('warn', () => {});

const dom = new JSDOM(raw, {
  url: 'https://localhost/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(window) {
    let ts = 0; const queue = [];
    window.requestAnimationFrame = cb => { queue.push(cb); };
    window.__pump = function (ms) {
      const target = ts + ms; let guard = 0;
      while (queue.length && ts < target && guard++ < 200000) {
        const cb = queue.shift(); ts += 16; cb(ts);
      }
    };
    window.AudioContext = undefined;
    window.webkitAudioContext = undefined;
    window.scrollTo = function () {};
    const grad = { addColorStop() {} };
    window.HTMLCanvasElement.prototype.getContext = function () {
      const store = {};
      return new Proxy(store, {
        get(t, p) {
          if (p in t) return t[p];
          if (p === 'measureText') return () => ({ width: 60 });
          if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => grad;
          return () => {};
        },
        set(t, p, v) { t[p] = v; return true; }
      });
    };
  }
});
const { window } = dom;
const { document } = window;
const S = window.S;
const $ = id => document.getElementById(id);
const qa = sel => Array.from(document.querySelectorAll(sel));
function click(el) { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })); }
function pointer(el, type) { el.dispatchEvent(new window.MouseEvent(type, { bubbles: true, cancelable: true })); }
function key(code, type) {
  window.dispatchEvent(new window.KeyboardEvent(type || 'keydown', { code, bubbles: true, cancelable: true }));
}

(async () => {
  await pump(320);
  check('menu tampil, phase menu', S.phase === 'menu');
  check('4 kartu warga', qa('.charCard').length === 4);
  check('rekor awal kosong', S.best === null && $('bestLine').style.display === 'none');

  click(qa('.charCard')[1]); // Bu Ani
  check('pilih Bu Ani', S.character === 1);
  click($('btnSound'));
  check('suara mati', S.soundOn === false && $('btnSound').textContent.indexOf('Mati') !== -1);
  click($('btnSound'));
  check('suara nyala lagi', S.soundOn === true);

  click($('btnStart'));
  check('intro lomba 1', S.phase === 'intro' && S.contest === 0 && $('introTitle').textContent === 'Makan Kerupuk');
  click($('btnIntroStart'));
  check('countdown jalan', S.phase === 'countdown');
  await waitGame(() => S.phase === 'playing', 6000, 'playing kerupuk');
  check('lomba 1 playing', S.phase === 'playing' && S.timeLeft > 40);

  // jeda membekukan waktu
  click($('btnPause'));
  const frozen = S.elapsed;
  await pump(1600);
  check('jeda membekukan elapsed', S.paused === true && Math.abs(S.elapsed - frozen) < 0.001);
  click($('btnResume'));
  check('lanjut dari jeda', S.paused === false);

  // gigitan meleset saat ayunan jauh
  let guard = 0;
  while (Math.abs(S.swingAngle) < 0.55 && guard++ < 400) await pump(16);
  pointer($('btnBite'), 'pointerdown');
  check('gigitan meleset tidak menambah bites', S.bites === 0 && S.missBoostT > 0);

  // gigit tepat tengah sampai 14
  guard = 0;
  while (S.phase === 'playing' && guard++ < 6000) {
    if (Math.abs(S.swingAngle) <= 0.08 && S.biteCd <= 0) pointer($('btnBite'), 'pointerdown');
    await pump(16);
  }
  check('kerupuk habis 14 gigitan', S.bites === 14, 'bites=' + S.bites);
  check('ada gigitan PAS', S.pasCount >= 5, 'pas=' + S.pasCount);
  await waitGame(() => S.phase === 'result', 4000, 'result kerupuk');
  check('hasil lomba 1 tampil', S.phase === 'result' && S.results.length === 1);
  const r0 = S.results[0];
  check('poin lomba 1 = posisi + bonus PAS (maks 10)',
    r0.points === [100, 75, 50, 30][r0.placement - 1] + Math.min(S.pasCount * 2, 10) && S.points === r0.points,
    JSON.stringify(r0));

  // --- lomba 2 karung ---
  click($('btnNext'));
  check('intro lomba 2', S.phase === 'intro' && S.contest === 1);
  click($('btnIntroStart'));
  await waitGame(() => S.phase === 'playing', 6000, 'playing karung');
  pointer($('btnLeft'), 'pointerdown');
  const d1 = S.distance;
  check('lompat kiri maju', d1 > 0.9 && d1 < 1.4, 'd=' + d1); // Bu Ani jump 1.15
  await pump(480);
  pointer($('btnLeft'), 'pointerdown'); // sisi sama -> oleng
  check('sisi sama = oleng, jarak tetap', S.wobbleT > 0 && S.distance === d1);
  await pump(960);
  let side = 'btnLeft';
  guard = 0;
  while (S.phase === 'playing' && guard++ < 300) {
    pointer($(side), 'pointerdown');
    side = side === 'btnLeft' ? 'btnRight' : 'btnLeft';
    await pump(400);
  }
  check('karung finis 60m', S.distance === 60, 'd=' + S.distance + ' phase=' + S.phase);
  await waitGame(() => S.phase === 'result', 4000, 'result karung');
  check('hasil lomba 2, posisi dari finis nyata', S.results.length === 2 && S.results[1].placement >= 1 && S.results[1].placement <= 4);

  // --- lomba 3 pinang ---
  click($('btnNext'));
  check('intro lomba 3', S.phase === 'intro' && S.contest === 2);
  click($('btnIntroStart'));
  await waitGame(() => S.phase === 'playing', 6000, 'playing pinang');
  pointer($('btnClimb'), 'pointerdown');
  check('tahan PANJAT = holding', S.holding === true);
  await pump(2000);
  check('naik saat ditahan, grip terkuras', S.height > 8 && S.grip < 75, 'h=' + S.height + ' grip=' + S.grip);
  // tahan terus sampai melorot
  let maxH = S.height, slipped = false;
  guard = 0;
  while (guard++ < 800) {
    maxH = Math.max(maxH, S.height);
    if (S.slipT > 0) { slipped = true; break; }
    await pump(16);
  }
  check('grip habis = melorot turun', slipped && S.height <= maxH - 10, 'maxH=' + maxH + ' h=' + S.height);
  pointer($('btnClimb'), 'pointerup');
  const gripAfterSlip = S.grip;
  await pump(1600);
  check('lepas = grip pulih', S.grip > gripAfterSlip, gripAfterSlip + ' -> ' + S.grip);

  // angin: paksa jadwal (white-box aim), transisi lewat loop asli
  S.wind = { state: 'calm', t: 0.01 };
  await pump(160);
  check('peringatan angin tampil', S.wind.state === 'warn' && $('windWarn').style.display === 'block');
  await pump(1300);
  check('hembusan angin mulai', S.wind.state === 'gust');

  // panjat cerdas sampai puncak
  guard = 0;
  while (S.phase === 'playing' && guard++ < 12000) {
    if (!S.holding && S.grip > 55) pointer($('btnClimb'), 'pointerdown');
    if (S.holding && S.grip < 30) pointer($('btnClimb'), 'pointerup');
    await pump(16);
  }
  pointer($('btnClimb'), 'pointerup');
  check('sampai puncak pinang', S.height >= 100, 'h=' + S.height + ' elapsed=' + S.elapsed);
  check('3 hadiah kecil terkumpul', S.prizesGot.every(Boolean));
  await waitGame(() => S.phase === 'result', 4000, 'result pinang');
  check('bonus pinang +15', S.results[2].bonus === 15, JSON.stringify(S.results[2]));

  click($('btnNext'));
  check('layar final tampil', S.phase === 'final' && $('finGelar').textContent.length > 0);
  const sum = S.results.reduce((a, r) => a + r.points, 0);
  check('total final = jumlah 3 lomba', S.points === sum && $('finRows').textContent.indexOf(String(sum)) !== -1);
  const saved = JSON.parse(window.localStorage.getItem('lomba17an-best') || 'null');
  check('rekor tersimpan localStorage', saved && saved.total === sum && saved.gelar === $('finGelar').textContent);
  check('badge rekor baru tampil (run pertama)', $('rekorBadge').style.display === 'block');
  console.log('INFO  run1: poin=' + sum + ' gelar=' + $('finGelar').textContent +
    ' posisi=' + S.results.map(r => r.placement).join('/') + ' pas=' + S.pasCount);

  click($('btnAgain'));
  check('main lagi kembali menu + rekor tampil',
    S.phase === 'menu' && $('bestLine').style.display === 'block' &&
    $('bestLine').textContent.indexOf(String(sum)) !== -1);

  // --- run 2: jalur timeout ---
  click($('btnStart'));
  click($('btnIntroStart'));
  await waitGame(() => S.phase === 'playing', 6000, 'run2 kerupuk');
  S.bites = 12; S.opponents.forEach(o => { o.aiTime = 100; }); S.timeLeft = 0.01;
  await waitGame(() => S.phase === 'result', 6000, 'run2 result kerupuk timeout');
  check('timeout kerupuk: posisi dari gigitan (12 > AI)', S.results[0].placement === 1,
    JSON.stringify(S.results[0]));

  click($('btnNext')); click($('btnIntroStart'));
  await waitGame(() => S.phase === 'playing', 6000, 'run2 karung');
  S.distance = 59.5; S.lastSide = null; S.hopCd = 0; S.wobbleT = 0;
  key('ArrowRight');
  check('keyboard panah = lompat finis', S.distance === 60);
  await waitGame(() => S.phase === 'result', 4000, 'run2 result karung');

  click($('btnNext')); click($('btnIntroStart'));
  await waitGame(() => S.phase === 'playing', 6000, 'run2 pinang');
  key('Space'); // tahan via keyboard
  check('keyboard Spasi tahan = holding', S.holding === true);
  key('Space', 'keyup');
  check('lepas Spasi = berhenti', S.holding === false);
  S.height = 80; S.bestHeight = 80; S.prizesGot = [true, true, true];
  S.opponents.forEach(o => { o.aiTime = 200; }); S.timeLeft = 0.01;
  await waitGame(() => S.phase === 'result', 6000, 'run2 result pinang timeout');
  check('timeout pinang: posisi dari ketinggian tertinggi (80% > AI)',
    S.results[2].placement === 1 && S.results[2].bonus === 15, JSON.stringify(S.results[2]));

  click($('btnNext'));
  check('final run2 tampil tanpa softlock', S.phase === 'final');
  click($('btnAgain'));
  check('kembali menu bersih', S.phase === 'menu' && S.points === 0 && S.results.length === 0);

  console.log('\n==== RESULT: ' + pass + ' PASS, ' + fail + ' FAIL ====');
  console.log('jsdom/console errors: ' + errors.length);
  errors.slice(0, 10).forEach(e => console.log('  ERR: ' + e));
  process.exit(fail > 0 || errors.length > 0 ? 1 : 0);
})().catch(e => { console.log('ABORT: ' + (e && e.stack || e)); process.exit(1); });
