/* Projetor do Culto — painel do operador.
   O telão (prévia, tela cheia e janela do projetor) é desenhado sempre por paint(); o que está "no ar"
   (live) é independente do que está aberto no centro (cur), para o operador preparar o próximo item. */
{
const D = window.DATA || {hinos: [], louvores: [], biblia: []};
const C = window.CONFIG || {suggest: {}, downloads: {}};
const IS_APP = !!window.desktop;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const ic = n => `<svg class="i"><use href="#i-${n}"/></svg>`;
const store = {
  get(k, d) {try {const v = localStorage.getItem('pc.' + k); return v == null ? d : JSON.parse(v)} catch {return d}},
  set(k, v) {try {localStorage.setItem('pc.' + k, JSON.stringify(v)); return true} catch {toast('Não foi possível salvar: memória do navegador cheia. Use imagens menores.'); return false}}
};

// ---------- configurações ----------
const THEMES = {
  vinho: {name: 'Vinho', bg: 'radial-gradient(120% 90% at 50% 0%,#3a1420 0%,#1c0b11 60%,#120609 100%)', fg: '#fbf6f1', a: '#f0b7c4'},
  azul: {name: 'Azul', bg: 'radial-gradient(120% 90% at 50% 0%,#17386a 0%,#0a1a33 65%,#06101f 100%)', fg: '#f5f8ff', a: '#9fd0ff'},
  grafite: {name: 'Grafite', bg: 'radial-gradient(120% 90% at 50% 0%,#33363d 0%,#1a1c20 60%,#0f1013 100%)', fg: '#f4f4f5', a: '#e7c99a'},
  terra: {name: 'Terra', bg: 'radial-gradient(120% 90% at 50% 0%,#4a3222 0%,#24170f 60%,#150d08 100%)', fg: '#fbf3ea', a: '#f2c98f'},
  preto: {name: 'Preto', bg: '#000', fg: '#ffffff', a: '#ffd9a8'},
  claro: {name: 'Claro', bg: '#fbfaf8', fg: '#16110f', a: '#8a1f36', light: true}
};
const SYMBOLS = {
  cruz: '<path d="M24 5v38M13 16h22"/>',
  biblia: '<path d="M5 12c7-2.5 13-1.5 19 3 6-4.5 12-5.5 19-3v26c-7-2.5-13-1.5-19 3-6-4.5-12-5.5-19-3z"/><path d="M24 15v26"/>',
  pomba: '<path d="M8 27c7 1 12-3 16-10 1 6 6 10 14 9-4 5-10 8-17 7l-5 8-1-8c-3-1-5-3-7-6z"/><path d="M33 21l6-3"/>',
  chama: '<path d="M24 5c5 8 13 12 13 23a13 13 0 0 1-26 0c0-6 4-10 6-14 1 4 3 7 6 7 0-6-2-10 1-16z"/>',
  coroa: '<path d="M8 34 6 15l10 8 8-14 8 14 10-8-2 19z"/><path d="M8 41h32"/>',
  igreja: '<path d="M24 4v9M20 8h8M9 23l15-10 15 10M12 21v22h24V21M21 43v-9a3 3 0 0 1 6 0v9"/>'
};
const DEF = {church: 'Auditório Evangélico', place: 'Manaus · AM', waitTitle: '', waitText: 'Vinde a mim, todos os que estais cansados e sobrecarregados, e eu vos aliviarei.',
  waitRef: 'Mateus 11:28', symbol: 'cruz', logo: '', theme: 'vinho', bg: '', bgDim: 45, bgOnText: true, font: 'sans', size: 100, upper: false, showInfo: true};
let S = {...DEF, ...store.get('settings', {})};
const saveS = () => store.set('settings', S);

// ---------- dados ----------
const ABBR = 'Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap'.split(' ');
D.biblia.forEach((b, i) => {b.ab = ABBR[i]; b.key = norm(b.n.replace(/\s+/g, ''))});
let mine = store.get('songs', []);
const songs = {hinos: D.hinos, louvores: D.louvores, minhas: mine};
const indexSongs = () => {for (const k in songs) for (const h of songs[k]) h.hay = norm(h.n + ' ' + h.t + ' ' + h.v.join(' '))};
indexSongs();
let queue = store.get('queue', []);

// ---------- estado ----------
let tab = 'hinos', cur = null, live = null, mode = 'wait', bookSel = null, popup = null;

function songItem(kind, h) {
  const label = kind === 'hinos' ? 'Hino ' + h.n : kind === 'louvores' ? 'Louvor' : 'Minha música';
  return {key: kind + ':' + h.id, kind, title: h.t, label, sub: h.a, song: h,
    slides: h.v.map((t, i) => ({text: t, info: [kind === 'hinos' ? h.n + ' · ' + h.t : h.t, (i + 1) + '/' + h.v.length], bot: ''}))};
}
function chapterItem(bi, ci, vi = 0) {
  const b = D.biblia[bi], ref = b.n + ' ' + (ci + 1);
  return {key: `b:${bi}:${ci}`, kind: 'biblia', title: ref, label: 'Bíblia', sub: b.c[ci].length + ' versículos', bi, ci, start: vi,
    slides: b.c[ci].map((t, i) => ({text: t, num: i + 1, info: ['', ''], bot: ref + ':' + (i + 1), bible: true}))};
}
function itemFromKey(key) {
  const [k, a, c, v] = key.split(':');
  if (k === 'b') return D.biblia[+a]?.c[+c] ? chapterItem(+a, +c, +v || 0) : null;
  const h = songs[k]?.find(x => x.id === a);
  return h ? songItem(k, h) : null;
}
const baseKey = k => k.split(':').slice(0, 3).join(':');
function keyName(key) {
  const [k, a, c, v] = key.split(':');
  if (k === 'b') {const b = D.biblia[+a]; return b ? `${b.n} ${+c + 1}${v ? ':' + (+v + 1) : ''}` : '?'}
  const h = songs[k]?.find(x => x.id === a);
  return h ? (k === 'hinos' ? h.n + ' · ' : '') + h.t : '(removida)';
}

// ---------- telão ----------
function stageVars(st, forceText) {
  const t = THEMES[S.theme] || THEMES.vinho, useImg = S.bg && (forceText ? S.bgOnText : true);
  st.style.setProperty('--bg', useImg ? `url("${S.bg}")` : t.bg);
  st.style.setProperty('--dim', useImg ? S.bgDim / 100 : 0);
  st.style.setProperty('--fg', t.fg); st.style.setProperty('--a', t.a);
  st.style.setProperty('--sh', t.light && !useImg ? 0 : .4);
  st.classList.toggle('up', !!S.upper); st.classList.toggle('serif', S.font === 'serif');
}
function waitHTML() {
  const sym = S.symbol === 'logo' && S.logo ? `<img class="logo" src="${esc(S.logo)}" alt="">`
    : SYMBOLS[S.symbol] ? `<div class="sym"><svg viewBox="0 0 48 48">${SYMBOLS[S.symbol]}</svg></div>` : '';
  return `<div class="s-wait">${sym}<h1>${esc(S.waitTitle || S.church)}</h1>${S.place ? `<div class="loc">${esc(S.place)}</div>` : ''}
    ${S.waitText ? `<hr><p>${esc(S.waitText)}</p>` : ''}${S.waitRef ? `<small>${esc(S.waitRef)}</small>` : ''}</div>`;
}
function slideHTML(s) {
  return `<div class="lay"><div class="s-top">${S.showInfo ? `<span>${esc(s.info[0])}</span><span>${esc(s.info[1])}</span>` : ''}</div>
    <div class="s-main"><div class="s-text${s.bible ? ' b' : ''}">${esc(s.text)}</div></div><div class="s-bot">${esc(s.bot)}</div></div>`;
}
// desenha um estado no host: {mode, slide}
function paint(host, m, slide) {
  if (!host) return;
  let st = host.querySelector('.stage');
  if (!st) {st = host.ownerDocument.createElement('div'); st.className = 'stage'; host.replaceChildren(st)}
  const isText = m === 'slide' || m === 'clear';
  st.className = 'stage' + (m === 'black' ? ' black' : '');
  stageVars(st, isText);
  st.innerHTML = '<div class="bg"></div>' + (m === 'wait' ? waitHTML() : m === 'slide' && slide ? slideHTML(slide) : '');
  fit(st);
}
function fit(st) {  // maior fonte em que o texto cabe inteiro
  const t = st && st.querySelector('.s-text'); if (!t) return;
  const box = t.parentElement, cs = getComputedStyle(box), H = st.clientHeight;
  const W = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const Hb = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  let lo = H * .03, hi = H * .16 * S.size / 100;
  for (let i = 0; i < 14; i++) {
    const m = (lo + hi) / 2; t.style.fontSize = m + 'px';
    (t.scrollHeight <= Hb && t.scrollWidth <= W) ? lo = m : hi = m;
  }
  t.style.fontSize = lo + 'px';
}
const liveSlide = () => live ? live.item.slides[live.idx] : null;
function nextTarget() {
  if (!live) return cur ? {item: cur, idx: 0} : null;
  if (live.idx + 1 < live.item.slides.length) return {item: live.item, idx: live.idx + 1};
  const qi = queue.findIndex(k => baseKey(k) === live.item.key), nk = qi > -1 && queue[qi + 1];
  const it = nk && itemFromKey(nk);
  return it ? {item: it, idx: it.start || 0, fromQueue: true} : null;
}
function show() {
  const m = mode === 'slide' && !live ? 'wait' : mode;
  paint($('#live'), m, liveSlide());
  if (popup && !popup.closed) paint(popup.document.getElementById('st'), m, liveSlide());
  const nx = nextTarget();
  paint($('#nextScr'), nx ? 'slide' : 'black', nx && nx.item.slides[nx.idx]);
  $('#nextMeta').innerHTML = nx ? `<b>${esc(nx.fromQueue ? 'Próximo da ordem' : nx.item === live?.item ? 'Tela ' + (nx.idx + 1) + ' de ' + nx.item.slides.length : 'Comece por aqui')}</b>${esc(nx.item.title)}` : 'Nada na sequência';
  $$('#work [data-i]').forEach(el => el.classList.toggle('live', mode === 'slide' && live?.item.key === cur?.key && +el.dataset.i === live.idx));
  const off = mode === 'slide' && live && live.item.key !== cur?.key;
  $('#airbar').classList.toggle('show', !!off);
  if (off) $('#airtxt').textContent = `No ar: ${live.item.label === 'Bíblia' ? live.item.slides[live.idx].bot : live.item.title} · tela ${live.idx + 1} de ${live.item.slides.length}. As setas continuam controlando o telão.`;
  $('#bBlack').classList.toggle('on', mode === 'black'); $('#bWait').classList.toggle('on', mode === 'wait'); $('#bClear').classList.toggle('on', mode === 'clear');
  $('#monLive').classList.toggle('air', mode !== 'black');
  const on = popup && !popup.closed;
  $('#pill').classList.toggle('on', !!on); $('#pill span').textContent = on ? 'Telão conectado' : 'Telão desconectado';
  renderOrder();
}
new ResizeObserver(() => {fit($('#live .stage')); fit($('#nextScr .stage'))}).observe($('#live'));

function project(item, idx) {
  live = {item, idx: Math.max(0, Math.min(idx, item.slides.length - 1))}; mode = 'slide'; show();
  if (cur?.key === item.key) document.querySelector(`#work [data-i="${live.idx}"]`)?.scrollIntoView({block: 'nearest', behavior: 'smooth'});
}
function step(d) {
  if (mode !== 'slide' && live && d > 0) {mode = 'slide'; return show()}
  if (!live) {if (cur) project(cur, cur.start || 0); return}
  if (mode !== 'slide') {mode = 'slide'; return show()}
  const n = live.idx + d;
  if (n >= 0 && n < live.item.slides.length) return project(live.item, n);
  if (d > 0) {const nx = nextTarget(); if (nx?.fromQueue) {openItem(queue[queue.findIndex(k => baseKey(k) === live.item.key) + 1]); project(nx.item, nx.idx)}}
}
function setMode(m) {mode = mode === m ? (live ? 'slide' : 'wait') : m; show()}

// ---------- área central ----------
function openItem(key, keepScroll) {
  const it = itemFromKey(key); if (!it) return null;
  cur = it; if (it.kind === 'biblia') bookSel = it.bi;
  renderWork(); renderList();
  const sc = $('#work .slides');
  if (sc && !keepScroll) {  // corrige: abre sempre no topo (antes ficava rolado para baixo e parecia vazio)
    sc.scrollTop = 0;
    const tgt = live?.item.key === it.key ? live.idx : it.start;
    if (tgt) sc.querySelector(`[data-i="${tgt}"]`)?.scrollIntoView({block: 'center'});
  }
  return it;
}
function renderWork() {
  const w = $('#work');
  if (!cur) {
    w.innerHTML = `<div class="welcome"><span class="brand"><span class="mark" style="width:56px;height:56px;border-radius:16px;margin:auto">${ic('cross')}</span></span>
      <h2>Tudo pronto para o culto</h2><p>Escolha um hino ou uma passagem na coluna da esquerda.</p>
      <div class="steps">
       <div><b>1</b><p>Ligue o projetor como segunda tela e clique em <b>Abrir telão</b>.<br><small>${IS_APP ? 'O telão abre sozinho em tela cheia no projetor.' : 'Arraste a janela até o projetor e dê dois cliques nela.'}</small></p></div>
       <div><b>2</b><p>Monte a <b>ordem do culto</b> com o <b>+</b> ao lado de cada hino.</p></div>
       <div><b>3</b><p>Clique numa estrofe para mandar ao telão e avance com <kbd>→</kbd> ou com o passador.</p></div>
      </div></div>`;
    return show();
  }
  const bib = cur.kind === 'biblia', inQ = queue.some(k => baseKey(k) === cur.key);
  const acts = [
    `<button id="aQ" class="${inQ ? 'on' : ''}">${ic(inQ ? 'check' : 'plus')}${inQ ? 'Na ordem do culto' : 'Ordem do culto'}</button>`,
    bib ? `<button id="aPc" class="icon" title="Capítulo anterior">${ic('left')}</button><button id="aNc" class="icon" title="Próximo capítulo">${ic('right')}</button>` : '',
    !bib && cur.kind !== 'minhas' ? `<button id="aDup" title="Cria uma cópia em Minhas músicas para editar">${ic('copy')}Copiar e editar</button>` : '',
    cur.kind === 'minhas' ? `<button id="aEd">${ic('edit')}Editar</button>` : '',
    `<button id="aGo" class="pri">${ic('play')}Projetar do início</button>`
  ].join('');
  w.innerHTML = `<div class="whead"><div class="ttl"><div class="k">${esc(cur.label)}</div><h1>${esc(cur.title)}</h1>${cur.sub ? `<div class="a">${esc(cur.sub)}</div>` : ''}</div><div class="wact">${acts}</div></div>
    <div class="slides${bib ? ' verses' : ''}">${cur.slides.map((s, i) => bib
      ? `<div class="verse" data-i="${i}"><b>${s.num}</b><span>${esc(s.text)}</span><span class="tag">NO AR</span></div>`
      : `<div class="card" data-i="${i}"><span class="no">${i + 1}</span><span class="tag">NO AR</span>${esc(s.text)}</div>`).join('')}</div>`;
  show();
}
$('#work').addEventListener('click', e => {
  const s = e.target.closest('[data-i]'); if (s) return project(cur, +s.dataset.i);
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'aQ') {toggleQ(cur.kind === 'biblia' ? `${cur.key}:${live?.item.key === cur.key ? live.idx : 0}` : cur.key); renderWork()}
  if (b.id === 'aPc' || b.id === 'aNc') moveChapter(b.id === 'aNc' ? 1 : -1);
  if (b.id === 'aGo') project(cur, 0);
  if (b.id === 'aDup') editSong({t: cur.title, a: cur.sub || '', v: cur.song.v}, true);
  if (b.id === 'aEd') editSong(cur.song);
});
$('#bGoLive').onclick = () => live && openItem(live.item.key);
function moveChapter(d) {
  let bi = cur.bi, ci = cur.ci + d;
  if (ci < 0) {if (--bi < 0) return; ci = D.biblia[bi].c.length - 1}
  if (ci >= D.biblia[bi].c.length) {if (++bi >= D.biblia.length) return; ci = 0}
  openItem(`b:${bi}:${ci}`);
}

