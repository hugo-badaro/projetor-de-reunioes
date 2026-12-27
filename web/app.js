/* Projetor de Reuniões — painel do operador.
   O telão (prévia, tela cheia e janela do projetor) é sempre desenhado por paint(). O que está "no ar" (live)
   é independente do que está aberto no centro (cur): o operador prepara o próximo item sem mexer no telão. */
(async () => {
const D = window.DATA || {hinos: [], louvores: [], biblia: []};
const C = window.CONFIG || {suggest: {}, downloads: {}};
const IS_APP = !!window.desktop;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const ic = n => `<svg class="i"><use href="#i-${n}"/></svg>`;
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
let tt; const toast = msg => {const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2800)};
const store = {
  get(k, d) {try {const v = localStorage.getItem('pc.' + k); return v == null ? d : JSON.parse(v)} catch {return d}},
  set(k, v) {try {localStorage.setItem('pc.' + k, JSON.stringify(v)); return true} catch {toast('Não foi possível salvar: memória cheia.'); return false}}
};

// ---------- fotos: guardadas no IndexedDB (cabe muito mais que o localStorage) ----------
const IMG = new Map();
const dbp = new Promise(res => {
  try {const r = indexedDB.open('projetor', 2); r.onupgradeneeded = () => {for (const n of ['img', 'bib']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n)}; r.onsuccess = () => res(r.result); r.onerror = () => res(null)} catch {res(null)}
});
const db = await dbp;
if (db) await new Promise(res => {
  const c = db.transaction('img').objectStore('img').openCursor();
  c.onsuccess = () => {const x = c.result; if (x) {IMG.set(x.key, x.value); x.continue()} else res()};
  c.onerror = res;
});
const UB = [];  // Bíblias que o usuário adicionou por arquivo
if (db?.objectStoreNames.contains('bib')) await new Promise(res => {
  const c = db.transaction('bib').objectStore('bib').openCursor();
  c.onsuccess = () => {const x = c.result; if (x) {UB.push(x.value); x.continue()} else res()};
  c.onerror = res;
});
const bibTx = (mode, fn) => new Promise(res => {if (!db?.objectStoreNames.contains('bib')) return res(false); const t = db.transaction('bib', mode); fn(t.objectStore('bib')); t.oncomplete = () => res(true); t.onerror = t.onabort = () => res(false)});
function imgPut(data, id = uid('i')) {
  IMG.set(id, data);
  if (db) db.transaction('img', 'readwrite').objectStore('img').put(data, id);
  else toast('Este navegador não guarda fotos: elas somem ao fechar.');
  return id;
}
const imgURL = id => !id ? '' : id.startsWith('fundos/') || id.startsWith('estudo-img/') ? id : IMG.get(id) || '';  // fundos/ = foto da galeria que vem com o app
const FUNDOS = window.FUNDOS || [];
let galTo = 'wait';

// ---------- configurações ----------
const THEMES = {
  azul: {name: 'Azul', bg: 'radial-gradient(120% 95% at 50% 0%,#2b4fb5 0%,#15307a 55%,#0b1b4a 100%)', fg: '#ffffff', a: '#b9ccff'},
  noite: {name: 'Noite', bg: 'radial-gradient(120% 90% at 50% 0%,#1c2a4f 0%,#0d1428 60%,#070b17 100%)', fg: '#f5f7ff', a: '#9fc1ff'},
  vinho: {name: 'Vinho', bg: 'radial-gradient(120% 90% at 50% 0%,#3a1420 0%,#1c0b11 60%,#120609 100%)', fg: '#fbf6f1', a: '#f0b7c4'},
  verde: {name: 'Verde', bg: 'radial-gradient(120% 90% at 50% 0%,#14523f 0%,#0b2b22 60%,#061712 100%)', fg: '#f3fbf8', a: '#9fe3c9'},
  grafite: {name: 'Grafite', bg: 'radial-gradient(120% 90% at 50% 0%,#33363d 0%,#1a1c20 60%,#0f1013 100%)', fg: '#f4f4f5', a: '#e7c99a'},
  terra: {name: 'Terra', bg: 'radial-gradient(120% 90% at 50% 0%,#4a3222 0%,#24170f 60%,#150d08 100%)', fg: '#fbf3ea', a: '#f2c98f'},
  preto: {name: 'Preto', bg: '#000', fg: '#ffffff', a: '#ffd9a8'},
  claro: {name: 'Claro', bg: '#fbfaf8', fg: '#14183a', a: '#22409a', light: true}
};
const FONTS = {montserrat: ['Montserrat', 'Montserrat (moderna)'], sans3: ['Source Sans 3', 'Source Sans (clássica)'], nunito: ['Nunito', 'Nunito (suave)'], lora: ['Lora', 'Lora (com serifa)'], serif4: ['Source Serif 4', 'Source Serif (tradicional)']};
const UIFONTS = {manrope: 'Manrope', inter: 'Inter', sans3: 'Source Sans'};
const UICOLORS = {azul: ['Azul', '#2a4cb0'], vinho: ['Vinho', '#8a2a3e'], verde: ['Verde', '#1f6f5c'], grafite: ['Grafite', '#3c414b']};
const TEMPLE = '<path d="M4 13h56v8H4z"/><path d="M11 21v33h42V21"/><path d="M15 34h9v9h-9zM19.5 34v9M15 38.5h9M40 33h9v9h-9zM44.5 33v9M40 37.5h9"/><path d="M27 31h10v23H27zM32 31v23M30.5 42v2M33.5 42v2"/><path d="M14 49h10M15 49v5M23 49v5M40 49h10M41 49v5M49 49v5M3 54h58"/>';
const SYMBOLS = {
  templo: ['Templo', TEMPLE, 64],
  cruz: ['Cruz', '<path d="M24 5v38M13 16h22"/>', 48],
  biblia: ['Bíblia', '<path d="M5 12c7-2.5 13-1.5 19 3 6-4.5 12-5.5 19-3v26c-7-2.5-13-1.5-19 3-6-4.5-12-5.5-19-3z"/><path d="M24 15v26"/>', 48],
  pomba: ['Pomba', '<path d="M8 27c7 1 12-3 16-10 1 6 6 10 14 9-4 5-10 8-17 7l-5 8-1-8c-3-1-5-3-7-6z"/><path d="M33 21l6-3"/>', 48],
  chama: ['Chama', '<path d="M24 5c5 8 13 12 13 23a13 13 0 0 1-26 0c0-6 4-10 6-14 1 4 3 7 6 7 0-6-2-10 1-16z"/>', 48],
  coroa: ['Coroa', '<path d="M8 34 6 15l10 8 8-14 8 14 10-8-2 19z"/><path d="M8 41h32"/>', 48]
};
const DEF = {
  church: 'Auditório Evangélico', place: 'Manaus · AM',
  meetings: 'Reunião de pregação do Evangelho\nReunião de estudo da Palavra\nReunião de oração\nCeia do Senhor\nEscola bíblica\nReunião de jovens', meeting: '',
  uiMode: 'dark', uiColor: 'azul', uiFont: 'manrope',
  theme: 'azul', img: {}, logo: '', bgDim: 45,
  font: 'montserrat', weight: 650, size: 100, sizeBible: 100, sizeDeck: 100, sizeRef: 70, awake: true, upper: false, showInfo: true,
  bible: 'blivre', wj: true, showVer: false, cues: true, ital: true, stanza: true, telaoDisp: 'auto', appSym: 'templo', lang: 'pt',
  waitTitle: '', waitText: 'Vinde a mim, todos os que estais cansados e sobrecarregados, e eu vos aliviarei.', waitRef: 'Mateus 11:28', symbol: 'templo', showMeeting: true
};
const LANGDEF = {pt: {waitText: DEF.waitText, waitRef: DEF.waitRef, meetings: DEF.meetings},
  en: {waitText: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.', waitRef: 'Matthew 11:28',
    meetings: 'Gospel preaching meeting\nBible study meeting\nPrayer meeting\nLord’s Supper\nBible school\nYouth meeting'}};
let S = {...DEF, ...store.get('settings', {})};
// migração da versão 1.0 (fotos dentro das configurações, nomes de fonte antigos)
if (typeof S.bg === 'string' && S.bg.startsWith('data:')) {const id = imgPut(S.bg); S.img = {wait: id, ...(S.bgOnText ? {song: id, bible: id} : {})}}
if (typeof S.logo === 'string' && S.logo.startsWith('data:')) S.logo = imgPut(S.logo);
delete S.bg; delete S.bgOnText;
if (S.font === 'sans') S.font = 'sans3'; if (S.font === 'serif') S.font = 'serif4';
if (!FONTS[S.font]) S.font = 'montserrat';
S.img = S.img || {};
const meetingList = () => S.meetings.split('\n').map(x => x.trim()).filter(Boolean);
const saveS = () => store.set('settings', S);
saveS();

// ---------- dados ----------
const ABBR = 'Gn Êx Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Rs 2Rs 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap'.split(' ');
const ABBR_EN = 'Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'.split(' ');
// versões da Bíblia: só traduções de domínio público ou licença livre (as outras exigem licença da editora)
const BV = {blivre: ['Bíblia Livre', 'BLIVRE', 'pt', 'CC BY 3.0 BR'], bpm: ['Bíblia Portuguesa Mundial', 'BPM', 'pt', 'Domínio público'], onbv: ['Nova Bíblia Viva', 'NBV', 'pt', 'Biblica, CC BY-SA 4.0'],
  kjv: ['King James Version', 'KJV', 'en', 'Domínio público'], bsb: ['Berean Standard Bible', 'BSB', 'en', 'Domínio público']};
const BIBLIAS = window.BIBLIAS = window.BIBLIAS || {};
BIBLIAS.blivre = D.biblia;
const API = window.APIBIBLE, APITOK = {};  // Bíblias do api.bible: selos do FUMS por versão
// Bíblia do api.bible baixada: só fica disponível enquanto o texto guardado está dentro dos 30 dias da licença
function registrarApi(r) {
  if (API.vencida(r.baixadoEm)) {delete BV[r.id]; delete BIBLIAS[r.id]; delete APITOK[r.id]; return}
  BV[r.id] = [r.name, r.abbr, 'pt', r.credito]; BIBLIAS[r.id] = r.books; APITOK[r.id] = r.tokens;
}
for (const r of UB) {if (r.api) registrarApi(r); else {BV[r.id] = [r.name, r.abbr, r.lang, 'Adicionada por você']; BIBLIAS[r.id] = r.books}}
let BIB = D.biblia;
const prepBible = (books, lang) => books.forEach((b, i) => {b.ab = (lang === 'en' ? ABBR_EN : ABBR)[i]; b.key = norm(b.n.replace(/\s+/g, ''))});
prepBible(BIB, 'pt');
async function useBible(id) {
  if (!BV[id]) id = 'blivre';
  if (!BIBLIAS[id]) try {await loadScript('biblias/' + id + '.js')} catch {toast('Não consegui carregar essa versão da Bíblia.'); return}
  BIB = BIBLIAS[id]; if (!BIB.ready) {prepBible(BIB, BV[id][2]); BIB.ready = true}
  S.bible = id; saveS();
  if (live?.item.kind === 'biblia') {const it = chapterItem(live.item.bi, live.item.ci); live = {item: it, idx: Math.min(live.idx, it.slides.length - 1)}}
  if (cur?.kind === 'biblia') openItem(`b:${cur.bi}:${cur.ci}`, true); else renderList();
  show(); if ($('#mSet').classList.contains('show')) renderSettings();
}
const loadScript = src => new Promise((ok, no) => {const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = no; document.head.append(e)});
let mine = store.get('songs', []), decks = store.get('decks', []);
const songs = {hinos: D.hinos, louvores: D.louvores, minhas: mine};
const plainSong = t => String(t).replace(/\*\*/g, '').replace(/_([^_\n]+)_/g, '$1').replace(/\[[^\]\n]*\]/g, ' ');
const indexSongs = () => {for (const k in songs) for (const h of songs[k]) h.hay = norm(h.n + ' ' + h.t + ' ' + (h.ref || '') + ' ' + h.v.map(plainSong).join(' '))};
indexSongs();
let queue = store.get('queue', []);
let log = store.get('log', []);

// ---------- estado ----------
let tab = 'hinos', cur = null, live = null, mode = 'wait', bookSel = null, popup = null;

