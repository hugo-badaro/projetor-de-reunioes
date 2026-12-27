// Recursos de estudo ligados à Bíblia aberta: versículos relacionados, comentários, profecias de Cristo (infográfico) e cronologia.
// Roda depois do app.js e usa as funções dele (BIB, cur, project, openItem, chapterItem, esc, T, ic, $...).
const startRec = () => {
const {ABBR, $, $$, T, esc, ic, project, openItem, loadScript} = window.PC, BIBS = () => PC.BIB;
const ABIX = Object.fromEntries(ABBR.map((a, i) => [a, i]));
const plain = t => String(t).replace(/[⟦⟧]/g, '');

// "Is 53:5-6; Mt 8:17" -> [{bi, c, v1, v2}]
function parseRefs(str) {
  const out = [];
  for (const seg of String(str).split(';')) {
    const m = /^\s*(\d?\s?[^\d\s]+)\s+(\d+):([\d,\-\s]+)\s*$/.exec(seg); if (!m) continue;
    const bi = ABIX[m[1].replace(/\s/g, '')]; if (bi == null) continue;
    for (const part of m[3].split(',')) {const [a, b] = part.trim().split('-').map(Number); if (a) out.push({bi, c: +m[2], v1: a, v2: b || a})}
  }
  return out;
}
const refLabel = r => `${BIBS()[r.bi].ab || ABBR[r.bi]} ${r.c}:${r.v1}${r.v2 > r.v1 ? '-' + r.v2 : ''}`;
const refText = r => (BIBS()[r.bi]?.c[r.c - 1] || []).slice(r.v1 - 1, r.v2).map(plain).join(' ');
const stripTags = h => String(h).replace(/<[^>]+>/g, '');
const closeAll = () => $$('.modal.show').forEach(m => m.classList.remove('show'));

// ---------- referências cruzadas (OpenBible.info, CC BY): um arquivo por livro, carregado quando preciso ----------
const loadXref = bi => window.XREF?.[bi] ? Promise.resolve() : loadScript('xref/' + bi + '.js').catch(() => {});
function xrToRef(e) {  // "42.17.5" ou "61.1.1-2"
  const [p, v2] = e.split('-'), [b, c, v] = p.split('.').map(Number);
  return {bi: b, c, v1: v, v2: v2 ? +v2 : v};
}

// ---------- índice: versículos que fazem parte de uma profecia ou do seu cumprimento ----------
let PIDX = null;
function profIndex() {
  if (PIDX) return PIDX; PIDX = {};
  PROF_LISTA.forEach((x, n) => {
    for (const [side, s] of [['p', x.p], ['c', x.c]]) for (const r of parseRefs(s)) for (let v = r.v1; v <= r.v2; v++) (PIDX[`${r.bi}.${r.c}.${v}`] ||= []).push([n, side]);
  });
  return PIDX;
}

// botões ao lado de cada versículo
window.vxBtns = (bi, ci, i) => {
  const k = `${bi}.${ci + 1}.${i + 1}`, cm = !!COMENT[k], pf = !!profIndex()[k];
  return `<span class="vxs">${cm ? `<button class="vx cm" data-vx="${i}" title="${T('Comentário')}">✎</button>` : ''}${pf ? `<button class="vx pr" data-vx="${i}" title="${T('Profecia e cumprimento em Cristo')}">✦</button>` : ''}<button class="vx" data-vx="${i}" title="${T('Versículos relacionados')}">↔</button></span>`;
};
window.recBtns = () => `<button data-tl="1" title="${T('Linha do tempo da Bíblia')}">${ic('chart')}${T('Cronologia')}</button><button data-pf="1" title="${T('Profecias sobre Cristo e o cumprimento')}">${ic('send')}${T('Profecias de Cristo')}</button>`;

function refCard(r) {
  const key = `${r.bi}.${r.c}.${r.v1}`, txt = refText(r);
  return `<div class="xr"><b>${esc(refLabel(r))}</b><span>${esc(txt.length > 230 ? txt.slice(0, 230) + '…' : txt)}</span><span class="xa"><button data-xo="${key}">${T('Abrir')}</button><button data-xp="${key}">${T('Projetar')}</button></span></div>`;
}
async function toggleVx(i) {
  const box = $(`#work .vxbox[data-vb="${i}"]`); if (!box) return;
  if (!box.hidden) {box.hidden = true; return}
  const bi = PC.cur.bi, ci = PC.cur.ci, v = i + 1, k = `${bi}.${ci + 1}.${v}`; let h = '';
  await loadXref(bi);
  if (COMENT[k]) h += `<section><h5>${T('Comentário')}</h5><p>${esc(COMENT[k])}</p><button class="pj" data-pjc="${k}">${ic('play')}${T('Projetar o comentário')}</button></section>`;
  const pi = profIndex()[k];
  if (pi) h += `<section class="prs"><h5>✦ ${T('Profecia e cumprimento em Cristo')}</h5>${pi.map(([n, side]) => {
    const x = PROF_LISTA[n], other = parseRefs(side === 'p' ? x.c : x.p);
    return `<p><b>${esc(x.t)}</b><br>${side === 'p' ? T('Cumprida em') : T('Anunciada em')}: ${other.map(r => `<button class="lnk" data-xo="${r.bi}.${r.c}.${r.v1}" title="${esc(refText(r))}">${esc(refLabel(r))}</button>`).join(' ')}</p>`;
  }).join('')}<button class="pj" data-pf="1">${ic('send')}${T('Ver todas as profecias')}</button></section>`;
  const xr = window.XREF?.[bi]?.[`${ci + 1}.${v}`];
  if (xr) h += `<section><h5>↔ ${T('Versículos relacionados')}</h5><div class="xrs">${xr.split(';').map(e => refCard(xrToRef(e))).join('')}</div><p class="note">${T('Referências cruzadas: OpenBible.info (CC BY). Os textos mostrados vêm da versão da Bíblia escolhida.')}</p></section>`;
  box.innerHTML = h || `<p class="note">${T('Sem referências para este versículo.')}</p>`; box.hidden = false;
}

// ---------- projetar ----------
function openRef(key) {const [b, c, v] = key.split('.').map(Number); closeAll(); openItem(`b:${b}:${c - 1}:${v - 1}`)}
function projectRef(key) {const [b, c, v] = key.split('.').map(Number); closeAll(); const it = openItem(`b:${b}:${c - 1}:${v - 1}`); if (it) project(it, v - 1)}
function commentItem(k) {
  const [b, c, v] = k.split('.').map(Number), nm = `${BIBS()[b].n} ${c}:${v}`;
  return {key: 'coment:' + k, kind: 'conteudos', title: `${T('Comentário')}: ${nm}`, label: T('Comentário'), sub: '', slides: [
    {k: 'bible', text: plain(BIBS()[b].c[c - 1][v - 1]), num: v, info: ['', ''], bot: nm},
    {k: 'deck', layout: 'texto', title: `${T('Comentário')} · ${nm}`, text: COMENT[k], img: '', info: ['', ''], bot: ''}]};
}
function profItem(n) {
  const x = PROF_LISTA[n], sl = [];
  const add = (s, tag) => parseRefs(s).forEach(r => {const t = refText(r); if (t) sl.push({k: 'bible', text: t, num: r.v1, info: ['', ''], bot: `${refLabel(r)} · ${tag}`})});
  add(x.p, T('Profecia')); add(x.c, T('Cumprimento'));
  return {key: 'prof:' + n, kind: 'conteudos', title: x.t, label: T('Profecia e cumprimento'), sub: '', slides: sl};
}
window.profItem = profItem; window.commentItem = commentItem;

// ---------- janelas ----------
function modal(id, title) {
  let m = $('#' + id);
  if (!m) {
    m = document.createElement('div'); m.className = 'modal'; m.id = id;
    m.innerHTML = `<div class="dlg wide" role="dialog" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2><button class="ghost icon" data-close aria-label="${T('Fechar')}">${ic('x')}</button></header><div class="body rc"></div></div>`;
    document.body.append(m);
    m.addEventListener('click', e => {if (e.target === m || e.target.closest('[data-close]')) m.classList.remove('show'); else act(e)});
  }
  return m;
}
function side(label, str, cls) {
  const rs = parseRefs(str);
  return `<div class="pfcard ${cls}"><small>${label}</small>${rs.map((r, n) => n < 2 ? `<div class="pfv"><button class="lnk" data-xo="${r.bi}.${r.c}.${r.v1}">${esc(refLabel(r))}</button><span>${esc(refText(r))}</span></div>` : `<button class="lnk" data-xo="${r.bi}.${r.c}.${r.v1}" title="${esc(refText(r))}">${esc(refLabel(r))}</button>`).join('')}</div>`;
}
function profHTML(filter) {
  const cnt = Object.fromEntries(PROF_GRUPOS.map(([id]) => [id, PROF_LISTA.filter(x => x.g === id).length]));
  const cor = Object.fromEntries(PROF_GRUPOS.map(([id, , c]) => [id, c]));
  const list = PROF_LISTA.map((x, n) => [x, n]).filter(([x]) => !filter || x.g === filter);
  return `<div class="pfhead"><div class="pfbig"><b>${PROF_LISTA.length}</b><span>${T('profecias do Antigo Testamento ligadas ao seu cumprimento em Cristo')}</span></div>
    <div class="pfstrip">${PROF_GRUPOS.map(([id, n, c]) => `<button class="pfseg${filter === id ? ' on' : ''}" data-pff="${id}" style="--c:${c};flex:${cnt[id]}"><b>${cnt[id]}</b><span>${T(n)}</span></button>`).join('')}</div>
    ${filter ? `<button class="lnk" data-pff="">${T('Mostrar todas')}</button>` : ''}</div>
    <p class="note">${T('Clique numa referência para abrir a passagem; use Projetar para mostrar a profecia e o cumprimento, em seguida, no telão. O texto vem da versão da Bíblia escolhida.')}</p>
    <div class="pfrows">${list.map(([x, n]) => `<article class="pfrow" style="--c:${cor[x.g]}">
      ${side(T('Antigo Testamento · Profecia'), x.p, 'ot')}
      <div class="pfarr"><b>${esc(x.t)}</b><i aria-hidden="true"></i><span>${esc(x.n)}</span><button class="pj" data-pfp="${n}">${ic('play')}${T('Projetar')}</button></div>
      ${side(T('Novo Testamento · Cumprimento'), x.c, 'nt')}</article>`).join('')}</div>`;
}
function timeHTML(bi) {
  const era = bi == null ? null : CRONO.find(e => e.livros.includes(bi));
  return `<p class="note">${T('Datas aproximadas; onde há debate entre os estudiosos, aparece a data tradicional.')}</p>
    <div class="tlstrip">${CRONO.map(e => `<button data-tle="${e.id}" style="--c:${e.cor}" class="${era?.id === e.id ? 'on' : ''}"><span>${T(e.t)}</span><small>${e.d}</small></button>`).join('')}</div>
    <div class="tlist">${CRONO.map(e => `<article class="tlc${era?.id === e.id ? ' here' : ''}" id="tl-${e.id}" style="--c:${e.cor}"><header><h3>${T(e.t)}</h3><span>${e.d}</span></header>
      <ul>${e.ev.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${e.livros.length ? `<div class="tlb">${e.livros.map(b => `<button data-tlb="${b}" class="${b === bi ? 'on' : ''}">${esc(BIBS()[b].n)}</button>`).join('')}</div>` : ''}
      ${era?.id === e.id ? `<p class="tlhere">★ ${T('Você está aqui')}: ${esc(BIBS()[bi].n)}</p>` : ''}</article>`).join('')}</div>`;
}
function openProf(filter) {const m = modal('mProf', T('Profecias sobre Cristo e o cumprimento')); m.querySelector('.body').innerHTML = profHTML(filter); m.dataset.f = filter || ''; m.classList.add('show')}
function openTime(bi) {
  const m = modal('mTime', T('Linha do tempo da Bíblia')); m.querySelector('.body').innerHTML = timeHTML(bi); m.classList.add('show');
  if (bi != null) setTimeout(() => m.querySelector('.tlc.here')?.scrollIntoView({block: 'center'}), 60);
}

// ---------- cliques ----------
function act(e) {
  const t = e.target;
  let x;
  if ((x = t.closest('[data-vx]'))) {e.preventDefault(); e.stopPropagation(); toggleVx(+x.dataset.vx); return true}
  if ((x = t.closest('[data-pjc]'))) {e.preventDefault(); e.stopPropagation(); const it = commentItem(x.dataset.pjc); project(it, 1); return true}
  if ((x = t.closest('[data-xo]'))) {e.preventDefault(); e.stopPropagation(); openRef(x.dataset.xo); return true}
  if ((x = t.closest('[data-xp]'))) {e.preventDefault(); e.stopPropagation(); projectRef(x.dataset.xp); return true}
  if ((x = t.closest('[data-pfp]'))) {e.preventDefault(); e.stopPropagation(); const it = profItem(+x.dataset.pfp); if (it.slides.length) {closeAll(); project(it, 0)} return true}
  if ((x = t.closest('[data-pff]'))) {e.preventDefault(); e.stopPropagation(); openProf(x.dataset.pff); return true}
  if ((x = t.closest('[data-pf]'))) {e.preventDefault(); e.stopPropagation(); openProf(''); return true}
  if ((x = t.closest('[data-tl]'))) {e.preventDefault(); e.stopPropagation(); openTime(PC.cur?.kind === 'biblia' ? PC.cur.bi : null); return true}
  if ((x = t.closest('[data-tle]'))) {e.preventDefault(); $('#tl-' + x.dataset.tle)?.scrollIntoView({block: 'start', behavior: 'smooth'}); return true}
  if ((x = t.closest('[data-tlb]'))) {e.preventDefault(); closeAll(); openItem(`b:${x.dataset.tlb}:0`); return true}
  return false;
}
$('#work').addEventListener('click', act, true);  // captura: não deixa o clique projetar o versículo
};
window.PC ? startRec() : addEventListener('pc-ready', startRec, {once: true});