// ---------- ordem do culto ----------
function toggleQ(key) {
  const i = queue.findIndex(k => baseKey(k) === baseKey(key));
  queue = i > -1 ? queue.filter((_, j) => j !== i) : [...queue, key];
  store.set('queue', queue); renderList(); show();
  toast(i > -1 ? 'Removido da ordem do culto' : 'Adicionado à ordem do culto');
}
function renderOrder() {
  const el = $('#order');
  el.innerHTML = queue.length ? queue.map((k, i) => {
    const bk = baseKey(k);
    return `<div class="ord${cur?.key === bk ? ' cur' : ''}${mode === 'slide' && live?.item.key === bk ? ' live' : ''}" data-o="${i}"><span class="i0">${mode === 'slide' && live?.item.key === bk ? '●' : i + 1}</span><span class="t">${esc(keyName(k))}</span>
      <span class="b"><button data-mv="-1" title="Subir">${ic('up')}</button><button data-mv="1" title="Descer">${ic('down')}</button><button data-rm title="Tirar">${ic('x')}</button></span></div>`;
  }).join('') : `<p class="hint" style="margin:4px 2px">Use o <b>+</b> ao lado dos hinos para montar a sequência. No fim de cada hino, <kbd>→</kbd> segue para o próximo.</p>`;
  $('#bClearQ').hidden = !queue.length;
}
$('#order').addEventListener('click', e => {
  const r = e.target.closest('[data-o]'); if (!r) return;
  const i = +r.dataset.o, b = e.target.closest('button');
  if (b?.dataset.mv) {const j = i + +b.dataset.mv; if (j < 0 || j >= queue.length) return; [queue[i], queue[j]] = [queue[j], queue[i]]; store.set('queue', queue); return show()}
  if (b && 'rm' in b.dataset) {queue.splice(i, 1); store.set('queue', queue); renderList(); return show()}
  openItem(queue[i]);
});
$('#order').addEventListener('dblclick', e => {const r = e.target.closest('[data-o]'); if (r && !e.target.closest('button')) {const it = openItem(queue[+r.dataset.o]); it && project(it, it.start || 0)}});
$('#bClearQ').onclick = () => {queue = []; store.set('queue', queue); renderList(); show()};