function songItem(kind, h) {
  const label = kind === 'hinos' ? 'Hino ' + h.n : kind === 'louvores' ? 'Louvor ' + h.n : h.k === 'louvor' ? 'Novo louvor' : 'Novo hino';
  const refrain = t => {const ls = t.split('\n').filter(l => l.trim() && !/^\s*\[[^\]]+\]\s*$/.test(l)); return ls.length > 0 && ls.every(l => /^_[^_]+_(\s*\[\dx\])?$/.test(l.trim()))};
  return {key: kind + ':' + h.id, kind, title: h.t, label, sub: h.a, ini: h.ini, ref: h.ref, nota: h.nota, song: h,
    slides: h.v.map((t, i) => ({k: 'song', text: t, sn: h.sn?.[i] || '', refrain: refrain(t), info: [kind === 'hinos' ? h.n + ' · ' + h.t : h.t, (i + 1) + '/' + h.v.length], bot: ''}))};
}
function deckItem(d) {
  return {key: 'conteudos:' + d.id, kind: 'conteudos', title: d.t, label: 'Slides próprios', sub: d.slides.length + ' slide' + (d.slides.length > 1 ? 's' : ''), deck: d,
    slides: d.slides.map((s, i) => ({k: 'deck', ...s, text: s.text || '', info: [d.t, (i + 1) + '/' + d.slides.length], bot: ''}))};
}
function chapterItem(bi, ci, vi = 0) {
  const b = BIB[bi], ref = b.n + ' ' + (ci + 1);
  return {key: `b:${bi}:${ci}`, kind: 'biblia', title: ref, label: 'Bíblia', sub: b.c[ci].length + ' versículos', bi, ci, start: vi,
    slides: b.c[ci].map((t, i) => ({k: 'bible', text: t, num: i + 1, info: ['', ''], bot: ref + ':' + (i + 1) + (APITOK[S.bible] ? ' · ' + BV[S.bible][3] : S.showVer ? ' · ' + BV[S.bible][1] : '')}))};  // versões do api.bible sempre mostram o crédito de copyright
}
function itemFromKey(key) {
  const [k, a, c, v] = key.split(':');
  if (k === 'b') return BIB[+a]?.c[+c] ? chapterItem(+a, +c, +v || 0) : null;
  if (k === 'estudo') return window.ESTUDO?.[+a] ? estudoItem(+a) : null;
  if (k === 'conteudos') {const d = decks.find(x => x.id === a); return d && d.slides.length ? deckItem(d) : null}
  const h = songs[k]?.find(x => x.id === a);
  return h ? songItem(k, h) : null;
}
const baseKey = k => k.split(':').slice(0, 3).join(':');
function keyName(key) {
  const [k, a, c, v] = key.split(':');
  if (k === 'b') {const b = BIB[+a]; return b ? `${b.n} ${+c + 1}${v != null && v !== '' ? ':' + (+v + 1) : ''}` : '?'}
  if (k === 'conteudos') return decks.find(x => x.id === a)?.t || '(slides excluídos)';
  const h = songs[k]?.find(x => x.id === a);
  return h ? (k === 'hinos' ? h.n + ' · ' : '') + h.t : '(removida)';
}

// ---------- telão ----------
function stageVars(st, ctx, slideImg) {
  const t = THEMES[S.theme] || THEMES.azul, img = slideImg || imgURL(S.img[ctx]);
  st.style.setProperty('--bg', img ? `url("${img}")` : t.bg);
  st.style.setProperty('--dim', img ? S.bgDim / 100 : 0);
  st.style.setProperty('--fg', img && t.light ? '#fff' : t.fg); st.style.setProperty('--a', img && t.light ? '#cfe0ff' : t.a);
  st.style.setProperty('--sh', t.light && !img ? 0 : .4);
  st.style.setProperty('--font', `"${FONTS[S.font][0]}"`); st.style.setProperty('--w', S.font === 'serif4' ? 600 : S.weight);
  st.classList.toggle('up', !!S.upper);
}
function symbolHTML() {
  if (S.symbol === 'logo' && imgURL(S.logo)) return `<img class="logo" src="${imgURL(S.logo)}" alt="">`;
  const s = SYMBOLS[S.symbol]; return s ? `<div class="sym"><svg viewBox="0 0 ${s[2]} ${s[2]}">${s[1]}</svg></div>` : '';
}
function waitHTML() {
  return `<div class="s-wait">${symbolHTML()}<h1>${esc(S.waitTitle || S.church)}</h1>${S.place ? `<div class="loc">${esc(S.place)}</div>` : ''}
    ${S.showMeeting && S.meeting ? `<div class="mt">${esc(S.meeting)}</div>` : ''}
    ${S.waitText ? `<hr><p>${esc(S.waitText)}</p>` : ''}${S.waitRef ? `<small>${esc(S.waitRef)}</small>` : ''}</div>`;
}
function slideHTML(s) {
  if (s.k === 'deck') {
    const im = imgURL(s.img), lay = s.layout || 'texto';
    if (lay === 'imagem' && im) return `<div class="s-full${s.fit === 'cover' ? ' cover' : ''}"><img src="${im}" alt=""><div class="cap">${esc(s.title)}</div></div>`;
    if (lay === 'lado' && im) return `<div class="s-deck lado"><img class="pic" src="${im}" alt=""><h2>${esc(s.title)}</h2><div class="s-main"><div class="s-text d">${esc(s.text)}</div></div></div>`;
    if (!s.text) return `<div class="lay"><div></div><div class="s-main"><div class="s-text">${esc(s.title)}</div></div><div></div></div>`;
    return `<div class="s-deck"><h2>${esc(s.title)}</h2><div class="s-main"><div class="s-text d">${esc(s.text)}</div></div></div>`;
  }
  return `<div class="lay"><div class="s-top">${S.showInfo && s.k === 'song' ? `<span>${esc(s.info[0])}</span><span>${esc(s.info[1])}</span>` : ''}</div>
    <div class="s-main"><div class="s-text${s.k === 'bible' ? ' b' : ''}">${richHTML(s.text, s.k, s)}</div></div><div class="s-bot">${esc(s.k === 'song' && S.stanza && s.sn ? T('Estrofe') + ' ' + s.sn : s.bot)}</div></div>`;
}
// marcações de apoio nas letras:
//  [Homens] [Mulheres] [Todos] [Refrão] [Arranjo] sozinhos numa linha = quem canta / que trecho é (vira uma etiqueta colorida)
//  [2x] [3x] no fim da linha = "bis" / "3 vezes" para aquela linha; [2x] sozinho numa linha = repete o trecho todo
//  _texto_ = itálico (refrão)   **texto** = negrito   (texto) = eco ou resposta   ⟦…⟧ = fala de Jesus (Bíblia)
const PART = {H: 'Homens', M: 'Mulheres', T: 'Todos'};
const LABCLS = {homens: 'h', mulheres: 'm', todos: 't', refrao: 'r', coro: 'r', estribilho: 'r', arranjo: 'a', solo: 's'};
const labCls = x => LABCLS[norm(PART[x] || x)] || 'x';
const repTxt = n => +n === 2 ? 'bis' : n + ' ' + T('vezes');
const plainText = t => String(t).replace(/[⟦⟧]/g, '');
function richHTML(t, k, s) {
  const h = esc(t);
  if (k === 'bible') return S.wj ? h.replace(/⟦/g, '<span class="wj">').replace(/⟧/g, '</span>') : h.replace(/[⟦⟧]/g, '');
  if (k !== 'song') return h;
  const st = x => x.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/_([^_\n]+)_/g, S.ital ? '<i>$1</i>' : '$1');
  if (!S.cues) return st(h.replace(/^[ \t]*\[[^\]\n]+\][ \t]*(\n|$)/gm, '').replace(/[ \t]*\[[^\]\n]+\]/g, '')).trim();
  let x = h.replace(/\n?^[ \t]*\[(\d)x\][ \t]*$/gm, (_, n) => `<span class="rep blk">${repTxt(n)}</span>`)
    .replace(/^[ \t]*\[([^\]\n]+)\][ \t]*$/gm, (_, c) => `<span class="cue-l t-${labCls(c)}">${T(PART[c] || c)}</span>`)
    .replace(/[ \t]*\[(\d)x\]/gi, (_, n) => ` <span class="rep">${repTxt(n)}</span>`)
    .replace(/[ \t]*\[([^\]\n]+)\]/g, (_, c) => ` <span class="cue t-${labCls(c)}">${T(PART[c] || c)}</span>`)
    .replace(/\(([^()\n]+)\)/g, '<span class="echo">($1)</span>');
  x = st(x);
  if (s?.refrain && S.ital && !/^\s*<span class="cue-l/.test(x)) x = `<span class="cue-l t-r">${T('Refrão')}</span>\n` + x;
  return x;
}
// desenha um estado no host: m = 'slide' | 'wait' | 'clear' | 'black'
function paint(host, m, slide) {
  if (!host) return;
  let st = host.querySelector('.stage');
  if (!st) {st = host.ownerDocument.createElement('div'); host.replaceChildren(st)}
  const ctx = m === 'wait' ? 'wait' : slide ? slide.k : live?.item.slides[live.idx]?.k || 'song';
  st.className = 'stage' + (m === 'black' ? ' black' : '');
  st.dataset.k = ctx;
  const deckBg = slide?.k === 'deck' && (slide.layout || 'texto') === 'texto' ? imgURL(slide.img) : '';
  stageVars(st, ctx, deckBg);
  st.innerHTML = '<div class="bg"></div>' + (m === 'wait' ? waitHTML() : m === 'slide' && slide ? slideHTML(slide) : '');
  fit(st);
}
function fit(st) {  // maior fonte em que o texto cabe inteiro
  const t = st && st.querySelector('.s-text'); if (!t) return;
  const box = t.parentElement, cs = getComputedStyle(box), H = st.clientHeight, k = st.dataset.k;
  const W = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const Hb = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const f = k === 'bible' ? S.sizeBible : k === 'deck' ? S.sizeDeck : S.size;
  const bot = st.querySelector('.s-bot'), refPx = H * .046 * (S.sizeRef ?? 70) / 100;  // referência/crédito embaixo
  if (bot) bot.style.fontSize = refPx + 'px';
  let lo = H * .006, hi = H * (k === 'deck' && t.classList.contains('d') ? .11 : .16) * f / 100;
  for (let i = 0; i < 14; i++) {
    const m = (lo + hi) / 2; t.style.fontSize = m + 'px';
    (t.scrollHeight <= Hb + 1 && t.scrollWidth <= W + 1) ? lo = m : hi = m;
  }
  t.style.fontSize = lo + 'px';
  if (bot) bot.style.fontSize = Math.min(refPx, lo * .6) + 'px';  // nunca maior que 60% da letra, para não tirar o foco
}
const liveSlide = () => live ? live.item.slides[live.idx] : null;
function nextTarget() {
  if (!live) return cur ? {item: cur, idx: cur.start || 0} : null;
  if (live.idx + 1 < live.item.slides.length) return {item: live.item, idx: live.idx + 1};
  if (SONG[live.item.kind] && !live.end) return {item: live.item, end: true};  // depois da última tela: tela preta de encerramento
  const qi = queue.findIndex(k => baseKey(k) === live.item.key), nk = qi > -1 && queue[qi + 1];
  const it = nk && itemFromKey(nk);
  return it ? {item: it, idx: it.start || 0, fromQueue: true} : null;
}
// FUMS (exigência do api.bible): avisa quando um capítulo de uma versão do api.bible aparece na tela ou no telão
let fumsUlt = '';
function fumsVer(bi, ci, extra = '') {
  const k = S.bible + ':' + bi + ':' + ci + extra; if (!APITOK[S.bible] || k === fumsUlt) return;
  fumsUlt = k; API.reportarUso(API.seloDoCapitulo(APITOK[S.bible], bi, ci));
}
function show() {
  if (mode === 'slide' && live?.item.kind === 'biblia') fumsVer(live.item.bi, live.item.ci, ':no-ar');
  const m = mode === 'slide' && !live ? 'wait' : mode;
  paint($('#live'), m, liveSlide());
  if (popup && !popup.closed) paint(popup.document.getElementById('st'), m, liveSlide());
  const nx = nextTarget();
  paint($('#nextScr'), nx && !nx.end ? 'slide' : 'black', nx && !nx.end && nx.item.slides[nx.idx]);
  $('#nextMeta').innerHTML = nx?.end ? `<b>Fim ${live.item.kind === 'louvores' || live.item.song?.k === 'louvor' ? 'do louvor' : 'do hino'}</b>Tela preta até você escolher o próximo` : nx ? `<b>${esc(nx.fromQueue ? 'Próximo da ordem' : nx.item === live?.item ? 'Tela ' + (nx.idx + 1) + ' de ' + nx.item.slides.length : 'Comece por aqui')}</b>${esc(nx.item.title)}` : 'Nada na sequência';
  $$('#work [data-i]').forEach(el => el.classList.toggle('live', mode === 'slide' && live?.item.key === cur?.key && +el.dataset.i === live.idx));
  const off = mode === 'slide' && live && live.item.key !== cur?.key;
  $('#airbar').classList.toggle('show', !!off);
  if (off) $('#airtxt').textContent = `No ar: ${live.item.kind === 'biblia' ? live.item.slides[live.idx].bot : live.item.title} · tela ${live.idx + 1} de ${live.item.slides.length}. As setas continuam controlando o telão.`;
  $('#bBlack').classList.toggle('on', mode === 'black'); $('#bWait').classList.toggle('on', mode === 'wait'); $('#bClear').classList.toggle('on', mode === 'clear');
  $('#monLive').classList.toggle('air', mode !== 'black');
  const on = popup && !popup.closed;
  $('#pill').classList.toggle('on', !!on); $('#pill span').textContent = on ? 'Telão conectado' : 'Telão desconectado';
  renderOrder();
}
const liveRO = new ResizeObserver(() => {fit($('#live .stage')); fit($('#nextScr .stage'))});
liveRO.observe($('#live'));

