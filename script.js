const $ = (s, r = document) => r.querySelector(s), el = (h, c = '') => { const d = document.createElement('div'); d.className = c; d.innerHTML = h; return d };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const BOX = [[0, 2, 4], [0, 2, 4], [0, 2, 4], [1, 3], [2]], P = [0, 2, 1, 4, 3, 5], Y = [590, 480, 370, 260, 150], X = c => 50 + c * 100;
const next = (c, s) => s < 2 ? P[c] : c;
const place = (c, s) => { for (let t = s; t < 5; t++)if (BOX[t].some(a => c === a || c === a + 1)) return [X(c), Y[t]]; return [X(c), 50] };
const less = (a, b) => typeof a == 'number' ? a < b : a.toLowerCase() < b.toLowerCase();
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a };
const SETS = { '1 to 6': [4, 1, 6, 2, 5, 3], 'Three-digit': [499, 221, 314, 156, 422, 289], 'Equal cards': [4, 2, 6, 2, 1, 5], 'Letters': ['F', 'R', 'I', 'E', 'N', 'D'] };
const clapSound = new Audio('singleclapsound.mp3'); clapSound.preload = 'auto';
const clapNow = () => { clapSound.currentTime = 0; clapSound.play().catch(() => { }) };
const deal = k => k == 'Letters' ? mix(SETS[k]) : SETS[k];
function map() {
  let h = ''; for (let c = 0; c < 6; c++)h += `<path d="M${X(c)} 710V590" stroke="#a93b42"/>`;
  BOX.forEach((bs, s) => bs.forEach(a => [a, a + 1].forEach((c, i) => { const d = next(c, s), p = place(d, s + 1); h += `<path d="M${X(c)} ${Y[s]}L${p[0]} ${p[1]}" stroke="${i ? '#c4560c' : '#1460ad'}"/>` })));
  h = `<g stroke-width="4" fill="none">${h}</g>`;
  BOX.forEach((bs, s) => bs.forEach(a => h += `<rect x="${X(a) - 42}" y="${Y[s] - 34}" width="184" height="68" rx="8" fill="#f4eafa" stroke="#7b4fa0" stroke-width="3"/>`));
  for (let c = 0; c < 6; c++)h += `<circle cx="${X(c)}" cy="710" r="40" fill="#fff" stroke="#a93b42" stroke-width="4"/><circle cx="${X(c)}" cy="50" r="40" fill="#fff" stroke="#1f7a58" stroke-width="4"/>`; return h
}
function Net(host, vals, o = {}) {
  const box = el(`<svg class="net" viewBox="0 0 600 760" role="group" aria-label="Six-number sorting map">${map()}</svg><p class="msg" aria-live="polite"></p>`); host.append(box);
  const svg = $('svg', box), say = t => $('.msg', box).textContent = t; let v, s, done, walking, pick = null, first, T;
  const toks = [0, 1, 2, 3, 4, 5].map(() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'tk'); g.innerHTML = '<circle r="34"/><text></text>'; svg.append(g); return g });
  let at = [];
  function draw() {
    at.forEach((g, c) => {
      const moved = done.find(a => c === a || c === a + 1) !== undefined;
      const p = !walking ? [X(c), 710] : moved ? place(next(c, s), s + 1) : place(c, s); g.style.transform = `translate(${p[0]}px,${p[1]}px)`;
      const live = walking && !moved && s < 5 && BOX[s].some(a => c === a || c === a + 1); g.classList.toggle('live', live); g.tabIndex = o.auto ? -1 : (live || !walking ? 0 : -1);
      const t = g.lastChild; t.textContent = v[c]; t.style.fontSize = String(v[c]).length > 3 ? '18px' : '28px'; g.setAttribute('aria-label', 'Card ' + v[c])
    })
  }
  function reset(n = vals) { clearTimeout(T); v = [...n]; first = [...n]; s = 0; done = []; walking = false; pick = null; at = [...toks]; toks.forEach(g => g.classList.remove('win', 'pick', 'live')); say(o.auto ? '' : o.fixed ? 'Press Start walk.' : 'Tap two start cards, or drag one onto another, to swap. Then press Start walk.'); draw() }
  function start() { if (walking) return; walking = true; say(`Stage 1. In a purple box, tap the card that takes blue.`); draw() }
  function solve(a) {
    if (done.includes(a)) return; if (less(v[a + 1], v[a])) { [v[a], v[a + 1]] = [v[a + 1], v[a]];[at[a], at[a + 1]] = [at[a + 1], at[a]] } done.push(a); draw();
    if (done.length == BOX[s].length) {
      const t = T = setTimeout(() => {
        if (t !== T) return; const nv = [], na = []; v.forEach((x, c) => { nv[next(c, s)] = x; na[next(c, s)] = at[c] }); v = nv; at = na; s++; done = []; draw();
        if (s == 5) { at.forEach(g => g.classList.add('win')); say('Finished! Read left to right: ' + v.join(', ')); o.end && o.end(first, v) } else say(`Stage ${s + 1}. Tap the card that takes blue.`)
      }, calm ? 0 : 850)
    }
  }
  function clap(one) { if (!walking) { start(); return 0 } if (s > 4 || done.length == BOX[s].length) return 0; const left = BOX[s].filter(a => !done.includes(a)); (one ? left.slice(0, 1) : left).forEach(solve); return 1 }
  function tap(c) {
    if (!walking) { if (o.fixed) return; if (pick === null) { pick = c; at[c].classList.add('pick') } else { [v[c], v[pick]] = [v[pick], v[c]]; first = [...v]; at[pick].classList.remove('pick'); pick = null; draw() } return }
    const a = s < 5 && BOX[s].find(a => c === a || c === a + 1); if (a === undefined || a === false || done.includes(a)) return; const other = c == a ? a + 1 : a;
    if (less(v[other], v[c])) { at[c].classList.remove('bad'); void at[c].getBBox(); at[c].classList.add('bad'); say(`Compare ${v[c]} and ${v[other]} again. Blue is for the smaller or earlier one.`) }
    else { say(v[c] === v[other] ? 'They are equal, so the left one takes blue.' : 'Yes! Blue for ' + v[c] + ', orange for ' + v[other] + '.'); if (v[c] === v[other] && c != a) { say('A tie: the card on the left takes blue.'); return } solve(a) }
  }
  if (!o.auto) toks.forEach(g => {
    const col = () => at.indexOf(g); let x0 = null;
    g.onpointerdown = e => { e.preventDefault(); x0 = e.clientX; g.setPointerCapture(e.pointerId) };
    g.onpointerup = e => {
      if (x0 === null) return; const moved = Math.abs(e.clientX - x0) > 15; x0 = null; const c = col();
      if (moved && !walking && !o.fixed) { const r = svg.getBoundingClientRect(), to = Math.max(0, Math.min(5, Math.floor((e.clientX - r.left) / r.width * 6))); if (pick !== null) { at[pick].classList.remove('pick'); pick = null } [v[c], v[to]] = [v[to], v[c]]; first = [...v]; draw() } else tap(c)
    };
    g.onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); tap(col()) } }
  });
  reset(); return { reset, start, clap, say, get stage() { return s }, el: box }
}
function btn(host, t, f) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = t; b.onclick = () => f(b); host.append(b); return b }
// question: [text, options, correct index, hint]
function ask(host, [q, opts, c, hint], end) {
  const d = el(`<b>${q}</b><div></div><p class="msg" aria-live="polite"></p>`, 'q'); let tries = 0;
  opts.forEach((o, i) => btn(d.children[1], o, b => { if (d.done) return; const m = d.lastChild; if (i == c) { d.done = 1; b.classList.add('ok'); m.textContent = 'Correct! Well done.'; end && end(!tries) } else { tries++; b.classList.add('no'); m.textContent = 'Not yet. ' + hint } }));
  btn(d.children[1], 'Hint', () => d.lastChild.textContent = hint); host.append(d)
}
const got = new Set();
function stamp(k) { got.add(k); document.querySelectorAll(`[data-k="${k}"]`).forEach(e => e.classList.add('got')) }
function group(host, k, qs) { let n = 0; qs.forEach(q => ask(host, q, () => { if (++n == qs.length) stamp(k) })) }
const trail = () => el(['Mission 1', 'Mission 2', 'Mission 3', 'Puzzles', 'Practice'].map(k => `<div class="stamp ${got.has(k) ? 'got' : ''}" data-k="${k}">${k}</div>`).join(''), 'trail');
const panel = (m, h) => { const d = el(h, 'panel'); m.append(d); return d };
const PAGES = { home: 'Home', learn: 'Learn', lab: 'Try It Lab', missions: 'Missions', puzzles: 'Puzzles & Practice', downloads: 'Downloads' };
const ICON = { home: 'M3 11l9-8 9 8v10H3z', learn: 'M4 4h16v16H4zM12 4v16', lab: 'M9 3h6M10 3v6l-6 11h16L14 9V3', missions: 'M5 21V4h13l-3 4 3 4H5', puzzles: 'M4 4h7v4h2V4h7v16H4z', downloads: 'M12 3v12m-5-5 5 5 5-5M4 21h16' };
let loop, set = '1 to 6';
const R = {
  home(m) {
    const d = el('<div><p class="note">Six cards. Twelve boxes. One rule.</p><h1>Sorting Map</h1><p>Can six people sort themselves by comparing two at a time?</p><a class="btn on" href="#learn">Start</a></div><div></div>', 'two'); m.append(d);
    const n = Net(d.children[1], mix([1, 2, 3, 4, 5, 6]), { auto: true }); if (!calm) { let w = 0; loop = setInterval(() => { if (n.stage == 5) { if (++w > 2) { w = 0; n.reset(mix([1, 2, 3, 4, 5, 6])) } } else n.clap() }, 1200) } else { n.start() }
    const p = panel(m, '<h2>Choose where to go</h2>');['learn', 'lab', 'missions', 'puzzles'].forEach(k => p.insertAdjacentHTML('beforeend', `<a class="btn" href="#${k}">${PAGES[k]}</a>`)); m.append(trail())
  },
  learn(m) {
    const demo = (a, b) => `<svg class="net" viewBox="0 0 400 300" style="max-width:380px"><path d="M100 250L170 150M300 250L230 150" stroke="#a93b42" stroke-width="5"/><path d="M170 150L100 50" stroke="#1460ad" stroke-width="6"/><path d="M230 150L300 50" stroke="#c4560c" stroke-width="6"/><rect x="90" y="120" width="220" height="64" rx="8" fill="#f4eafa" stroke="#7b4fa0" stroke-width="3"/>${[[a, 100, 250, a < b ? 100 : 300], [b, 300, 250, b < a ? 100 : 300]].map(([v, x, y, to]) => `<g class="tk mv" style="transform:translate(${x}px,${y}px)" data-to="${to}"><circle r="34"/><text style="font-size:24px">${v}</text></g>`).join('')}</svg>`;
    const S = [['Meet at a purple box', 'Wait for a friend. Compare your numbers. The smaller one follows blue. The bigger one follows orange. Here 5 meets 2.', 5, 2],
    ['Your turn', 'Two numbers go into the purple box. Tap the number that will go on the blue line.', 'quiz'],
    ['Keep your own card', 'Kabira holds 289. He meets 422, takes blue. Keep the same card as you move.', 422, 289],
    ['The colour can change', 'At Stage 3, 289 meets 156. Now 289 is bigger, so Kabira takes orange.', 156, 289],
    ['Crossings are not boxes', 'Where paths cross, take turns walking past. Stay on your own path. Compare only inside a purple box.'],
    ['Stages work together', 'A row of boxes that can work together is a stage. In serial processing, one pair works while others wait. In parallel processing, pairs compare at the same time. Twelve comparisons fit into five claps.']];
    const quiz = host => {
      const x = 1 + (Math.random() * 99 | 0); let y; do y = 1 + (Math.random() * 99 | 0); while (y == x);
      host.innerHTML = demo(x, y) + '<p class="msg" aria-live="polite">Which number takes the blue line?</p>';
      const cards = [...host.querySelectorAll('.mv')], msg = $('.msg', host); let solved = false;
      const move = (g, px, py) => g.style.transform = `translate(${px}px,${py}px)`;
      setTimeout(() => { if (!solved) cards.forEach((g, k) => move(g, k ? 236 : 164, 152)) }, 500);
      cards.forEach((g, k) => {
        const v = k ? y : x, pick = () => {
          if (solved) return;
          if (v != Math.min(x, y)) { g.classList.remove('bad'); void g.getBBox(); g.classList.add('bad'); msg.textContent = `Not yet. Which is smaller, ${x} or ${y}?`; return }
          solved = true; cards.forEach(c => move(c, c.dataset.to, 50)); g.classList.add('win');
          msg.textContent = `Yes! ${v} is smaller, so it takes blue. ${Math.max(x, y)} takes orange.`
        };
        g.setAttribute('tabindex', 0); g.setAttribute('role', 'button'); g.setAttribute('aria-label', 'Card ' + v);
        g.onclick = pick; g.onkeydown = e => { if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); pick() } }
      });
      btn(host, 'New numbers', () => quiz(host))
    };
    let i = 0; const d = panel(m, ''); (function show() {
      const [h, t, a, b] = S[i]; d.innerHTML = `<p class="note">Step ${i + 1} of ${S.length}</p><h2>${h}</h2><p>${t}</p>${a == 'quiz' ? '<div></div>' : a ? demo(a, b) : ''}<div></div>`; const bar = d.lastChild;
      if (a == 'quiz') quiz(bar.previousSibling);
      else if (!a) { const n = Net(bar, [5, 2, 6, 1, 4, 3], { auto: true }); btn(bar, 'Clap', () => { clapNow(); if (n.stage == 5) n.reset(); else n.clap() }) }
      else btn(bar, 'Walk', () => d.querySelectorAll('.mv').forEach(g => g.style.transform = `translate(${g.dataset.to}px,50px)`));
      if (i) btn(bar, 'Back', () => { i--; show() }); if (i < S.length - 1) btn(bar, 'Next', () => { i++; show() }).classList.add('on'); else btn(bar, 'Try It Lab', () => location.hash = 'lab')
    })()
  },
  lab(m) {
    m.append(el('<h2>Try It Lab</h2><p>Pick cards. Tap the card that takes blue, or let a clap do it.</p>')); const tabs = el(''); m.append(tabs);
    let start = deal(set); const n = Net(m, start); let claps = 0; const bar = el(''); m.append(bar); const count = el('Claps: 0', 'note');
    const load = a => { claps = 0; count.textContent = 'Claps: 0'; n.reset(a) };
    Object.keys(SETS).forEach(k => btn(tabs, k, () => { set = k; load(start = deal(k)) }));
    btn(bar, 'Start walk', n.start);[['Clap: one pair', true], ['Clap: all pairs together', false]].forEach(([t, one]) => btn(bar, t, () => { clapNow(); claps += n.clap(one); count.textContent = 'Claps: ' + claps }));
    btn(bar, 'Shuffle', () => load(start = mix(SETS[set]))); btn(bar, 'Reset', () => load(start)); bar.append(count);
    const p = panel(m, '<h2>Your own cards</h2><p>Type six numbers or heights in cm, with commas between them. For heights, shorter takes blue.</p><input aria-label="Six cards" placeholder="142, 135, 150, 128, 146, 139"><p class="msg"></p>');
    btn(p, 'Use my cards', () => { let a = $('input', p).value.split(',').map(x => x.trim().replace(/\s*cm$/i, '')).filter(Boolean); if (a.length != 6) { $('.msg', p).textContent = 'Type exactly six, with commas between them.'; return } if (!a.every(x => /^\d{1,6}(\.\d{1,2})?$/.test(x))) { $('.msg', p).textContent = 'Use numbers only, like 142 or 135.5.'; return } a = a.map(Number); $('.msg', p).textContent = 'Ready. Press Start walk.'; load(a) })
  },
  missions(m) {
    m.append(el('<h2>Missions</h2>'), trail());
    let p = panel(m, '<h2>Mission 1: walk the network</h2><p>Walk twice with cards 1 to 6, from different starting places.</p><table><tr><th>Walk<th>Start<th>Finish</tr></table>'); const t = $('table', p); let walks = [];
    const a = Net(p, mix([1, 2, 3, 4, 5, 6]), { end: (f, v) => { walks.push(f + ''); t.insertRow().innerHTML = `<td>${walks.length}<td>${f.join(' ')}<td>${v.join(' ')}` } });
    btn(p, 'Start walk', a.start); btn(p, 'New starting places', () => { let x; do x = mix([1, 2, 3, 4, 5, 6]); while (walks.includes(x + '')); a.reset(x) });
    group(p, 'Mission 1', [['A number started in different places on two walks. What stayed the same?', ['Its finish circle', 'Its starting circle'], 0, 'Look at the Finish column in both rows.'],
    ['First circle on the left: which number and last path colour?', ['1, blue', '6, orange', '1, orange'], 0, 'The smallest number finishes on the left.'],
    ['Last circle on the right?', ['6, blue', '6, orange', '5, orange'], 1, 'Trace its path back with your finger.'],
    ['Could Ira reach a green circle while Kabira is still comparing?', ['Yes', 'No'], 0, 'Follow the far left path after Stage 3.'],
    ['You hold 4. You meet 6, then 2. Which colours?', ['Blue, then orange', 'Orange, then blue', 'Blue both times'], 0, 'Is 4 smaller or bigger than each one?']]);
    p = panel(m, '<h2>Mission 2: three-digit numbers</h2><p>Question 4: press Start walk and follow each box to the finish.</p>'); const b = Net(p, SETS['Three-digit'], { fixed: true }); btn(p, 'Start walk', b.start); btn(p, 'Again', () => b.reset());
    group(p, 'Mission 2', [['At Stage 4, who does Kabira (289) meet, and which colour?', ['221, orange', '314, blue', '221, blue'], 0, 'Walk the map up to Stage 4.'],
    ['At Stage 5, who does Kabira meet, and which colour?', ['422, blue', '314, blue', '314, orange'], 1, '289 is smaller than the card it meets here.'],
    ['Which green circle does Kabira reach, from the left?', ['2', '3', '4'], 1, 'Count from the left after the walk.'],
    ['Ira holds 156. How many boxes do Ira and Kabira visit?', ['3 and 5', '5 and 3', '5 and 5'], 0, 'Count only purple boxes on each path.'],
    ['Why is that?', ['Middle numbers still need comparing', 'Ira walks faster'], 0, '156 is the smallest card.']]);
    p = panel(m, '<h2>Mission 3: how many at once?</h2><p>Start the walk. Try the first row one pair at a time, then Reset and try all pairs together. Then finish the whole network.</p>'); const c = Net(p, SETS['Three-digit'], { fixed: true }); let k = 0; const note = el('Claps: 0', 'note');
    btn(p, 'Start walk', c.start);[['Clap: one pair', true], ['Clap: all together', false]].forEach(([x, one]) => btn(p, x, () => { clapNow(); k += c.clap(one); note.textContent = 'Claps: ' + k })); btn(p, 'Reset', () => { k = 0; note.textContent = 'Claps: 0'; c.reset() }); p.append(note);
    group(p, 'Mission 3', [['First row, one pair at a time: pairs compared and claps?', ['3 pairs, 3 claps', '3 pairs, 1 clap'], 0, 'Reset and clap one pair at a time.'],
    ['First row, all together?', ['3 pairs, 3 claps', '3 pairs, 1 clap'], 1, 'All three compare on the same clap.'],
    ['Did the colour choices change when you worked together?', ['Yes', 'No'], 1, 'The same two cards meet in each box.'],
    ['Boxes in Stages 1 to 5?', ['3, 3, 3, 2, 1', '3, 3, 3, 3, 3', '2, 2, 3, 3, 2'], 0, 'Count the purple boxes row by row.'],
    ['Total comparisons, and claps when pairs work together?', ['5 and 5', '12 and 5', '12 and 12'], 1, 'Count all boxes, then count rows.'],
    ['221 has arrived at Stage 2 but 156 has not. Can 221 choose a colour?', ['Yes', 'No, it must wait'], 1, 'Can you compare with a card you cannot see?'],
    ['"Five claps means only five comparisons." What is missed?', ['Several pairs compare on one clap', 'Some boxes are skipped'], 0, 'Look at the first row.']])
  },
  puzzles(m) {
    m.append(el('<h2>Puzzles & Practice</h2>'), trail());
    let p = panel(m, '<h2>Find the wrong turn</h2><p>The last box held 289 and 314. Tap the two green circles that are wrong.</p><div></div><p class="msg" aria-live="polite"></p>'); const sel = new Set();
    [156, 221, 314, 289, 422, 499].forEach(v => btn(p.children[2], v, b => {
      b.classList.toggle('on'); sel.has(v) ? sel.delete(v) : sel.add(v); const w = p.lastChild;
      if (sel.size == 2) { if (sel.has(314) && sel.has(289)) { w.textContent = 'Debugged! Correct row: 156, 221, 289, 314, 422, 499.'; stamp('Puzzles') } else w.textContent = 'Not yet. Check each number is smaller than its neighbour on the right.' }
    }));
    const q = panel(m, '<h2>More puzzles</h2><p>Use the Try It Lab to test your ideas.</p>');
    [['Cards 4, 2, 6, 2, 1, 5. What is the finish order?', ['1, 2, 2, 4, 5, 6', '1, 2, 4, 5, 6', '6, 5, 4, 2, 2, 1'], 0, 'Keep both 2s. In a tie, the left card takes blue.'],
    ['G, J, F, U, P, M. What is the finish order?', ['F, G, J, M, P, U', 'U, P, M, J, G, F', 'F, G, J, P, M, U'], 0, 'The earlier letter takes blue.'],
    ['Ira meets Isha. Which letters do you compare next, and who takes blue?', ['r and s, Ira', 'I and I, Isha', 'a and a, Isha'], 0, 'Look at the second letters.'],
    ['Sorting by height, who follows blue?', ['The taller person', 'The shorter person'], 1, 'Blue is for the one that comes first.'],
    ['Names start the same, and one is the start of the other. Which comes first?', ['The longer name', 'The shorter name'], 1, 'Think of dictionary order.']].forEach(x => ask(q, x));
    const pr = panel(m, '<h2>Practice: 10 questions</h2><div></div><p class="note" aria-live="polite"></p>');
    const Q = [['6 and 3 meet. Which takes blue?', ['6', '3'], 1, 'Blue is for the smaller number.'], ['Which path does the bigger number follow?', ['Blue', 'Orange', 'Red'], 1, 'Look at the map on page 1.'], ['Two paths cross. What do you do?', ['Compare', 'Take turns walking past', 'Swap cards'], 1, 'Is there a purple box?'], ['When you move, your card', ['stays with you', 'goes to your friend'], 0, 'Kabira always holds 289.'], ['A finish row is sorted when each number is', ['smaller than or equal to its right neighbour', 'bigger than its right neighbour'], 0, 'Read from left to right.'], ['What is a stage?', ['A row of boxes that can work together', 'One card'], 0, 'Look across the map.'], ['How many comparison boxes are there?', ['5', '6', '12'], 2, 'Add 3, 3, 3, 2 and 1.'], ['Pairs comparing at the same time is', ['serial processing', 'parallel processing'], 1, 'Parallel means side by side.'], ['Two equal cards meet. Who takes blue?', ['The one arriving on the left', 'The one arriving on the right'], 0, 'Remember the tie rule.'], ['Finding and fixing a wrong turn is', ['debugging', 'shuffling'], 0, 'Think of the 289 and 314 puzzle.']];
    (function run() { const h = pr.children[1], o = pr.lastChild; h.innerHTML = ''; o.textContent = ''; let n = 0, s = 0; Q.forEach(x => ask(h, x, f => { n++; s += f; o.textContent = `Answered ${n} of 10. Right first time: ${s}.`; if (n == 10) { stamp('Practice'); o.textContent = `Final score: ${s} out of 10.`; btn(o, 'Play again', run) } })) })()
  },
  downloads(m) { panel(m, '<h2>Downloads</h2><p>Print the fill-in pages: record tables, answer lines, number cards and the blank map.</p><a class="btn on" href="sorting-map-fill-in-pages.pdf" download>Fill-in pages (PDF)</a>') }
};
$('#nav').innerHTML = Object.entries(PAGES).map(([k, v]) => `<a href="#${k}" data-p="${k}"><svg class="i" viewBox="0 0 24 24"><path d="${ICON[k]}"/></svg>${v}</a>`).join('');
function go() { const k = R[location.hash.slice(1)] ? location.hash.slice(1) : 'home'; clearInterval(loop); const m = $('#main'); m.innerHTML = ''; R[k](m); document.querySelectorAll('nav a').forEach(a => a.dataset.p == k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); scrollTo(0, 0) }
onhashchange = go; go();