// ---------- biblioteca ----------
function parseRef(q) {  // "jo 3 16", "1 co 13:4", "salmos 23"
  const m = q.toLowerCase().replace(/\s+/g, ' ').trim().match(/^([123]?\s?[a-zà-ú]+)\.?\s*(\d+)?(?:[\s:.,]+(\d+))?/);
  if (!m) return null;
  const raw = m[1].replace(/\s/g, ''), k = norm(raw);
  let bi = D.biblia.findIndex(b => b.ab.toLowerCase() === raw);  // "jo" = João, "jó" = Jó
  if (bi < 0) bi = D.biblia.findIndex(b => norm(b.ab) === k);
  if (bi < 0) bi = D.biblia.findIndex(b => b.key.startsWith(k));
  return bi < 0 ? null : {bi, c: m[2] ? +m[2] : null, v: m[3] ? +m[3] : null};
}
const PH = {hinos: 'Número, título ou trecho do hino', louvores: 'Título ou trecho do louvor', minhas: 'Buscar nas suas músicas', biblia: 'Ex.: Jo 3 16 · Sl 23 · 1 Co 13:4'};
function renderList() {
  const q = $('#q').value.trim(), L = $('#list');
  $('#libbar').innerHTML = tab === 'minhas' ? `<button class="pri" id="lNew">${ic('plus')}Nova música</button>` : '';
  if (tab === 'biblia') {
    const r = q ? parseRef(q) : null, bi = q ? r?.bi : bookSel;
    $('#count').textContent = '';
    if (bi == null) {
      L.innerHTML = (q ? `<div class="empty">Livro não encontrado. Tente “Jo 3 16” ou “Salmos 23”.</div>` : '') +
        ['Antigo Testamento', 'Novo Testamento'].map((t, s) => `<div class="sec">${t}</div><div class="grid">${D.biblia.slice(s ? 39 : 0, s ? 66 : 39).map((b, j) =>
          `<button data-book="${j + (s ? 39 : 0)}" title="${esc(b.n)}">${esc(b.ab)}</button>`).join('')}</div>`).join('');
    } else {
      const b = D.biblia[bi];
      L.innerHTML = `<div class="sec" style="display:flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-size:14px;color:var(--ink)"><button class="ghost icon" data-back title="Voltar aos livros">${ic('left')}</button>${esc(b.n)}</div>
        <div class="grid">${b.c.map((_, i) => `<button data-ch="${bi}:${i}" class="${cur?.key === `b:${bi}:${i}` ? 'on' : ''}">${i + 1}</button>`).join('')}</div>` +
        (q && r ? `<p class="hint" style="padding:12px 8px">Tecle <kbd>Enter</kbd> para abrir ${esc(b.n)} ${r.c || 1}${r.v ? ':' + r.v : ''}${r.v ? ' e projetar' : ''}.</p>` : '');
    }
    return;
  }
  const n = norm(q), all = songs[tab];
  let res = !q ? all : /^\d+$/.test(q) && tab === 'hinos' ? all.filter(h => String(h.n).startsWith(q)).sort((a, b) => (b.n == q) - (a.n == q))
    : all.filter(h => n.split(' ').every(w => h.hay.includes(w)));
  const total = res.length; res = res.slice(0, 300);
  $('#count').textContent = q ? `${total} encontrado${total === 1 ? '' : 's'}` : `${total} ${tab === 'hinos' ? 'hinos' : tab === 'louvores' ? 'louvores' : 'músicas suas'}`;
  L.innerHTML = res.map(h => {
    const key = tab + ':' + h.id, inQ = queue.some(k => baseKey(k) === key);
    return `<div class="row${cur?.key === key ? ' cur' : ''}" data-key="${esc(key)}" tabindex="0"><span class="n">${tab === 'hinos' ? h.n : '♪'}</span>
      <span><span class="t" style="display:block">${esc(h.t)}</span><span class="s" style="display:block">${esc(h.v[0].split('\n')[0])}</span></span>
      <button class="add${inQ ? ' in' : ''}" data-q="${esc(key)}" title="${inQ ? 'Tirar da' : 'Pôr na'} ordem do culto">${ic(inQ ? 'check' : 'plus')}</button></div>`;
  }).join('') + (total > 300 ? `<p class="hint" style="padding:8px">Mostrando 300. Refine a busca.</p>` : '')
    + (!total ? `<div class="empty">${tab === 'minhas' && !q ? 'Você ainda não adicionou músicas.<br>Clique em <b>Nova música</b> para criar a primeira.' : 'Nada encontrado.'}</div>` : '');
}
$('#list').addEventListener('click', e => {
  const t = e.target.closest('button,[data-key]'); if (!t) return;
  if (t.dataset.q) return toggleQ(t.dataset.q);
  if (t.dataset.key) return openItem(t.dataset.key);
  if (t.dataset.book) {bookSel = +t.dataset.book; $('#q').value = ''; return renderList()}
  if ('back' in t.dataset) {bookSel = null; $('#q').value = ''; return renderList()}
  if (t.dataset.ch) {$('#q').value = ''; openItem('b:' + t.dataset.ch)}
});
$('#libbar').addEventListener('click', e => {if (e.target.closest('#lNew')) editSong(null)});
$('#list').addEventListener('dblclick', e => {const r = e.target.closest('[data-key]'); if (r && !e.target.closest('button') && openItem(r.dataset.key)) project(cur, 0)});
$('#list').addEventListener('keydown', e => {const r = e.target.closest('[data-key]'); if (r && e.key === 'Enter') openItem(r.dataset.key)});
$('#q').addEventListener('input', renderList);
$('#q').addEventListener('keydown', e => {
  if (e.key === 'Escape') {$('#q').value = ''; renderList(); return $('#q').blur()}
  if (e.key !== 'Enter') return;
  if (tab === 'biblia') {
    const r = parseRef($('#q').value); if (!r) return;
    const c = Math.min(Math.max((r.c || 1) - 1, 0), D.biblia[r.bi].c.length - 1);
    $('#q').value = '';
    openItem(`b:${r.bi}:${c}:${r.v ? r.v - 1 : 0}`); if (r.v) project(cur, r.v - 1);
  } else {
    const f = $('#list [data-key]'); if (f) openItem(f.dataset.key);  // abre; projeta só quando o operador mandar
  }
  $('#q').blur();
});
function setTab(t) {
  tab = t; $$('#tabs button').forEach(x => x.classList.toggle('on', x.dataset.tab === t));
  $('#q').value = ''; $('#q').placeholder = PH[t]; renderList();
}
$('#tabs').addEventListener('click', e => {const b = e.target.closest('[data-tab]'); if (b) {setTab(b.dataset.tab); $('#q').focus()}});