// ---------- relatórios: registra o que vai ao telão ----------
function logUse(item, idx) {
  const k = item.kind === 'biblia' ? `${item.key}:${idx}` : item.key;
  const last = log[log.length - 1];
  if (item.kind !== 'biblia' && live?.item.key === item.key && mode === 'slide') return;  // mesma música: conta uma vez
  if (last && last.k === k && Date.now() - last.t < 6e5) return;
  log.push({k, t: Date.now(), m: S.meeting || ''});
  if (log.length > 30000) log = log.slice(-30000);
  store.set('log', log);
}
function project(item, idx) {
  idx = Math.max(0, Math.min(idx, item.slides.length - 1));
  logUse(item, idx);
  live = {item, idx}; mode = 'slide'; show();
  if (cur?.key === item.key) document.querySelector(`#work [data-i="${live.idx}"]`)?.scrollIntoView({block: 'nearest', behavior: 'smooth'});
}
const SONG = {hinos: 1, louvores: 1, minhas: 1};
function step(d) {
  if (!live) {if (cur) project(cur, cur.start || 0); return}
  if (live.end && d < 0) {live.end = false; mode = 'slide'; return show()}  // volta da tela preta para a última tela
  if (mode !== 'slide' && !live.end) {mode = 'slide'; return show()}
  const n = live.idx + d;
  if (!live.end && n >= 0 && n < live.item.slides.length) return project(live.item, n);
  if (d < 0) return;
  const nx = nextTarget();
  if (nx?.end) {live.end = true; mode = 'black'; return show()}
  if (nx?.fromQueue) {openItem(queue[queue.findIndex(k => baseKey(k) === live.item.key) + 1]); project(nx.item, nx.idx)}
}
function setMode(m) {if (live) live.end = false; mode = mode === m ? (live ? 'slide' : 'wait') : m; show()}

// ---------- área central ----------
function openItem(key, keepScroll) {
  const it = itemFromKey(key); if (!it) return null;
  cur = it; if (it.kind === 'biblia') {bookSel = it.bi; fumsVer(it.bi, it.ci)}
  renderWork(); renderList();
  const sc = $('#work .slides');
  if (sc && !keepScroll) {  // sempre abre no topo (antes ficava rolado para baixo e parecia vazio)
    sc.scrollTop = 0;
    const tgt = live?.item.key === it.key ? live.idx : it.start;
    if (tgt) sc.querySelector(`[data-i="${tgt}"]`)?.scrollIntoView({block: 'center'});
  }
  return it;
}
function cardHTML(s, i) {
  const im = s.k === 'deck' ? imgURL(s.img) : '';
  const txt = s.k === 'deck' ? [s.title, s.text].filter(Boolean).join('\n\n') : s.k === 'song' ? s.text.replace(/\*\*/g, '').replace(/_([^_\n]+)_/g, '$1') : s.text;
  return `<div class="card${im ? ' img' : ''}" data-i="${i}"${im ? ` style="background-image:url('${im}')"` : ''}><span class="no">${i + 1}</span>${s.k === 'song' && (s.sn || s.refrain) ? `<span class="sn${s.sn ? '' : ' r'}">${s.sn || T('Refrão')}</span>` : ''}<span class="tag">${T('NO AR')}</span><span>${esc(txt.length > 220 ? txt.slice(0, 220) + '…' : txt)}</span></div>`;
}
function renderWork() {
  const w = $('#work');
  if (!cur) {
    w.innerHTML = `<div class="welcome"><span class="mark">${markSVG()}</span>
      <h2>Tudo pronto para a reunião</h2><p>Escolha um hino, uma passagem ou um slide na coluna da esquerda.</p>
      <div class="steps">
       <div><b>1</b><p>Ligue o projetor como segunda tela e clique em <b>Abrir telão</b>.<br><small>${IS_APP ? 'O telão abre sozinho, em tela cheia, no projetor.' : 'O telão vai para a segunda tela. Clique nele (ou aperte F) para a tela cheia.'}</small></p></div>
       <div><b>2</b><p>Monte a <b>ordem da reunião</b> com o <b>+</b> ao lado de cada item.</p></div>
       <div><b>3</b><p>Clique numa tela para mandar ao telão e avance com <kbd>→</kbd> ou com o passador.</p></div>
      </div></div>`;
    return show();
  }
  const bib = cur.kind === 'biblia', inQ = queue.some(k => baseKey(k) === cur.key);
  const acts = [
    `<button id="aQ" class="${inQ ? 'on' : ''}">${ic(inQ ? 'check' : 'plus')}${inQ ? 'Na ordem da reunião' : 'Ordem da reunião'}</button>`,
    bib ? `<button id="aPc" class="icon" title="Capítulo anterior">${ic('left')}</button><button id="aNc" class="icon" title="Próximo capítulo">${ic('right')}</button>` : '',
    cur.kind === 'hinos' || cur.kind === 'louvores' ? `<button id="aDup" title="Cria uma cópia na aba Novos para editar">${ic('copy')}Copiar e editar</button>` : '',
    cur.kind === 'minhas' ? `<button id="aEd">${ic('edit')}Editar</button>` : '',
    cur.kind === 'conteudos' ? `<button id="aDk">${ic('edit')}Editar slides</button>` : '',
    bib && window.recBtns ? recBtns() : '',
    `<button id="aGo" class="pri">${ic('play')}Projetar do início</button>`
  ].join('');
  w.innerHTML = `<div class="whead"><div class="ttl"><div class="k">${esc(cur.label)}</div><h1>${esc(cur.title)}</h1>${melHTML(cur)}${cur.ref ? `<div class="a ref">${esc(cur.ref)}</div>` : ''}${cur.sub || cur.ini ? `<div class="a">${esc(cur.sub || '')}${cur.ini ? ` <span class="ini" title="${T('Iniciais do autor no hinário')}">${esc(cur.ini)}</span>` : ''}</div>` : ''}${cur.nota?.length ? `<div class="nota"><b>${T('Observação do hinário')}:</b> ${esc(cur.nota.join(' '))}</div>` : ''}</div><div class="wact">${acts}</div>${estudoHTML(cur)}</div>
    <div class="slides${bib ? ' verses' : ''}">${cur.slides.map((s, i) => bib
      ? `<div class="verse" data-i="${i}"><b>${s.num}</b><span>${richHTML(s.text, 'bible')}</span>${window.vxBtns ? vxBtns(cur.bi, cur.ci, i) : ''}<span class="tag">${T('NO AR')}</span></div><div class="vxbox" data-vb="${i}" hidden></div>`
      : cardHTML(s, i)).join('')}</div>`;
  show();
}
// estudo do livro (autor, contexto, Cristo no livro, ligações, pregação) e profecias sobre Cristo ligadas ao livro aberto
const ESTR = [['Autor e data', 'a'], ['Contexto histórico', 'c'], ['Objetivo e temas', 'o'], ['Cristo no livro e profecias', 'x'], ['Ligações com outros livros', 'l'], ['Apoio para pregação e ensino', 'p']];
const estudoPf = bi => {const re = new RegExp(`(^|[ ;])${ABBR[bi]} `); return (window.PROFECIAS || []).filter(p => re.test(p[1]) || re.test(p[2]))};
const estudoImgs = bi => {const EI = window.ESTUDO_IMG; return (EI?.livro[bi] || []).map(k => EI.img[k]).filter(Boolean)};
// o estudo vira uma sequência de slides para o telão: 6 seções, depois os mapas/fotos (com crédito) e as profecias
function estudoItem(bi) {
  const e = window.ESTUDO?.[bi], nm = BIB[bi].n, sl = [], base = {k: 'deck', info: ['', ''], bot: ''};
  ESTR.forEach(([t, k]) => sl.push({...base, layout: 'texto', title: `${nm} · ${T(t)}`, text: e[k], img: ''}));
  for (const i of estudoImgs(bi)) sl.push({...base, layout: 'imagem', title: `${i.t} · ${i.c} · ${i.l}`, text: '', img: 'estudo-img/' + i.f});
  const pf = estudoPf(bi);
  for (let j = 0; j < pf.length; j += 3) sl.push({...base, layout: 'texto', title: `${nm} · ${T('Profecias sobre Cristo')}`, text: pf.slice(j, j + 3).map(p => `${p[0]}\n${T('Anunciado em')} ${p[1]} · ${T('cumprido em')} ${p[2]}`).join('\n\n'), img: ''});
  return {key: 'estudo:' + bi, kind: 'conteudos', title: `${T('Estudo')}: ${nm}`, label: T('Estudo do livro'), sub: sl.length + ' ' + T('telas'), slides: sl};
}
// estudo do livro (autor, contexto, Cristo no livro, ligações, pregação) e profecias sobre Cristo ligadas ao livro aberto; tudo pode ir ao telão
function estudoHTML(it) {
  const e = it.kind === 'biblia' && window.ESTUDO?.[it.bi]; if (!e) return '';
  const pj = (i, t) => `<button class="pj" data-pj="${i}" title="${T('Projetar no telão')}">${ic('play')}${T(t || 'Projetar')}</button>`;
  const pf = estudoPf(it.bi), ims = estudoImgs(it.bi);
  const figs = ims.length ? `<h4>${T('Mapas e fotos')}</h4><div class="figs">${ims.map((i, n) => `<figure><img loading="lazy" src="estudo-img/${esc(i.f)}" alt="${esc(i.t)}" data-lb="${esc(i.f)}" title="${T('Clique para ampliar')}"><figcaption><b>${esc(i.t)}</b><span>${esc(i.c)} · ${esc(i.l)} · <a href="${esc(i.u)}" data-ext="1">${esc(i.s || 'Wikimedia Commons')}</a></span>${pj(6 + n)}</figcaption></figure>`).join('')}</div>` : '';
  return `<details class="est"><summary>${ic('book')}${T('Estudo do livro')}</summary><div class="estbar">${pj(0, 'Projetar o estudo desde o início')}</div><dl>${ESTR.map(([k, f], i) => `<dt>${T(k)} ${pj(i)}</dt><dd>${esc(e[f])}</dd>`).join('')}</dl>${figs}${pf.length ? `<h4>${T('Profecias sobre Cristo ligadas a este livro')} ${pj(6 + ims.length)}</h4><ul class="prof">${pf.map(p => `<li><b>${esc(p[0])}</b><span>${T('Anunciado em')} ${esc(p[1])} · ${T('cumprido em')} ${esc(p[2])}</span></li>`).join('')}</ul>` : ''}<p class="note">${T('Texto de apoio do projeto. Confira sempre na Bíblia; datas e autoria têm variações entre os estudiosos.')}</p></details>`;
}
// links para ouvir a melodia do hino (gravações do site Hinos e Cânticos e vídeos do YouTube); só apontamos, nada é copiado
function melHTML(it) {
  const m = it.kind === 'hinos' && window.MELODIAS?.[it.song?.n]; if (!m) return '';
  const L = [];
  for (const [rot, u] of m.a || []) L.push([`${ic('play')}${T('Ouvir a gravação')}${rot ? ' · ' + T(rot) : ''}`, u]);
  if (m.y?.['4v']) L.push([`${ic('play')}${T('YouTube: 4 vozes')}`, m.y['4v']]);
  if (m.y?.pb) L.push([`${ic('play')}${T('YouTube: playback')}`, m.y.pb]);
  return `<div class="mel"><b>${T('Não sabe a melodia?')}</b> ${L.map(([t, u]) => `<a href="${esc(u)}" data-ext="1" title="${esc(u)}">${t}</a>`).join('')}</div>`;
}
$('#work').addEventListener('click', e => {
  const pj = e.target.closest('[data-pj]'); if (pj && cur?.kind === 'biblia') {e.preventDefault(); return project(estudoItem(cur.bi), +pj.dataset.pj)}
  const lb = e.target.closest('img[data-lb]'); if (lb) {  // amplia o mapa/foto; clique ou Esc fecha
    const d = document.createElement('div'); d.className = 'lb'; d.innerHTML = `<img src="${lb.src}" alt="${esc(lb.alt)}"><p>${esc(lb.alt)}</p>`;
    const off = () => {d.remove(); document.removeEventListener('keydown', k, true)}, k = ev => {if (ev.key === 'Escape') {ev.stopPropagation(); off()}};
    d.onclick = off; document.addEventListener('keydown', k, true); document.body.append(d); return;
  }
  const s = e.target.closest('[data-i]'); if (s) return project(cur, +s.dataset.i);
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'aQ') {toggleQ(cur.kind === 'biblia' ? `${cur.key}:${live?.item.key === cur.key ? live.idx : 0}` : cur.key); renderWork()}
  if (b.id === 'aPc' || b.id === 'aNc') moveChapter(b.id === 'aNc' ? 1 : -1);
  if (b.id === 'aGo') project(cur, 0);
  if (b.id === 'aDup') editSong({t: cur.title, a: cur.sub || '', v: cur.song.v, nota: cur.song.nota}, true, cur.kind === 'louvores' ? 'louvor' : 'hino');
  if (b.id === 'aEd') editSong(cur.song);
  if (b.id === 'aDk') editDeck(cur.deck);
});
$('#bGoLive').onclick = () => live && openItem(live.item.key);
function moveChapter(d) {
  let bi = cur.bi, ci = cur.ci + d;
  if (ci < 0) {if (--bi < 0) return; ci = BIB[bi].c.length - 1}
  if (ci >= BIB[bi].c.length) {if (++bi >= BIB.length) return; ci = 0}
  openItem(`b:${bi}:${ci}`);
}