// ---------- minhas músicas ----------
let editing = null;
const splitV = txt => txt.replace(/\r/g, '').split(/\n\s*\n/).map(s => s.split('\n').map(l => l.trim()).join('\n').trim()).filter(Boolean);
function editSong(h, copy) {
  editing = copy || !h ? null : h;
  $('#edTitle').textContent = editing ? 'Editar música' : copy ? 'Copiar para Minhas músicas' : 'Nova música';
  $('#edT').value = h?.t || ''; $('#edA').value = h?.a || ''; $('#edV').value = h ? h.v.join('\n\n') : '';
  $('#edDel').hidden = !editing; edPreview(); openM('mEd'); setTimeout(() => $('#edT').focus(), 50);
}
function edPreview() {
  const v = splitV($('#edV').value);
  $('#edCount').textContent = v.length ? `· ${v.length} tela${v.length > 1 ? 's' : ''}` : '';
  paint($('#pvEd'), v.length ? 'slide' : 'wait', v.length && {text: v[0], info: [$('#edT').value, '1/' + v.length], bot: ''});
}
$('#edV').addEventListener('input', edPreview); $('#edT').addEventListener('input', edPreview);
function saveSong() {
  const t = $('#edT').value.trim(), v = splitV($('#edV').value);
  if (!t || !v.length) {toast('Preencha o título e a letra.'); return null}
  const h = editing || {id: 'm' + Date.now().toString(36), n: 0};
  Object.assign(h, {t, a: $('#edA').value.trim(), v});
  if (!editing) mine.push(h);
  mine.sort((a, b) => a.t.localeCompare(b.t, 'pt'));
  store.set('songs', mine); indexSongs(); closeM('mEd');
  setTab('minhas'); openItem('minhas:' + h.id); toast('Música salva em Minhas músicas');
  return h;
}
$('#edSave').onclick = saveSong;
$('#edSend').onclick = () => {const h = saveSong(); if (h) suggest(h)};
$('#edDel').onclick = () => {
  if (!editing || !window.confirm(`Excluir “${editing.t}” das suas músicas?`)) return;
  mine.splice(mine.indexOf(editing), 1); store.set('songs', mine);
  queue = queue.filter(k => baseKey(k) !== 'minhas:' + editing.id); store.set('queue', queue);
  if (cur?.key === 'minhas:' + editing.id) cur = null;
  closeM('mEd'); renderWork(); renderList(); toast('Música excluída');
};

// ---------- sugestão para o Auditório ----------
let sugg = null;
function suggest(h) {
  sugg = h; $('#sdSong').value = h.t; $('#sdChurch').value = S.church === DEF.church ? '' : S.church; $('#sdPlace').value = S.place === DEF.place ? '' : S.place; $('#sdWho').value = '';
  $('#sdWa').hidden = !C.suggest?.whatsapp; $('#sdMail').hidden = !C.suggest?.email; openM('mSend');
}
function suggText() {
  return `Sugestão de música para o Projetor do Culto\n\nTítulo: ${sugg.t}${sugg.a ? '\nAutor: ' + sugg.a : ''}\nIgreja: ${$('#sdChurch').value || '-'} (${$('#sdPlace').value || '-'})\nContato: ${$('#sdWho').value || '-'}\n\nLetra:\n\n${sugg.v.join('\n\n')}`;
}
function openLink(url) {if (IS_APP) window.desktop.openExternal(url); else window.open(url, '_blank', 'noopener')}
$('#sdWa').onclick = () => {openLink(`https://wa.me/${C.suggest.whatsapp}?text=${encodeURIComponent(suggText())}`); closeM('mSend')};
$('#sdMail').onclick = () => {openLink(`mailto:${C.suggest.email}?subject=${encodeURIComponent('Sugestão de música: ' + sugg.t)}&body=${encodeURIComponent(suggText())}`); closeM('mSend')};