// ---------- ordem da reunião ----------
function toggleQ(key) {
  const i = queue.findIndex(k => baseKey(k) === baseKey(key));
  queue = i > -1 ? queue.filter((_, j) => j !== i) : [...queue, key];
  store.set('queue', queue); renderList(); show();
  toast(i > -1 ? 'Removido da ordem da reunião' : 'Adicionado à ordem da reunião');
}
function renderOrder() {
  const el = $('#order');
  el.innerHTML = queue.length ? queue.map((k, i) => {
    const bk = baseKey(k), isLive = mode === 'slide' && live?.item.key === bk;
    return `<div class="ord${cur?.key === bk ? ' cur' : ''}${isLive ? ' live' : ''}" data-o="${i}"><span class="i0">${isLive ? '●' : i + 1}</span><span class="t">${esc(keyName(k))}</span>
      <span class="b"><button data-mv="-1" title="Subir">${ic('up')}</button><button data-mv="1" title="Descer">${ic('down')}</button><button data-rm title="Tirar">${ic('x')}</button></span></div>`;
  }).join('') : `<p class="hint" style="margin:4px 2px">Use o <b>+</b> ao lado dos itens para montar a sequência. No fim de cada um, <kbd>→</kbd> segue para o próximo.</p>`;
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
function renderMeetings() {
  const L = meetingList();
  if (S.meeting && !L.includes(S.meeting)) L.unshift(S.meeting);
  $('#meeting').innerHTML = `<option value="">Tipo de reunião…</option>` + L.map(m => `<option${m === S.meeting ? ' selected' : ''}>${esc(m)}</option>`).join('');
}
$('#meeting').onchange = e => {S.meeting = e.target.value; saveS(); show()};

// ---------- biblioteca ----------
function parseRef(q) {  // "jo 3 16", "1 co 13:4", "salmos 23"
  const m = q.toLowerCase().replace(/\s+/g, ' ').trim().match(/^([123]?\s?[a-zà-ú]+)\.?\s*(\d+)?(?:[\s:.,]+(\d+))?/);
  if (!m) return null;
  const raw = m[1].replace(/\s/g, ''), k = norm(raw);
  // abreviações e nomes em português valem em qualquer versão (a ordem dos 66 livros é a mesma)
  const PTB = D.biblia, ENB = BIBLIAS.kjv || BIBLIAS.bsb || [], ptab = i => ABBR[i].toLowerCase(), enab = i => ABBR_EN[i].toLowerCase();
  const tries = [i => ptab(i) === raw, i => BIB[i].ab.toLowerCase() === raw, i => norm(ptab(i)) === k, i => norm(enab(i)) === k,  // "jo" = João, "jó" = Jó
    i => PTB[i].key.startsWith(k), i => BIB[i].key.startsWith(k), i => !!ENB[i] && norm(ENB[i].n.replace(/\s+/g, '')).startsWith(k)];
  let bi = -1;
  for (const t of tries) {bi = BIB.findIndex((_, i) => t(i)); if (bi > -1) break}
  return bi < 0 ? null : {bi, c: m[2] ? +m[2] : null, v: m[3] ? +m[3] : null};
}
const PH = {hinos: 'Número, título ou trecho do hino', louvores: 'Título ou trecho do louvor', minhas: 'Buscar nos novos hinos e louvores', conteudos: 'Buscar nos seus slides', biblia: 'Ex.: João 3 16 · Sl 23 · 1 Co 13:4'};
function renderList() {
  const q = $('#q').value.trim(), L = $('#list');
  $('#libbar').innerHTML = tab === 'minhas' ? `<button class="pri" id="lNew">${ic('plus')}Novo hino ou louvor</button>`
    : tab === 'conteudos' ? `<button class="pri" id="lDeck">${ic('plus')}Novos slides</button>` : '';
  if (tab === 'biblia') {
    const r = q ? parseRef(q) : null, bi = q ? r?.bi : bookSel;
    $('#count').innerHTML = `<select id="bibVer" title="Versão da Bíblia">${Object.entries(BV).map(([k, v]) => `<option value="${k}"${S.bible === k ? ' selected' : ''}>${v[1]} · ${v[0]}</option>`).join('')}</select>`;
    if (bi == null) {
      L.innerHTML = (q ? `<div class="empty">Livro não encontrado. Tente “João 3 16” ou “Salmos 23”.</div>` : '') +
        ['Antigo Testamento', 'Novo Testamento'].map((t, s) => `<div class="sec">${t}</div><div class="books">${BIB.slice(s ? 39 : 0, s ? 66 : 39).map((b, j) =>
          `<button data-book="${j + (s ? 39 : 0)}" title="${esc(b.n)} (${esc(b.ab)})"><span>${esc(b.n)}</span></button>`).join('')}</div>`).join('');
    } else {
      const b = BIB[bi];
      L.innerHTML = `<div class="bookhead"><button class="ghost icon" data-back title="Voltar aos livros">${ic('left')}</button>${esc(b.n)} <span class="count" style="padding:0">${b.c.length} capítulos</span></div>
        <div class="grid">${b.c.map((_, i) => `<button data-ch="${bi}:${i}" class="${cur?.key === `b:${bi}:${i}` ? 'on' : ''}" title="${esc(b.n)} ${i + 1}">${i + 1}</button>`).join('')}</div>` +
        (q && r ? `<p class="hint" style="padding:12px 8px">Tecle <kbd>Enter</kbd> para abrir ${esc(b.n)} ${r.c || 1}${r.v ? ':' + r.v + ' e projetar' : ''}.</p>` : '');
    }
    return;
  }
  if (tab === 'conteudos') {
    const n = norm(q), res = decks.filter(d => !q || norm(d.t + ' ' + d.slides.map(s => (s.title || '') + ' ' + (s.text || '')).join(' ')).includes(n));
    $('#count').textContent = `${res.length} apresentaç${res.length === 1 ? 'ão' : 'ões'}`;
    L.innerHTML = res.map(d => {
      const key = 'conteudos:' + d.id, inQ = queue.some(k => baseKey(k) === key);
      return `<div class="row${cur?.key === key ? ' cur' : ''}" data-key="${esc(key)}" tabindex="0"><span class="n">${ic('image')}</span>
        <span><span class="t">${esc(d.t)}</span><span class="s">${d.slides.length} slide${d.slides.length > 1 ? 's' : ''}</span></span>
        <button class="add${inQ ? ' in' : ''}" data-q="${esc(key)}" title="Ordem da reunião">${ic(inQ ? 'check' : 'plus')}</button></div>`;
    }).join('') || `<div class="empty">${q ? 'Nada encontrado.' : 'Crie avisos, estudos, esboços e fotos para projetar.<br>Clique em <b>Novos slides</b>.'}</div>`;
    return;
  }
  const n = norm(q), all = songs[tab];
  let res = !q ? all : /^\d+$/.test(q) && (tab === 'hinos' || tab === 'louvores') ? all.filter(h => String(h.n).startsWith(q)).sort((a, b) => (b.n == q) - (a.n == q))
    : all.filter(h => n.split(' ').every(w => h.hay.includes(w)));
  const total = res.length;
  $('#count').textContent = q ? `${total} encontrado${total === 1 ? '' : 's'}` : `${total} ${tab === 'hinos' ? 'hinos' : tab === 'louvores' ? 'louvores' : 'novos'}`;
  L.innerHTML = res.map(h => {
    const key = tab + ':' + h.id, inQ = queue.some(k => baseKey(k) === key);
    return `<div class="row${cur?.key === key ? ' cur' : ''}" data-key="${esc(key)}" tabindex="0"><span class="n">${tab === 'hinos' || tab === 'louvores' ? h.n : '♪'}</span>
      <span><span class="t">${esc(h.t)}</span><span class="s">${esc(plainSong(h.v[0]).trim().split('\n')[0])}</span></span>
      <button class="add${inQ ? ' in' : ''}" data-q="${esc(key)}" title="${inQ ? 'Tirar da' : 'Pôr na'} ordem da reunião">${ic(inQ ? 'check' : 'plus')}</button></div>`;
  }).join('')
    + (!total ? `<div class="empty">${tab === 'minhas' && !q ? 'Nenhum hino ou louvor novo ainda.<br>Clique em <b>Novo hino ou louvor</b>: dá para importar um PowerPoint, colar a letra ou montar tela por tela.' : 'Nada encontrado.'}</div>` : '');
}
$('#list').addEventListener('click', e => {
  const t = e.target.closest('button,[data-key]'); if (!t) return;
  if (t.dataset.q) return toggleQ(t.dataset.q);
  if (t.dataset.key) return openItem(t.dataset.key);
  if (t.dataset.book) {bookSel = +t.dataset.book; $('#q').value = ''; return renderList()}
  if ('back' in t.dataset) {bookSel = null; $('#q').value = ''; return renderList()}
  if (t.dataset.ch) {$('#q').value = ''; openItem('b:' + t.dataset.ch)}
});
$('#libbar').addEventListener('click', e => {if (e.target.closest('#lNew')) editSong(null); if (e.target.closest('#lDeck')) editDeck(null)});
$('#list').addEventListener('dblclick', e => {const r = e.target.closest('[data-key]'); if (r && !e.target.closest('button') && openItem(r.dataset.key)) project(cur, 0)});
$('#list').addEventListener('keydown', e => {const r = e.target.closest('[data-key]'); if (r && e.key === 'Enter') openItem(r.dataset.key)});
$('#q').addEventListener('input', renderList);
$('#q').addEventListener('keydown', e => {
  if (e.key === 'Escape') {$('#q').value = ''; renderList(); return $('#q').blur()}
  if (e.key !== 'Enter') return;
  if (tab === 'biblia') {
    const r = parseRef($('#q').value); if (!r) return;
    const c = Math.min(Math.max((r.c || 1) - 1, 0), BIB[r.bi].c.length - 1);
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

// ---------- janelas ----------
function openM(id) {$('#' + id).classList.add('show')}
function closeM(id) {$('#' + id).classList.remove('show')}
$$('.modal').forEach(m => m.addEventListener('click', e => {if (e.target === m || e.target.closest('[data-close]')) m.classList.remove('show')}));
function openLink(url) {if (IS_APP) window.desktop.openExternal(url); else window.open(url, '_blank', 'noopener')}
document.addEventListener('click', e => {const l = e.target.closest('a[data-ext]'); if (l) {e.preventDefault(); openLink(l.href)}});
const waLink = text => `https://wa.me/${C.suggest.whatsapp}?text=${encodeURIComponent(text)}`;
const mailLink = (subj, text) => `mailto:${C.suggest.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(text)}`;
function pickFile(accept) {
  return new Promise(res => {const f = $('#file'); f.accept = accept; f.value = ''; f.onchange = () => res(f.files[0] || null); f.click()});
}
async function pickImage(max = 1920, png = false) {  // reduz a foto para caber bem no telão e na memória
  const file = await pickFile('image/*'); if (!file) return null;
  return new Promise(res => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .86));
    };
    img.onerror = () => {toast('Não consegui abrir essa imagem.'); res(null)};
    img.src = url;
  });
}
function gcImages() {  // apaga do banco as fotos que não são mais usadas
  const used = new Set([...Object.values(S.img), S.logo, ...decks.flatMap(d => d.slides.map(s => s.img))].filter(Boolean));
  for (const id of [...IMG.keys()]) if (!used.has(id)) {IMG.delete(id); if (db) db.transaction('img', 'readwrite').objectStore('img').delete(id)}
}

// ---------- novos hinos e louvores (aba "Novos") ----------
let editing = null, edMode = 'text', lastTA = null;
const splitV = txt => txt.replace(/\r/g, '').split(/\n\s*\n/).map(s => s.split('\n').map(l => l.trim()).join('\n').trim()).filter(Boolean);
const kindName = k => k === 'louvor' ? 'louvor' : 'hino';
function editSong(h, copy, kind) {
  editing = copy || !h ? null : h;
  $('#edTitle').textContent = editing ? 'Editar ' + kindName(h.k) : copy ? 'Copiar para a aba Novos' : 'Novo hino ou louvor';
  $('#edT').value = h?.t || ''; $('#edA').value = h?.a || ''; $('#edN').value = (h?.nota || []).join(' '); $('#edV').value = h ? h.v.join('\n\n') : '';
  $('#edK').value = h?.k || kind || 'hino';
  $('#edDel').hidden = !editing; $('#edSend').hidden = !(C.suggest.whatsapp || C.suggest.email);
  setEdMode('text'); openM('mEd'); edPreview(); setTimeout(() => $('#edT').focus(), 50);
}
function setEdMode(m) {
  edMode = m; $$('#edMode button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  $('#edTextWrap').hidden = m !== 'text'; $('#edPages').hidden = m !== 'pages';
  if (m === 'pages') renderPages();
}
function renderPages(v = splitV($('#edV').value), focus) {
  if (!v.length) v = [''];
  $('#edPages').innerHTML = v.map((t, i) => `<div class="edpg" data-p="${i}"><b>${i + 1}</b><textarea rows="5" placeholder="Letra da tela ${i + 1}">${esc(t)}</textarea>
    <span class="b"><button class="ghost" data-pg="up" title="Subir">${ic('up')}</button><button class="ghost" data-pg="down" title="Descer">${ic('down')}</button><button class="ghost" data-pg="rm" title="Excluir esta tela">${ic('x')}</button></span></div>`).join('')
    + `<button id="pgAdd">${ic('plus')}Nova tela</button>`;
  if (focus != null) $$('#edPages textarea')[focus]?.focus();
}
const pageVals = () => $$('#edPages textarea').map(t => t.value);
function pagesToText() {$('#edV').value = pageVals().map(t => t.trim()).filter(Boolean).join('\n\n'); edPreview()}
$('#edMode').addEventListener('click', e => {const b = e.target.closest('[data-mode]'); if (b) setEdMode(b.dataset.mode)});
$('#edPages').addEventListener('input', pagesToText);
$('#edPages').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const v = pageVals();
  if (b.id === 'pgAdd') {v.push(''); return renderPages(v, v.length - 1)}
  const i = +b.closest('[data-p]').dataset.p, a = b.dataset.pg;
  if (a === 'rm') v.splice(i, 1);
  if (a === 'up' && i > 0) [v[i - 1], v[i]] = [v[i], v[i - 1]];
  if (a === 'down' && i < v.length - 1) [v[i + 1], v[i]] = [v[i], v[i + 1]];
  renderPages(v); pagesToText();
});
// marcações de apoio: [Homens] entra numa linha própria; [2x] vai para o fim da linha do cursor
$('#mEd').addEventListener('focusin', e => {if (e.target.matches('textarea')) lastTA = e.target});
$('#cueBar').addEventListener('mousedown', e => e.preventDefault());
$('#cueBar').addEventListener('click', e => {
  const btn = e.target.closest('[data-cue],[data-wrap]'); if (!btn) return;
  const ta = lastTA && lastTA.isConnected && !lastTA.closest('[hidden]') ? lastTA : edMode === 'text' ? $('#edV') : $$('#edPages textarea')[0];
  if (btn.dataset.wrap) {  // itálico / negrito: envolve a seleção (sem seleção, a linha do cursor)
    const w = btn.dataset.wrap; let s = ta.selectionStart, f = ta.selectionEnd;
    if (s === f) {s = ta.value.lastIndexOf('\n', s - 1) + 1; f = ta.value.indexOf('\n', f); if (f < 0) f = ta.value.length}
    const seg = ta.value.slice(s, f), m = /^(\s*)([\s\S]*?)(\s*)$/.exec(seg);
    if (!m[2]) return toast(T('Selecione o trecho primeiro.'));
    const on = m[2].length > 2 * w.length && m[2].startsWith(w) && m[2].endsWith(w);
    ta.setRangeText(m[1] + (on ? m[2].slice(w.length, -w.length) : w + m[2] + w) + m[3], s, f, 'end');
  } else {
    const c = btn.dataset.cue, s = ta.selectionStart;
    if (/^\[\D/.test(c)) ta.setRangeText((s && ta.value[s - 1] !== '\n' ? '\n' : '') + c + '\n', s, ta.selectionEnd, 'end');
    else {let end = ta.value.indexOf('\n', s); if (end < 0) end = ta.value.length; ta.setRangeText(' ' + c, end, end, 'end')}
  }
  ta.focus(); ta.dispatchEvent(new Event('input', {bubbles: true}));
});
function edPreview() {
  const v = splitV($('#edV').value);
  $('#edCount').textContent = v.length ? `· ${v.length} tela${v.length > 1 ? 's' : ''}` : '';
  paint($('#pvEd'), v.length ? 'slide' : 'wait', v.length && {k: 'song', text: v[0], info: [$('#edT').value, '1/' + v.length], bot: ''});
}
$('#edV').addEventListener('input', edPreview); $('#edT').addEventListener('input', edPreview);
// importar PowerPoint: o .pptx é um zip; os slides são lidos aqui mesmo, sem enviar o arquivo a lugar nenhum
async function unzip(buf) {
  const dv = new DataView(buf); let e = buf.byteLength - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('zip');
  const files = new Map(); let p = dv.getUint32(e + 16, true);
  for (let i = dv.getUint16(e + 10, true); i > 0; i--) {
    const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
    files.set(new TextDecoder().decode(new Uint8Array(buf, p + 46, nl)), {m: dv.getUint16(p + 10, true), size: dv.getUint32(p + 20, true), off: dv.getUint32(p + 42, true)});
    p += 46 + nl + xl + cl;
  }
  const read = async name => {
    const f = files.get(name); if (!f) return null;
    const data = new Uint8Array(buf, f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true), f.size);
    if (f.m === 0) return new TextDecoder().decode(data);
    return new TextDecoder().decode(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  };
  return {names: [...files.keys()], read};
}
async function readPptx(buf) {
  const z = await unzip(buf);
  let order = z.names.filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => parseInt(a.match(/\d+/)) - parseInt(b.match(/\d+/)));
  try {  // ordem real da apresentação
    const pres = await z.read('ppt/presentation.xml'), rels = await z.read('ppt/_rels/presentation.xml.rels');
    const map = Object.fromEntries([...rels.matchAll(/<Relationship\b[^>]*>/g)].map(m => [m[0].match(/Id="([^"]+)"/)?.[1], 'ppt/' + (m[0].match(/Target="([^"]+)"/)?.[1] || '').replace(/^\/?(ppt\/)?/, '')]));
    const ids = [...pres.matchAll(/<p:sldId\b[^>]*r:id="([^"]+)"/g)].map(m => map[m[1]]).filter(n => z.names.includes(n));
    if (ids.length) order = ids;
  } catch {}
  const out = [];
  for (const n of order) {
    const doc = new DOMParser().parseFromString(await z.read(n), 'application/xml');
    const lines = [...doc.getElementsByTagName('a:p')].map(p => [...p.childNodes].map(r => r.nodeName === 'a:br' ? '\n' : r.getElementsByTagName ? [...r.getElementsByTagName('a:t')].map(t => t.textContent).join('') : '').join('').trim())
      .filter(l => l && !/^[\d*]+\s*\/\s*[\d*]+$|^\d{1,2}$/.test(l));
    if (lines.length) out.push(lines.join('\n').replace(/[ \t]+/g, ' '));
  }
  return out;
}
$('#edImp').onclick = async () => {
  const f = await pickFile('.pptx,.ppsx,.potx,.ppt,.pps'); if (!f) return;
  if (/\.(ppt|pps)$/i.test(f.name)) return toast('Esse é o formato antigo do PowerPoint. Abra o arquivo no PowerPoint e use “Salvar como” .pptx.');
  try {
    const sl = await readPptx(await f.arrayBuffer());
    if (!sl.length) return toast('Não encontrei texto nesse arquivo.');
    let title = f.name.replace(/\.\w+$/, '');
    if (sl.length > 1 && sl[0].split('\n').length <= 3) title = sl.shift().split('\n')[0];  // 1º slide curto = título
    title = title.replace(/^(hino|louvor)?\s*\d+\s*[–—.-]?\s*/i, '').replace(/[“”"]/g, '').trim() || title;
    if (!$('#edT').value.trim()) $('#edT').value = title;
    $('#edV').value = sl.join('\n\n'); setEdMode('pages'); edPreview();
    toast(`${sl.length} telas importadas. Confira o texto antes de salvar.`);
  } catch {toast('Não consegui ler esse arquivo.')}
};
function saveSong() {
  const t = $('#edT').value.trim(), v = splitV($('#edV').value);
  if (!t || !v.length) {toast('Preencha o título e a letra.'); return null}
  const h = editing || {id: uid('m'), n: 0};
  Object.assign(h, {t, a: $('#edA').value.trim(), v, k: $('#edK').value}); const nt = $('#edN').value.trim(); if (nt) h.nota = [nt]; else delete h.nota;
  if (!editing) mine.push(h);
  mine.sort((a, b) => a.t.localeCompare(b.t, 'pt'));
  store.set('songs', mine); indexSongs(); closeM('mEd');
  setTab('minhas'); openItem('minhas:' + h.id); toast(`${h.k === 'louvor' ? 'Louvor salvo' : 'Hino salvo'} na aba Novos`);
  return h;
}
$('#edSave').onclick = saveSong;
$('#edSend').onclick = () => {const h = saveSong(); if (h) suggest(h)};
$('#edDel').onclick = () => {
  if (!editing || !window.confirm(T(`Excluir “${editing.t}” da aba Novos?`))) return;
  mine.splice(mine.indexOf(editing), 1); store.set('songs', mine);
  queue = queue.filter(k => baseKey(k) !== 'minhas:' + editing.id); store.set('queue', queue);
  if (cur?.key === 'minhas:' + editing.id) cur = null;
  closeM('mEd'); renderWork(); renderList(); toast('Música excluída');
};

// ---------- slides próprios ----------
const LAYOUTS = {texto: 'Texto', imagem: 'Imagem inteira', lado: 'Imagem e texto'};
let dk = null, dkSel = 0, dkOrig = null;
function editDeck(d) {
  dkOrig = d; dk = d ? JSON.parse(JSON.stringify(d)) : {id: uid('d'), t: '', slides: [{layout: 'texto', title: '', text: '', img: ''}]};
  dkSel = 0; $('#dkT').value = dk.t; $('#dkDel').hidden = !d; openM('mDeck'); dkRender(); setTimeout(() => $('#dkT').focus(), 50);
}
function dkRender() {
  const s = dk.slides[dkSel];
  $('#dkThumbs').innerHTML = dk.slides.map((x, i) => cardHTML({k: 'deck', ...x}, i).replace('class="card', `class="card${i === dkSel ? ' sel' : ''}`)).join('');
  $('#dkLay').innerHTML = Object.entries(LAYOUTS).map(([k, n]) => `<button data-lay="${k}" class="${s.layout === k ? 'on' : ''}">${n}</button>`).join('');
  $('#dkST').value = s.title || ''; $('#dkTx').value = s.text || '';
  $('#dkTh').style.backgroundImage = imgURL(s.img) ? `url("${imgURL(s.img)}")` : '';
  $('#dkRm').disabled = dk.slides.length < 2;
  dkPreview();
}
function dkPreview() {const s = dk.slides[dkSel]; paint($('#pvDeck'), 'slide', {k: 'deck', ...s, info: [dk.t, ''], bot: ''})}
function dkField() {
  const s = dk.slides[dkSel]; s.title = $('#dkST').value; s.text = $('#dkTx').value;
  const th = $$('#dkThumbs .card')[dkSel]; if (th) th.querySelector('span:last-child').textContent = [s.title, s.text].filter(Boolean).join('\n\n');
  dkPreview();
}
$('#dkST').addEventListener('input', dkField); $('#dkTx').addEventListener('input', dkField);
$('#dkThumbs').addEventListener('click', e => {const c = e.target.closest('[data-i]'); if (c) {dkSel = +c.dataset.i; dkRender()}});
$('#dkLay').addEventListener('click', e => {const b = e.target.closest('[data-lay]'); if (b) {dk.slides[dkSel].layout = b.dataset.lay; dkRender()}});
$('#dkAdd').onclick = () => {dk.slides.splice(dkSel + 1, 0, {layout: 'texto', title: '', text: '', img: ''}); dkSel++; dkRender(); $('#dkST').focus()};
$('#dkDup').onclick = () => {dk.slides.splice(dkSel + 1, 0, {...dk.slides[dkSel]}); dkSel++; dkRender()};
$('#dkRm').onclick = () => {if (dk.slides.length < 2) return; dk.slides.splice(dkSel, 1); dkSel = Math.max(0, dkSel - 1); dkRender()};
$('#dkUp').onclick = () => {if (dkSel < 1) return; [dk.slides[dkSel - 1], dk.slides[dkSel]] = [dk.slides[dkSel], dk.slides[dkSel - 1]]; dkSel--; dkRender()};
$('#dkDown').onclick = () => {if (dkSel >= dk.slides.length - 1) return; [dk.slides[dkSel + 1], dk.slides[dkSel]] = [dk.slides[dkSel], dk.slides[dkSel + 1]]; dkSel++; dkRender()};
$('#dkImg').onclick = async () => {
  const data = await pickImage(1920); if (!data) return;
  const s = dk.slides[dkSel]; s.img = imgPut(data);
  if (s.layout === 'texto' && !s.title && !s.text) s.layout = 'imagem';
  dkRender();
};
$('#dkImgDel').onclick = () => {dk.slides[dkSel].img = ''; dkRender()};
$('#dkSave').onclick = () => {
  dk.t = $('#dkT').value.trim() || 'Slides sem nome';
  dk.slides = dk.slides.filter(s => s.title || s.text || s.img);
  if (!dk.slides.length) return toast('Escreva um texto ou escolha uma imagem em pelo menos um slide.');
  if (dkOrig) Object.assign(dkOrig, dk); else decks.push(dk);
  decks.sort((a, b) => a.t.localeCompare(b.t, 'pt'));
  store.set('decks', decks); gcImages(); closeM('mDeck');
  setTab('conteudos'); openItem('conteudos:' + dk.id); toast('Slides salvos');
};
$('#dkDel').onclick = () => {
  if (!dkOrig || !window.confirm(T(`Excluir a apresentação “${dkOrig.t}”?`))) return;
  decks.splice(decks.indexOf(dkOrig), 1); store.set('decks', decks);
  queue = queue.filter(k => baseKey(k) !== 'conteudos:' + dkOrig.id); store.set('queue', queue);
  if (cur?.key === 'conteudos:' + dkOrig.id) cur = null;
  gcImages(); closeM('mDeck'); renderWork(); renderList(); toast('Apresentação excluída');
};

// ---------- sugestões e pedidos ----------
let sugg = null;
function suggest(h) {
  sugg = h; $('#sdSong').value = h.t; $('#sdChurch').value = S.church === DEF.church ? '' : S.church; $('#sdPlace').value = S.place === DEF.place ? '' : S.place; $('#sdWho').value = '';
  $('#sdWa').hidden = !C.suggest.whatsapp; $('#sdMail').hidden = !C.suggest.email; openM('mSend');
}
const suggText = () => `Sugestão para a lista oficial do Projetor de Reuniões\n\nTipo: ${sugg.k === 'louvor' ? 'Louvor' : 'Hino'}\nTítulo: ${sugg.t}${sugg.a ? '\nAutor: ' + sugg.a : ''}\nIgreja: ${$('#sdChurch').value || '-'} (${$('#sdPlace').value || '-'})\nContato: ${$('#sdWho').value || '-'}\n\nLetra:\n\n${sugg.v.join('\n\n')}`;
$('#sdWa').onclick = () => {openLink(waLink(suggText())); closeM('mSend')};
$('#sdMail').onclick = () => {openLink(mailLink('Sugestão de música: ' + sugg.t, suggText())); closeM('mSend')};
function feedback() {
  $('#fbChurch').value = S.church === DEF.church ? '' : S.church; $('#fbWho').value = ''; $('#fbTxt').value = '';
  $('#fbWa').hidden = !C.suggest.whatsapp; $('#fbMail').hidden = !C.suggest.email;
  $('#fbContact').textContent = [C.suggest.whatsapp && 'WhatsApp ' + C.suggest.whatsappLabel, C.suggest.email && C.suggest.email].filter(Boolean).join(' · ');
  closeM('mHelp'); openM('mFb'); setTimeout(() => $('#fbTxt').focus(), 50);
}
const fbText = () => `Pedido de ajuste/melhoria — Projetor de Reuniões ${C.version}\n\n${$('#fbTxt').value.trim()}\n\nIgreja: ${$('#fbChurch').value || '-'}\nContato: ${$('#fbWho').value || '-'}\n(${IS_APP ? 'aplicativo' : 'versão online'})`;
const fbOk = () => $('#fbTxt').value.trim() || (toast('Escreva o que você precisa.'), false);
$('#fbWa').onclick = () => {if (fbOk()) {openLink(waLink(fbText())); closeM('mFb')}};
$('#fbMail').onclick = () => {if (fbOk()) {openLink(mailLink('Pedido de ajuste — Projetor de Reuniões', fbText())); closeM('mFb')}};
$('#bFb').onclick = feedback;

// ---------- relatórios ----------
function renderReport() {
  const days = +$('#repP').value, mt = $('#repM').value, since = days ? Date.now() - days * 864e5 : 0;
  const L = log.filter(x => x.t >= since && (!mt || x.m === mt));
  const count = f => {const m = new Map(); for (const x of L) {const k = f(x); if (k) m.set(k, (m.get(k) || 0) + 1)} return [...m].sort((a, b) => b[1] - a[1])};
  const songsTop = count(x => /^(hinos|louvores|minhas):/.test(x.k) ? x.k : null);
  const versesTop = count(x => x.k.startsWith('b:') ? x.k : null);
  const booksTop = count(x => x.k.startsWith('b:') ? BIB[+x.k.split(':')[1]]?.n : null);
  const decksTop = count(x => x.k.startsWith('conteudos:') ? x.k : null);
  const bars = (rows, name, n = 15) => {
    if (!rows.length) return `<p class="note">Nada registrado neste período.</p>`;
    const max = rows[0][1];
    return `<div class="bars">${rows.slice(0, n).map(([k, c]) => `<div class="bar"><div class="l"><i style="width:${(c / max * 100).toFixed(1)}%"></i><span>${esc(name(k))}</span></div><b>${c}</b></div>`).join('')}</div>`;
  };
  $('#repBody').innerHTML = `<div class="stat"><div><b>${L.length}</b><span>vezes que algo foi ao telão</span></div><div><b>${songsTop.length}</b><span>hinos e louvores diferentes</span></div><div><b>${versesTop.length}</b><span>versículos diferentes</span></div></div>
    <div class="cols"><fieldset class="fs"><legend>Hinos e louvores mais usados</legend>${bars(songsTop, keyName)}</fieldset>
    <fieldset class="fs"><legend>Versículos mais lidos</legend>${bars(versesTop, keyName)}</fieldset></div>
    <div class="cols"><fieldset class="fs"><legend>Livros da Bíblia mais lidos</legend>${bars(booksTop, x => x, 10)}</fieldset>
    <fieldset class="fs"><legend>Slides próprios mais usados</legend>${bars(decksTop, keyName, 10)}</fieldset></div>`;
}
function openReport() {
  const ms = [...new Set([...meetingList(), ...log.map(x => x.m).filter(Boolean)])];
  $('#repM').innerHTML = `<option value="">Todas as reuniões</option>` + ms.map(m => `<option>${esc(m)}</option>`).join('');
  closeM('mHelp'); renderReport(); openM('mRep');
}
$('#repP').onchange = renderReport; $('#repM').onchange = renderReport;
$('#bRep').onclick = openReport; $('#bRep2').onclick = openReport;
$('#repClear').onclick = () => {if (window.confirm(T('Apagar todos os registros de uso deste computador?'))) {log = []; store.set('log', log); renderReport()}};

// ---------- personalizar ----------
function markSVG() {
  if (S.appSym === 'logo' && imgURL(S.logo)) return `<img src="${imgURL(S.logo)}" alt="" style="width:100%;height:100%;object-fit:contain">`;
  const y = SYMBOLS[S.appSym] || SYMBOLS.templo;
  return `<svg class="temple" viewBox="0 0 ${y[2]} ${y[2]}" style="stroke-width:${(y[2] * 2.4 / 64).toFixed(2)}">${y[1]}</svg>`;
}
function setFavicon() {  // ícone da aba do navegador acompanha o símbolo e a cor do painel
  let href;
  if (S.appSym === 'logo' && imgURL(S.logo)) href = imgURL(S.logo);
  else {
    const y = SYMBOLS[S.appSym] || SYMBOLS.templo, v = y[2], pad = v * .16, k = (v - 2 * pad) / v;
    href = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${v} ${v}"><rect width="${v}" height="${v}" rx="${v * .22}" fill="${UICOLORS[S.uiColor]?.[1] || '#2a4cb0'}"/><g transform="translate(${pad} ${pad}) scale(${k})" fill="none" stroke="#fff" stroke-width="${v * 3.4 / 64}" stroke-linecap="round" stroke-linejoin="round">${y[1]}</g></svg>`);
  }
  const l = document.querySelector('link[rel=icon]'); l.type = href.startsWith('data:image/svg') ? 'image/svg+xml' : 'image/png'; l.href = href;
}
function applyUI() {
  $('.brand .mark').innerHTML = markSVG(); setFavicon();
  const r = document.documentElement; r.dataset.color = S.uiColor; r.dataset.ui = S.uiMode; r.dataset.uifont = S.uiFont;
  $('#brandChurch').textContent = S.church || 'Sua igreja';
  document.querySelector('meta[name=theme-color]').content = S.uiMode === 'light' ? '#f4f6fc' : '#14213f';
}
async function fillDisplays() {  // aplicativo: lista as telas ligadas para escolher onde o telão abre
  $('#fsTelaoApp').hidden = !IS_APP; $('#fsTelaoWeb').hidden = IS_APP;
  if (!IS_APP || !window.desktop.displays) return;
  const ds = await window.desktop.displays(), sel = $('#telaoDisp');
  sel.innerHTML = `<option value="auto">${T('Automática: a segunda tela')}</option>` + ds.map(d => `<option value="${d.id}">${esc(d.label)}</option>`).join('');
  sel.value = ds.some(d => String(d.id) === String(S.telaoDisp)) ? String(S.telaoDisp) : 'auto';
}
// ---- Bíblia do próprio usuário: lê um .json (66 livros > capítulos > versículos) e guarda só neste computador ----
function parseBibleFile(txt) {
  const j = JSON.parse(txt), arr = Array.isArray(j) ? j : j.books || j.livros;
  if (!Array.isArray(arr) || arr.length !== 66) throw new Error('livros');
  return arr.map(b => {
    const ch = b.chapters || b.c || b.capitulos;
    if (!Array.isArray(ch) || !ch.length || !ch.every(Array.isArray)) throw new Error('capítulos');
    return ch.map(c => c.map(v => String(v).replace(/\s+/g, ' ').trim() || '—'));
  });
}
async function importBible(file) {
  const name = $('#ibName').value.trim(), abbr = $('#ibAbbr').value.trim() || name.slice(0, 6), lang = $('#ibLang').value;
  if (!name) return toast('Escreva o nome da versão antes de escolher o arquivo.');
  let cs; try {cs = parseBibleFile(await file.text())} catch {return toast('Esse arquivo não tem o formato esperado (66 livros, com capítulos e versículos).')}
  if (lang === 'en' && !BIBLIAS.kjv) try {await loadScript('biblias/kjv.js')} catch {}
  const names = (lang === 'en' && BIBLIAS.kjv ? BIBLIAS.kjv : D.biblia).map(b => b.n);
  const id = 'u_' + Date.now().toString(36), rec = {id, name, abbr, lang, books: cs.map((c, i) => ({n: names[i], c}))};
  if (!await bibTx('readwrite', s => s.put(rec, id))) return toast('Não consegui guardar essa Bíblia neste navegador.');
  BV[id] = [name, abbr, lang, 'Adicionada por você']; BIBLIAS[id] = rec.books;
  $('#ibName').value = $('#ibAbbr').value = ''; await useBible(id); toast(`${name} adicionada e selecionada`);
}
async function removeBible(id) {
  if (!window.confirm(T(`Remover “${BV[id]?.[0] || UB.find(r => r.id === id)?.name}” deste computador?`))) return;
  await bibTx('readwrite', s => s.delete(id));
  if (S.bible === id) await useBible('blivre');
  const i = UB.findIndex(r => r.id === id); if (i > -1) UB.splice(i, 1);
  delete BV[id]; delete BIBLIAS[id]; delete APITOK[id]; renderSettings();
}
// ---- Bíblias do api.bible (ARA, NAA, NTLH…): chave grátis de cada igreja, texto baixado e renovado a cada 30 dias ----
let apiKey = store.get('apikey', ''), apiVers = null, apiBusy = false;
const apiSay = t => {const e = $('#apiMsg'); if (e) e.textContent = t};
async function apiBaixar(apiId) {
  if (apiBusy) return toast('Aguarde o download atual terminar.');
  apiBusy = true; renderApi(); let ok = false;
  const sig = apiVers?.find(v => v.id === apiId)?.sigla || UB.find(r => r.apiId === apiId)?.abbr || '';
  try {
    const b = await API.baixar(apiKey, apiId, {nomesLivros: D.biblia.map(x => x.n), aoAndar: i => apiSay(`Baixando ${sig}: livro ${i + 1} de 66… (leva alguns minutos; pode continuar usando o programa)`)});
    const id = 'a_' + apiId, rec = {id, api: true, apiId, name: b.nome, abbr: b.sigla, lang: 'pt', books: b.livros, credito: b.credito, copyright: b.copyright, tokens: b.tokens, baixadoEm: b.baixadoEm};
    if (!await bibTx('readwrite', s => s.put(rec, id))) throw new Error('Não consegui guardar essa Bíblia neste navegador.');
    const i = UB.findIndex(r => r.id === id); if (i > -1) UB[i] = rec; else UB.push(rec);
    registrarApi(rec); apiSay(`${b.sigla} pronta. ${b.credito}`);
    toast(`${b.sigla} baixada e pronta para usar`); ok = true;
  } catch (e) {apiSay(`${sig}: ${e.message}`); toast(`${sig}: ${e.message}`)}
  apiBusy = false; renderSettings(); return ok;
}
async function apiVersoes() {
  if (!apiKey) return;
  apiSay('Buscando as versões liberadas na sua conta…');
  try {apiVers = await API.listarPortugues(apiKey); apiSay(apiVers.length ? '' : 'Sua conta não tem versões em português liberadas.')} catch (e) {apiVers = null; apiSay(e.message)}
  renderApi();
}
function renderApi() {
  const el = $('#apiList'); if (!el) return;
  $('#apiKey').placeholder = apiKey ? 'Chave guardada (cole outra p/ trocar)' : 'Cole aqui a sua chave';
  const recs = UB.filter(r => r.api), lista = [...(apiVers || []).map(v => ({id: v.id, sigla: v.sigla, nome: v.nome})), ...recs.filter(r => !apiVers?.some(v => v.id === r.apiId)).map(r => ({id: r.apiId, sigla: r.abbr, nome: r.name}))];
  el.innerHTML = lista.map(v => {
    const r = recs.find(x => x.apiId === v.id), d = r ? API.diasRestantes(r.baixadoEm) : null;
    const st = !r ? '' : d < 0 ? `<small class="warn">vencida: renove com internet</small>` : `<small>baixada · vale por mais ${d} dia${d === 1 ? '' : 's'}</small>`;
    return `<div class="ibrow"><span>${esc(v.sigla)} <small>${esc(v.nome)}</small> ${st}</span><span><button class="${r ? 'ghost' : ''}" data-apidl="${esc(v.id)}"${apiBusy || !apiKey ? ' disabled' : ''}>${r ? 'Renovar' : 'Baixar'}</button>${r ? `<button class="ghost" data-ibrm="${esc(r.id)}">Remover</button>` : ''}</span></div>`;
  }).join('');
}
// ao salvar a chave: baixa sozinha todas as versões liberadas na conta, as principais primeiro; a que o plano não permitir é pulada
const API_ORDEM = ['ARA', 'NAA', 'NTLH', 'ARC', 'RC69', 'TB', 'BLT', 'TfTP'];
async function apiAutoBaixar() {
  const pos = s => (API_ORDEM.indexOf(s) + 1 || 99);
  const falta = (apiVers || []).filter(v => !UB.some(r => r.apiId === v.id && !API.vencida(r.baixadoEm))).sort((a, b) => pos(a.sigla) - pos(b.sigla));
  if (!falta.length) return;
  toast(`Baixando ${falta.length} versões em segundo plano (cerca de 4 minutos cada). Pode continuar usando o programa.`);
  const falhou = [];
  for (const v of falta) if (!await apiBaixar(v.id)) falhou.push(v.sigla);
  const msg = falhou.length ? `Não baixou: ${falhou.join(', ')}. O plano gratuito do api.bible inclui até 3 Bíblias com direitos autorais; confira no painel quais estão ativas e use "Baixar" para tentar de novo.` : 'Todas as versões foram baixadas.';
  apiSay(msg); toast(msg);
}
async function apiAuto() {  // ao abrir: renova sozinho o que está perto de vencer (se tiver chave e internet)
  if (!apiKey || !navigator.onLine) return;
  for (const r of UB.filter(x => x.api && API.precisaRenovar(x.baixadoEm))) {
    if (apiBusy) break; toast(`Renovando ${r.abbr} (licença de 30 dias)…`); await apiBaixar(r.apiId);
  }
}
const renderUserBibles = () => {
  const us = Object.keys(BV).filter(k => k.startsWith('u_'));
  $('#ibList').innerHTML = us.map(k => `<div class="ibrow"><span>${esc(BV[k][0])} <small>(${esc(BV[k][1])})</small></span><button class="ghost" data-ibrm="${k}">Remover</button></div>`).join('');
};
function renderSettings() {
  $('#bibSel').innerHTML = Object.entries(BV).map(([k, v]) => `<option value="${k}">${v[0]} (${v[1]})</option>`).join('');
  $('#bibCred').textContent = `Texto: ${BV[S.bible][0]} — ${BV[S.bible][3]}. ARA, NAA e NTLH podem ser baixadas com a sua chave do api.bible (mais abaixo); NVI e outras com direitos autorais, só adicionando o arquivo da sua versão.`;
  $$('#mSet [data-s]').forEach(el => {const k = el.dataset.s; if (document.activeElement === el) return; el.type === 'checkbox' ? el.checked = !!S[k] : el.value = S[k]});
  $('#dimv').textContent = S.bgDim + '%'; $('#sizev').textContent = S.size + '%'; $('#sizebv').textContent = S.sizeBible + '%'; $('#sizedv').textContent = S.sizeDeck + '%'; $('#sizerv').textContent = (S.sizeRef ?? 70) + '%';
  fillDisplays(); renderUserBibles(); renderApi();
  $('#langs').innerHTML = [['pt', 'Português'], ['en', 'English']].map(([k, n]) => `<button data-lang="${k}" class="${S.lang === k ? 'on' : ''}">${n}</button>`).join('');
  $('#uiModes').innerHTML = [['dark', 'Escuro'], ['light', 'Claro']].map(([k, n]) => `<button data-uimode="${k}" class="${S.uiMode === k ? 'on' : ''}">${n}</button>`).join('');
  $('#uiColors').innerHTML = Object.entries(UICOLORS).map(([k, [n, c]]) => `<button data-uicolor="${k}" class="${S.uiColor === k ? 'on' : ''}" style="background:${c}">${n}</button>`).join('');
  $('#appSyms').innerHTML = [...Object.entries(SYMBOLS).map(([k, y]) => [k, y[0], y]), ['logo', 'Logotipo', null]].map(([k, n, y]) =>
    `<button data-appsym="${k}" class="${S.appSym === k ? 'on' : ''}"${k === 'logo' && !imgURL(S.logo) ? ' disabled title="Envie o logotipo em Tela de espera"' : ''}>${y ? `<svg class="i" viewBox="0 0 ${y[2]} ${y[2]}" style="stroke-width:${y[2] / 12}">${y[1]}</svg>` : ''}${n}</button>`).join('');
  $('#uiFonts').innerHTML = Object.entries(UIFONTS).map(([k, n]) => `<button data-uifont="${k}" class="${S.uiFont === k ? 'on' : ''}" style="font-family:${n === 'Source Sans' ? '\'Source Sans 3\'' : n}">${n}</button>`).join('');
  $('#themes').innerHTML = Object.entries(THEMES).map(([k, t]) => `<button data-theme="${k}" class="${S.theme === k ? 'on' : ''}" style="background:${t.bg};color:${t.fg};text-shadow:${t.light ? 'none' : ''}">${t.name}</button>`).join('');
  $('#fonts').innerHTML = Object.entries(FONTS).map(([k, [f, n]]) => `<button data-font="${k}" class="${S.font === k ? 'on' : ''}" style="font-family:'${f}'">${n}</button>`).join('');
  $('#symbols').innerHTML = [['none', 'Nenhum', ''], ...Object.entries(SYMBOLS).map(([k, s]) => [k, s[0], s]), ['logo', 'Logotipo', '']]
    .map(([k, n, s]) => `<button data-sym="${k}" class="${S.symbol === k ? 'on' : ''}"${k === 'logo' && !imgURL(S.logo) ? ' disabled title="Envie um logotipo primeiro"' : ''}>${s ? `<svg class="i" viewBox="0 0 ${s[2]} ${s[2]}" style="stroke-width:${s[2] / 12}">${s[1]}</svg>` : ''}${n}</button>`).join('');
  const TO = {wait: 'Espera', song: 'Hinos', bible: 'Bíblia', deck: 'Slides', all: 'Todas'};
  $('#galTo').innerHTML = Object.entries(TO).map(([k, n]) => `<button data-galto="${k}" class="${galTo === k ? 'on' : ''}">${n}</button>`).join('');
  const sel = galTo === 'all' ? null : S.img[galTo];
  $('#gallery').innerHTML = FUNDOS.map(f => `<button data-gal="${f.k}" class="${sel === 'fundos/' + f.k + '.jpg' ? 'on' : ''}" style="background-image:url('fundos/${f.k}-p.jpg')" title="${esc(f.n)} · Foto: ${esc(f.autor || 'Wikimedia Commons')} (${esc(f.licenca)})"><span>${esc(f.n)}</span></button>`).join('');
  if (!$('#galCred').children.length) $('#galCred').innerHTML = FUNDOS.map(f => `<li>${esc(f.n)}: ${esc(f.autor || 'autor no Wikimedia Commons')}, ${esc(f.licenca)} · <a href="${esc(f.fonte)}" data-ext>ver original</a></li>`).join('');
  for (const k of ['wait', 'song', 'bible', 'deck']) $('#th-' + k).style.backgroundImage = imgURL(S.img[k]) ? `url("${imgURL(S.img[k])}")` : '';
  $('#th-logo').style.backgroundImage = imgURL(S.logo) ? `url("${imgURL(S.logo)}")` : '';
  paint($('#pvWait'), 'wait');
  paint($('#pvText'), 'slide', {k: 'song', text: 'Cantarei a linda história\nDe Jesus, meu Salvador;\nCantarei na Sua glória\nCom os santos, com fervor.', info: ['2 · Cantarei a linda história', '1/7'], bot: ''});
  paint($('#pvBible'), 'slide', {k: 'bible', text: 'Porque Deus amou ao mundo de tal maneira, que deu o seu Filho unigênito; para que todo aquele que nele crê não pereça, mas tenha a vida eterna.', bot: 'João 3:16', info: ['', '']});
}
// mantém a tela ligada (sem descanso de tela do computador ou do projetor) enquanto a plataforma estiver aberta
let wakeSentinel = null;
async function applyAwake() {
  const on = S.awake !== false;
  if (IS_APP) return window.desktop.setAwake?.(on);
  try {
    if (on) {if (!wakeSentinel || wakeSentinel.released) wakeSentinel = await navigator.wakeLock?.request('screen')}
    else {await wakeSentinel?.release(); wakeSentinel = null}
  } catch {}
}
document.addEventListener('visibilitychange', () => {if (!document.hidden) applyAwake()});
document.addEventListener('click', () => applyAwake(), {once: true});
function applyS() {saveS(); applyUI(); renderSettings(); renderMeetings(); show(); applyAwake()}
$('#mSet').addEventListener('input', e => {
  const el = e.target.closest('[data-s]'); if (!el) return;
  if (el.dataset.s === 'bible') return useBible(el.value);
  if (el.dataset.s === 'telaoDisp') {S.telaoDisp = el.value; saveS(); window.desktop?.setTelaoDisplay(el.value); return}
  S[el.dataset.s] = el.type === 'checkbox' ? el.checked : el.type === 'range' || el.dataset.s === 'weight' ? +el.value : el.value; applyS();
  if (el.dataset.s === 'showVer') useBible(S.bible);  // a referência é montada quando o capítulo abre
});
$('#count').addEventListener('change', e => {if (e.target.id === 'bibVer') useBible(e.target.value)});
$('#mSet').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.sec) {$$('#setnav button').forEach(x => x.classList.toggle('on', x === b)); $$('.setpane section').forEach(s => s.classList.toggle('on', s.dataset.sec === b.dataset.sec))}
  if (b.dataset.uimode) {S.uiMode = b.dataset.uimode; applyS()}
  if (b.dataset.lang && b.dataset.lang !== S.lang) {  // troca o idioma: textos padrão que ninguém mudou acompanham, e a página recarrega
    const to = b.dataset.lang, D0 = LANGDEF[S.lang], D1 = LANGDEF[to];
    for (const k of ['waitText', 'waitRef', 'meetings']) if (S[k] === D0[k]) S[k] = D1[k];
    const i = D0.meetings.split('\n').indexOf(S.meeting); if (i > -1) S.meeting = D1.meetings.split('\n')[i];
    if (BV[S.bible][2] !== to) S.bible = to === 'en' ? 'kjv' : 'blivre';
    S.lang = to; saveS(); location.reload();
  }
  if (b.dataset.uicolor) {S.uiColor = b.dataset.uicolor; applyS()}
  if (b.dataset.uifont) {S.uiFont = b.dataset.uifont; applyS()}
  if (b.dataset.appsym) {S.appSym = b.dataset.appsym; applyS(); if (!cur) renderWork()}
  if (b.dataset.theme) {S.theme = b.dataset.theme; applyS()}
  if (b.dataset.font) {S.font = b.dataset.font; applyS(); document.fonts?.ready.then(() => applyS())}
  if (b.dataset.sym) {S.symbol = b.dataset.sym; applyS()}
  if (b.dataset.galto) {galTo = b.dataset.galto; renderSettings()}
  if (b.dataset.gal) {
    const id = 'fundos/' + b.dataset.gal + '.jpg';
    S.img = galTo === 'all' ? {...S.img, wait: id, song: id, bible: id, deck: id} : {...S.img, [galTo]: id};
    applyS(); gcImages(); toast('Fundo aplicado');
  }
  if (b.dataset.img) {
    const k = b.dataset.img, data = await pickImage(k === 'logo' ? 900 : 1920, k === 'logo'); if (!data) return;
    if (k === 'logo') {S.logo = imgPut(data); S.symbol = 'logo'} else S.img = {...S.img, [k]: imgPut(data)};
    applyS(); gcImages(); toast('Foto aplicada');
  }
  if (b.dataset.imgdel) {
    const k = b.dataset.imgdel;
    if (k === 'logo') {S.logo = ''; if (S.symbol === 'logo') S.symbol = 'templo'} else {const {[k]: _, ...rest} = S.img; S.img = rest}
    applyS(); gcImages();
  }
});
$('#bExport').onclick = () => {
  const used = [...Object.values(S.img), S.logo, ...decks.flatMap(d => d.slides.map(s => s.img))].filter(Boolean);
  const images = Object.fromEntries(used.filter(id => IMG.has(id)).map(id => [id, IMG.get(id)]));
  const blob = new Blob([JSON.stringify({app: 'projetor-do-culto', v: 2, settings: S, songs: mine, decks, queue, images})], {type: 'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `projetor-${(S.church || 'igreja').normalize('NFD').replace(/[^\w]+/g, '-').toLowerCase()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$('#bImport').onclick = async () => {
  const f = await pickFile('.json,application/json'); if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (d.app !== 'projetor-do-culto') throw 0;
    for (const [id, data] of Object.entries(d.images || {})) if (typeof data === 'string' && data.startsWith('data:image/')) imgPut(data, id);
    S = {...DEF, ...d.settings, img: {...(d.settings?.img || {})}};
    if (typeof S.bg === 'string' && S.bg.startsWith('data:')) {S.img.wait = imgPut(S.bg); delete S.bg}
    if (typeof S.logo === 'string' && S.logo.startsWith('data:')) S.logo = imgPut(S.logo);
    if (!FONTS[S.font]) S.font = 'montserrat';
    const ids = new Set(mine.map(h => h.id));
    for (const h of d.songs || []) if (h?.id && h.t && Array.isArray(h.v) && !ids.has(h.id)) mine.push({id: String(h.id), n: 0, t: String(h.t), a: String(h.a || ''), v: h.v.map(String), k: h.k === 'louvor' ? 'louvor' : 'hino', ...(Array.isArray(h.nota) && h.nota.length ? {nota: h.nota.map(String)} : {})});
    const dids = new Set(decks.map(x => x.id));
    for (const x of d.decks || []) if (x?.id && Array.isArray(x.slides) && !dids.has(x.id)) decks.push({id: String(x.id), t: String(x.t || 'Slides'), slides: x.slides.map(s => ({layout: LAYOUTS[s.layout] ? s.layout : 'texto', title: String(s.title || ''), text: String(s.text || ''), img: String(s.img || '')}))});
    store.set('songs', mine); store.set('decks', decks); indexSongs();
    if (Array.isArray(d.queue)) {queue = d.queue.filter(k => typeof k === 'string'); store.set('queue', queue)}
    applyS(); renderList(); toast('Arquivo importado');
  } catch {toast('Esse arquivo não é uma cópia do Projetor de Reuniões.')}
};
$('#bReset').onclick = () => {if (window.confirm(T('Voltar a aparência ao padrão? Suas músicas, slides e a ordem da reunião ficam.'))) {S = {...DEF, church: S.church, place: S.place, meetings: S.meetings, meeting: S.meeting}; applyS(); gcImages()}};
$('#bSet').onclick = () => {openM('mSet'); renderSettings()};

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
  const p = popup, d = p.document;
  d.open(); d.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><base href="${esc(location.href)}"><title>Telão · ${esc(S.church)}</title>
    <link rel="stylesheet" href="stage.css"><style>html,body{margin:0;height:100%;background:#000;overflow:hidden;cursor:none}#st{height:100%}
    #hint{position:fixed;left:50%;bottom:5vh;transform:translateX(-50%);display:flex;align-items:center;gap:1.4vh;padding:1.4vh 2.8vh;border-radius:99px;background:#000d;color:#fff;border:1px solid #fff5;font:700 2.6vh system-ui,sans-serif;cursor:pointer;transition:opacity .5s;z-index:9;white-space:nowrap}
    #hint kbd{font:inherit;padding:.2vh 1vh;border:1px solid #fff7;border-radius:.8vh}#hint.off{opacity:0;pointer-events:none}html.full #hint,html:fullscreen #hint{display:none}</style></head>
    <body><div id="st"></div><div id="hint">${esc(T('Clique aqui para a tela cheia'))} <kbd>F</kbd></div></body></html>`);
  d.close();
  const popWake = async () => {try {if (S.awake !== false && !d.hidden) await p.navigator.wakeLock.request('screen')} catch {}};  // o telão também não deixa a tela descansar
  popWake(); d.addEventListener('visibilitychange', popWake);
  const full = () => !!d.fullscreenElement || (p.outerWidth >= p.screen.width - 2 && p.outerHeight >= p.screen.height - 2);
  const toggleFs = () => IS_APP ? window.desktop.telao('fs')
    : Promise.resolve().then(() => d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch(() => {});
  const hint = d.getElementById('hint'); let ht;
  const wake = () => {hint.classList.remove('off'); clearTimeout(ht); ht = setTimeout(() => hint.classList.add('off'), 7000)};
  const mark = () => d.documentElement.classList.toggle('full', full());
  hint.onclick = toggleFs; wake(); mark();
  d.addEventListener('mousemove', wake); p.addEventListener('resize', mark);
  d.addEventListener('dblclick', toggleFs);
  p.addEventListener('message', e => {if (e.data === 'pc-fs' && !full()) toggleFs()});
  d.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (!e.ctrlKey && !e.metaKey && !e.altKey && (k === 'f' || k === 'f11')) {e.preventDefault(); return toggleFs()}
    if (k === 'escape') {if (IS_APP) window.desktop.telao('exit'); return}
    onKey(e);
  });
  const popRO = new p.ResizeObserver(() => fit(d.querySelector('.stage')));
  popRO.observe(d.getElementById('st'));
  p.addEventListener('beforeunload', () => setTimeout(show, 100));
  (d.fonts?.ready || Promise.resolve()).then(() => fit(d.querySelector('.stage')));
  if (IS_APP) window.desktop.displays().then(ds => toast(ds.length > 1 ? 'Telão aberto em tela cheia na segunda tela' : 'Só há uma tela: o telão abriu em janela. Aperte F nele para a tela cheia.'));
  else placeOnOtherScreen(p).then(moved => toast(moved ? 'Telão na segunda tela. Clique nele (ou aperte F) para a tela cheia.' : 'Arraste a janela até o projetor e clique nela (ou aperte F) para a tela cheia.'));
  show();
}
// navegador (Chrome/Edge): com a permissão “gerenciar janelas”, leva o telão para a outra tela sozinho
async function placeOnOtherScreen(p) {
  if (!window.getScreenDetails) return false;
  try {
    const sd = await window.getScreenDetails(), o = sd.screens.find(s => s !== sd.currentScreen);
    if (!o || p.closed) return false;
    p.moveTo(o.availLeft, o.availTop); p.resizeTo(o.availWidth, o.availHeight);
    try {p.postMessage('pc-fs', '*', {delegate: 'fullscreen'})} catch {}
    return true;
  } catch {return false}
}
$('#bPrev').onclick = () => step(-1);
$('#bNext').onclick = () => step(1);
$('#bBlack').onclick = () => setMode('black');
$('#bWait').onclick = () => setMode('wait');
$('#bClear').onclick = () => setMode('clear');
$('#bHelp').onclick = () => openM('mHelp');
$('#ver').textContent = 'Versão ' + C.version + (IS_APP ? ' · aplicativo' : ' · online');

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
  $('#dlWin').href = C.downloads.win;
  if (C.downloads.mac) $('#dlMac').href = C.downloads.mac;
  else {$('#dlMac').removeAttribute('href'); $('#dlMac').style.opacity = .55; $('#dlMac span').textContent = 'Em breve. Enquanto isso, use a versão online no Mac.'}
  $('#bDown').onclick = () => openM('mDown');
  addEventListener('beforeinstallprompt', e => {e.preventDefault(); installEv = e; $('#pwaNote').hidden = false});
  $('#bPwa').onclick = () => installEv?.prompt();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
if (IS_APP && window.desktop.onTelao) window.desktop.onTelao(openTelao);

// ---------- atualizações ----------
// aplicativo: o Windows baixa e instala sozinho (um clique); o Mac, sem assinatura da Apple, abre a página de download.
// versão online: compara a versão publicada com a que está aberta e pede para recarregar.
const updBar = $('#upd'); let updAct = '', updHide = '';
function showUpd(o) {
  const hh = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  $('#aboutChk').textContent = o.s === 'none' ? `${T(o.dev ? 'A atualização automática funciona só no aplicativo instalado.' : 'Você já está com a versão mais recente.')} (${hh})` : o.s === 'available' || o.s === 'web' ? `${T('Nova versão disponível:')} ${o.v} (${hh})` : $('#aboutChk').textContent;
  if (o.s === 'none') return toast(o.dev ? 'A atualização automática funciona só no aplicativo instalado.' : 'Você já está com a versão mais recente.');
  if (o.s === 'available' || o.s === 'web') if (updHide === o.v) return;
  const m = {
    available: {t: `${T('Nova versão disponível:')} ${o.v}`, b: o.mac ? 'Baixar a nova versão' : 'Atualizar agora', act: 'download'},
    web: {t: `${T('Nova versão disponível:')} ${o.v}`, b: 'Atualizar agora', act: 'reload'},
    downloading: {t: `${T('Baixando a atualização…')} ${o.pct}%`, pct: o.pct},
    ready: {t: 'Atualização pronta. Reinicie o aplicativo para concluir.', b: 'Reiniciar agora', act: 'install'},
    error: {t: 'Não consegui atualizar sozinho.', b: 'Baixar o instalador', act: 'manual'}
  }[o.s];
  if (!m) return;
  updAct = m.act || ''; updHide = o.v || updHide;
  $('#updTxt').textContent = T(m.t); $('#updProg').hidden = m.pct == null; if (m.pct != null) $('#updProg i').style.width = m.pct + '%';
  $('#updAct').hidden = !m.b; if (m.b) $('#updAct').textContent = T(m.b);
  $('#updNo').hidden = o.s === 'downloading'; updBar.hidden = false;
}
$('#updAct').onclick = () => {
  if (updAct === 'download') {showUpd({s: 'downloading', pct: 0}); window.desktop.downloadUpdate()}
  else if (updAct === 'install') window.desktop.installUpdate();
  else if (updAct === 'reload') hardReload();
  else if (updAct === 'manual') openLink(/Mac/i.test(navigator.platform) ? C.downloads.mac : C.downloads.win);
};
$('#updNo').onclick = () => {updBar.hidden = true};
// "Atualizar agora" na versão online: apaga o que ficou guardado (cache do navegador e do aplicativo web) e recarrega do zero
async function hardReload() {
  $('#updTxt').textContent = T('Atualizando…'); $('#updAct').hidden = true;
  try {
    for (const r of (await navigator.serviceWorker?.getRegistrations?.()) || []) await r.unregister();
    for (const k of (await window.caches?.keys?.()) || []) await window.caches.delete(k);
    const files = ['index.html', 'style.css', 'stage.css', 'app.js', 'config.js', 'data.js', 'melodias.js', 'estudo.js', 'estudo-img.js', 'i18n.js', 'apibible.js', 'fundos/fundos.js', 'sw.js'];
    await Promise.all(files.map(f => fetch(f, {cache: 'reload'}).catch(() => {})));
  } catch {}
  location.reload();
}
const newer = (a, b) => {const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false};
async function checkWeb(manual) {
  if (!/^https?:$/.test(location.protocol)) return manual && showUpd({s: 'none', dev: true});
  try {
    const t = await (await fetch('config.js', {cache: 'no-store'})).text(), v = /version:\s*'([\d.]+)'/.exec(t)?.[1];
    if (v && newer(v, C.version)) showUpd({s: 'web', v}); else if (manual) showUpd({s: 'none'});
  } catch {if (manual) toast('Não consegui verificar agora. Confira a internet.')}
}
$('#ibPick').onclick = () => $('#ibFile').click();
$('#ibFile').onchange = e => {const f = e.target.files[0]; e.target.value = ''; if (f) importBible(f)};
$('#ibList').addEventListener('click', e => {const k = e.target.closest('[data-ibrm]')?.dataset.ibrm; if (k) removeBible(k)});
$('#apiList').addEventListener('click', e => {
  const rm = e.target.closest('[data-ibrm]')?.dataset.ibrm, dl = e.target.closest('[data-apidl]')?.dataset.apidl;
  if (rm) removeBible(rm); else if (dl) apiBaixar(dl);
});
$('#apiSave').onclick = async () => {
  const v = ($('#apiKey').value.match(/chave=([\w-]+)/)?.[1] || $('#apiKey').value).trim();  // aceita a chave pura ou o link de convite inteiro
  if (v) {if (!/^[\w-]{16,64}$/.test(v)) return apiSay('Essa chave parece incompleta. Copie-a de novo no painel do api.bible.'); apiKey = v; store.set('apikey', v); $('#apiKey').value = ''}
  if (!apiKey) return apiSay('Cole a sua chave do api.bible no campo acima.');
  await apiVersoes();
  if (apiVers) apiAutoBaixar();
};
$('#apiForget').onclick = () => {apiKey = ''; apiVers = null; store.set('apikey', ''); apiSay('Chave apagada deste computador. As Bíblias já baixadas continuam até vencer.'); renderApi()};
$('#apiBox').addEventListener('toggle', () => {if ($('#apiBox').open && apiKey && !apiVers) apiVersoes()});
const lookUpd = () => {$('#aboutChk').textContent = T('Procurando…') + ' ' + new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}); IS_APP ? window.desktop.checkUpdate() : checkWeb(true)};
$('#bUpd').onclick = $('#bUpd2').onclick = lookUpd;
$('#aboutVer').textContent = $('#ver').textContent;
$('#bSite').onclick = () => openLink(C.site || 'https://hugo-badaro.github.io/projetor-de-reunioes/');
$('#bFb2').onclick = () => $('#bFb').click();
if (IS_APP) {window.desktop.onUpdate(showUpd); window.desktop.onUpdateMenu?.(() => window.desktop.checkUpdate()); window.desktop.setTelaoDisplay?.(S.telaoDisp || 'auto')}
else {setTimeout(checkWeb, 15000); setInterval(checkWeb, 20 * 60 * 1000); document.addEventListener('visibilitychange', () => {if (!document.hidden) checkWeb()})}


if (!D.hinos.length) toast('Arquivo data.js não encontrado.');
if (S.bible !== 'blivre') await useBible(S.bible);
applyUI(); renderMeetings(); setTab('hinos'); renderWork(); show();
applyAwake();
// link de convite: site/#chave=XXXX preenche a chave sozinho (o trecho depois do # nunca vai para o servidor) e é apagado do endereço
const convite = /[#&]chave=([\w-]{16,64})/.exec(location.hash)?.[1];
if (convite) {
  apiKey = convite; store.set('apikey', convite); history.replaceState(null, '', location.pathname + location.search);
  toast('Chave recebida. Baixando as Bíblias do api.bible… (veja em Configurações › Letras no telão)');
  setTimeout(async () => {await apiVersoes(); if (apiVers) apiAutoBaixar()}, 1500);
} else setTimeout(apiAuto, 4000);
// ponte para recursos.js (versículos relacionados, profecias, cronologia), que roda fora desta função
window.PC = {ABBR, $, $$, T, esc, ic, project, openItem, loadScript, get BIB() {return BIB}, get cur() {return cur}};
dispatchEvent(new Event('pc-ready')); if (cur) renderWork();
I18N.start();
document.fonts?.ready.then(() => show());
})();