// ---------- personalizar ----------
function renderSettings() {
  $$('#mSet [data-s]').forEach(el => {const k = el.dataset.s; el.type === 'checkbox' ? el.checked = !!S[k] : el.value = S[k]});
  $('#dimv').textContent = S.bgDim + '%'; $('#sizev').textContent = S.size + '%';
  $('#themes').innerHTML = Object.entries(THEMES).map(([k, t]) => `<button data-theme="${k}" class="${S.theme === k ? 'on' : ''}" style="background:${t.bg};color:${t.fg}">${t.name}</button>`).join('');
  $('#symbols').innerHTML = [['none', 'Nenhum'], ...Object.keys(SYMBOLS).map(k => [k, k[0].toUpperCase() + k.slice(1).replace('Biblia', 'Bíblia')]), ['logo', 'Logotipo']]
    .map(([k, n]) => `<button data-sym="${k}" class="${S.symbol === k ? 'on' : ''}"${k === 'logo' && !S.logo ? ' disabled title="Envie um logotipo primeiro"' : ''}>${k !== 'none' && k !== 'logo' ? `<svg class="i" viewBox="0 0 48 48" style="stroke-width:3">${SYMBOLS[k]}</svg>` : ''}${n}</button>`).join('');
  $('#thLogo').style.backgroundImage = S.logo ? `url("${S.logo}")` : ''; $('#thLogo').style.backgroundSize = 'contain';
  $('#thBg').style.backgroundImage = S.bg ? `url("${S.bg}")` : '';
  paint($('#pvWait'), 'wait'); paint($('#pvText'), 'slide', {text: 'Grandioso és Tu, ó Deus eterno,\nA Ti louvamos com todo o amor;', info: ['12 · Hino de exemplo', '1/4'], bot: ''});
  $('#brandChurch').textContent = S.church || 'Sua igreja';
}
function applyS() {saveS(); renderSettings(); show()}
$('#mSet').addEventListener('input', e => {
  const el = e.target.closest('[data-s]'); if (!el) return;
  S[el.dataset.s] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value; applyS();
});
$('#mSet').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.theme) {S.theme = b.dataset.theme; applyS()}
  if (b.dataset.sym) {S.symbol = b.dataset.sym; applyS()}
  if (b.dataset.img) pickImage(b.dataset.img);
  if (b.dataset.imgdel) {S[b.dataset.imgdel] = ''; if (b.dataset.imgdel === 'logo' && S.symbol === 'logo') S.symbol = 'cruz'; applyS()}
});
function pickImage(kind) {
  const f = $('#file'); f.accept = 'image/*'; f.value = '';
  f.onchange = () => {
    const file = f.files[0]; if (!file) return;
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {  // reduz para caber na memória do app
      const max = kind === 'bg' ? 1920 : 900, k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      S[kind] = kind === 'bg' ? c.toDataURL('image/jpeg', .84) : c.toDataURL('image/png');
      if (kind === 'logo') S.symbol = 'logo';
      applyS(); toast(kind === 'bg' ? 'Imagem de fundo aplicada' : 'Logotipo aplicado');
    };
    img.onerror = () => toast('Não consegui abrir essa imagem.');
    img.src = url;
  };
  f.click();
}
$('#bExport').onclick = () => {
  const blob = new Blob([JSON.stringify({app: 'projetor-do-culto', v: 1, settings: S, songs: mine, queue}, null, 1)], {type: 'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `projetor-do-culto-${(S.church || 'igreja').replace(/[^\w]+/g, '-').toLowerCase()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$('#bImport').onclick = () => {
  const f = $('#file'); f.accept = '.json,application/json'; f.value = '';
  f.onchange = async () => {
    try {
      const d = JSON.parse(await f.files[0].text());
      if (d.app !== 'projetor-do-culto') throw 0;
      S = {...DEF, ...d.settings};
      const ids = new Set(mine.map(h => h.id));
      for (const h of d.songs || []) if (h?.id && h.t && Array.isArray(h.v) && !ids.has(h.id)) mine.push({id: String(h.id), n: 0, t: String(h.t), a: String(h.a || ''), v: h.v.map(String)});
      store.set('songs', mine); indexSongs();
      if (Array.isArray(d.queue)) {queue = d.queue.filter(k => typeof k === 'string'); store.set('queue', queue)}
      applyS(); renderList(); toast('Arquivo importado');
    } catch {toast('Esse arquivo não é uma cópia do Projetor do Culto.')}
  };
  f.click();
};
$('#bReset').onclick = () => {if (window.confirm('Voltar a aparência ao padrão? Suas músicas e a ordem do culto ficam.')) {S = {...DEF}; applyS()}};
$('#bSet').onclick = () => {renderSettings(); openM('mSet')};

// ---------- janelas ----------
function openM(id) {$('#' + id).classList.add('show'); if (id === 'mSet') requestAnimationFrame(renderSettings)}
function closeM(id) {$('#' + id).classList.remove('show')}
$$('.modal').forEach(m => m.addEventListener('click', e => {if (e.target === m || e.target.closest('[data-close]')) m.classList.remove('show')}));
let tt; function toast(msg) {const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600)}
$('#bHelp').onclick = () => openM('mHelp');
$('#ver').textContent = 'Versão ' + C.version + (IS_APP ? ' · aplicativo' : ' · online');

// ---------- projeção ----------
$('#bFull').onclick = () => {
  const el = $('#live');
  Promise.resolve().then(() => el.requestFullscreen()).catch(() => toast('O navegador não permitiu a tela cheia aqui.'));
};
$('#bWin').onclick = openTelao;
function openTelao() {
  if (popup && !popup.closed) {popup.focus(); return}
  try {popup = window.open('', 'telao', 'popup,width=1280,height=720')} catch {popup = null}
  if (!popup) return toast('O navegador bloqueou a janela do telão. Permita pop-ups para este site e tente de novo.');
  const d = popup.document;
  d.open(); d.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><base href="${esc(location.href)}"><title>Telão · ${esc(S.church)}</title>
    <link rel="stylesheet" href="stage.css"><style>html,body{margin:0;height:100%;background:#000;overflow:hidden;cursor:none}#st{height:100%}</style></head>
    <body><div id="st"></div></body></html>`);
  d.close();
  d.addEventListener('dblclick', () => Promise.resolve().then(() => d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => {}));
  d.addEventListener('keydown', onKey);
  const popRO = new popup.ResizeObserver(() => fit(d.querySelector('.stage')));
  popRO.observe(d.getElementById('st'));
  popup.addEventListener('beforeunload', () => setTimeout(show, 100));
  (d.fonts?.ready || Promise.resolve()).then(() => fit(d.querySelector('.stage')));
  toast(IS_APP ? 'Telão aberto na segunda tela' : 'Arraste a janela até o projetor e dê dois cliques nela');
  show();
}
$('#bPrev').onclick = () => step(-1);
$('#bNext').onclick = () => step(1);
$('#bBlack').onclick = () => setMode('black');
$('#bWait').onclick = () => setMode('wait');
$('#bClear').onclick = () => setMode('clear');

function onKey(e) {
  if ($('.modal.show')) {if (e.key === 'Escape') $$('.modal.show').forEach(m => m.classList.remove('show')); return}
  const typing = e.target.matches?.('input,select,textarea') && e.target.type !== 'range' && e.target.type !== 'checkbox';
  const k = e.key;
  if (k === 'PageDown' || (!typing && (k === 'ArrowRight' || k === 'ArrowDown' || k === ' '))) {e.preventDefault(); return step(1)}
  if (k === 'PageUp' || (!typing && (k === 'ArrowLeft' || k === 'ArrowUp'))) {e.preventDefault(); return step(-1)}
  if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
  const l = k.toLowerCase();
  if (l === 'b' || k === '.') setMode('black');
  else if (l === 'e') setMode('wait');
  else if (l === 'l') setMode('clear');
  else if (l === 'f') $('#bFull').click();
  else if (l === 't') openTelao();
  else if (k === '/') {e.preventDefault(); $('#q').focus()}
  else if (k === '?') openM('mHelp');
  else if (/^[1-9]$/.test(k) && live) project(live.item, +k - 1);
}
document.addEventListener('keydown', onKey);

// ---------- baixar / instalar ----------
let installEv = null;
if (!IS_APP) {
  $('#bDown').hidden = false;
  $('#dlWin').href = C.downloads.win; if (C.downloads.mac) $('#dlMac').href = C.downloads.mac; else {$('#dlMac').removeAttribute('href'); $('#dlMac').style.opacity = .55; $('#dlMac span').textContent = 'Em breve. Enquanto isso, use a versão online no Mac.'}
  $('#bDown').onclick = () => openM('mDown');
  addEventListener('beforeinstallprompt', e => {e.preventDefault(); installEv = e; $('#pwaNote').hidden = false});
  $('#bPwa').onclick = () => installEv?.prompt();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
if (IS_APP && window.desktop.onTelao) window.desktop.onTelao(openTelao);  // menu do app / atalho

if (!D.hinos.length) toast('Arquivo data.js não encontrado.');
setTab('hinos'); renderWork(); show();
}
