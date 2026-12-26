// Cliente do api.bible (https://docs.api.bible). A chave é de cada usuário e fica só no aparelho dele: nunca vai no código.
// Regras da licença: mostrar o copyright, reportar o uso (FUMS) e renovar o texto guardado a cada 30 dias no máximo.
(function (g) {
  const BASE = 'https://rest.api.bible/v1';
  const DIAS = 30, AVISO = 7;  // validade do texto guardado e quando começa a renovar sozinho
  const LIVROS = 'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');

  async function chamar(chave, caminho, fx) {
    const r = await (fx || fetch)(BASE + caminho, {headers: {'api-key': chave}});
    if (r.status === 401 || r.status === 403) throw new Error('O api.bible recusou o acesso (chave incorreta ou versão não liberada no seu plano).');
    if (r.status === 429) throw new Error('Limite de chamadas do api.bible atingido. Tente mais tarde.');
    if (!r.ok) throw new Error('O api.bible respondeu com erro ' + r.status + '.');
    return r.json();
  }

  async function listarPortugues(chave, fx) {
    const j = await chamar(chave, '/bibles?language=por', fx);
    return j.data.map(b => ({id: b.id, sigla: b.abbreviation, nome: b.nameLocal || b.name})).sort((a, b) => a.sigla.localeCompare(b.sigla));
  }

  // crédito curto exigido na tela: pega o trecho "© ano detentor" do copyright completo
  function creditoCurto(sigla, copyright) {
    const m = /©[^.]*(?:\.\s*(?=Todos|All)[^.]*)?/.exec(String(copyright || ''));
    const t = m ? m[0].replace(/\s+/g, ' ').replace(/\s*Todos.*$/, '').trim() : String(copyright || '').split('.')[0].trim();
    return (t.startsWith(sigla) ? t : sigla + ' ' + t).slice(0, 120);
  }

  // percorre o JSON do texto e junta o que pertence a cada versículo; cada trecho de texto traz o seu "verseId" (ex.: JHN.3.16)
  // as palavras de Jesus (estilo "wj") saem entre ⟦ ⟧, que é como o Projetor as destaca
  function lerVersiculos(itens, saida, jesus = false, est = {}) {
    for (const n of itens || []) {
      if (n.type === 'text') {
        const id = n.attrs?.verseId || (n.attrs?.verseOrgIds || [])[0];
        if (id) {saida[id] = (saida[id] || '') + (jesus && n.text.trim() ? '⟦' + n.text + '⟧' : n.text); est.ultimo = id}
        continue;
      }
      if (n.name === 'note') continue;
      lerVersiculos(n.items, saida, jesus || (n.name === 'char' && n.attrs?.style === 'wj'), est);
      if (n.name === 'para' && est.ultimo) saida[est.ultimo] += ' ';  // linhas de poesia são parágrafos: separa com espaço
    }
    return saida;
  }

  // a API devolve no máximo 200 versículos por trecho; se bater no limite, divide o trecho ao meio
  const LIMITE = 200;
  async function lerTrecho(chave, bibliaId, livro, a, b, fx, mapa, reg) {
    const p = await chamar(chave, `/bibles/${bibliaId}/passages/${livro}.${a}-${livro}.${b}?content-type=json&include-notes=false&include-titles=false&include-chapter-numbers=false&include-verse-numbers=false&include-verse-spans=false`, fx);
    const parte = lerVersiculos(p.data.content, {});
    if (Object.keys(parte).length >= LIMITE && b > a) {
      const meio = Math.floor((a + b) / 2);
      await lerTrecho(chave, bibliaId, livro, a, meio, fx, mapa, reg);
      return lerTrecho(chave, bibliaId, livro, meio + 1, b, fx, mapa, reg);
    }
    Object.assign(mapa, parte);
    const k = reg.t.push(p.meta?.fumsToken || '') - 1;  // reg.t = selos do livro; reg.i[capítulo] = qual selo vale para ele
    for (let c = a; c <= b; c++) reg.i[c - 1] = k;
  }

  // baixa a Bíblia inteira: 1 chamada pelos dados, 1 pela lista de capítulos e 1 pelo texto de cada livro (cerca de 135 chamadas)
  async function baixar(chave, bibliaId, {fx, aoAndar, nomesLivros} = {}) {
    const d = (await chamar(chave, '/bibles/' + bibliaId, fx)).data;
    const livros = [], tokens = [];
    for (let i = 0; i < 66; i++) {
      aoAndar && aoAndar(i, 66);
      const cap = (await chamar(chave, `/bibles/${bibliaId}/books/${LIVROS[i]}/chapters`, fx)).data.filter(c => /^\w+\.\d+$/.test(c.id));
      if (!cap.length) throw new Error('Livro sem capítulos: ' + LIVROS[i]);
      const mapa = {}, toks = {t: [], i: []};
      for (let a = 1; a <= cap.length; a += 6) await lerTrecho(chave, bibliaId, LIVROS[i], a, Math.min(a + 5, cap.length), fx, mapa, toks);
      const caps = Array.from({length: cap.length}, () => []);
      for (const [sid, txt] of Object.entries(mapa)) {
        const m = /^\w+\.(\d+)\.(\d+)/.exec(sid); if (!m) continue;
        const c = +m[1] - 1, v = +m[2] - 1;
        if (caps[c]) caps[c][v] = txt.replace(/\s+/g, ' ').trim();
      }
      caps.forEach((c, ci) => {for (let v = 0; v < c.length; v++) if (!c[v]) c[v] = '—'; if (!c.length) throw new Error(`Capítulo vazio: ${LIVROS[i]} ${ci + 1}`)});
      livros.push({n: nomesLivros ? nomesLivros[i] : LIVROS[i], c: caps});
      tokens.push(toks);
    }
    return {apiId: bibliaId, sigla: d.abbreviation, nome: d.nameLocal || d.name, copyright: d.copyright || '', credito: creditoCurto(d.abbreviation, d.copyright), livros, tokens, baixadoEm: Date.now()};
  }

  const diasRestantes = (baixadoEm, agora = Date.now()) => Math.floor(DIAS - (agora - baixadoEm) / 864e5);
  const vencida = (baixadoEm, agora) => diasRestantes(baixadoEm, agora) < 0;
  const precisaRenovar = (baixadoEm, agora) => diasRestantes(baixadoEm, agora) <= AVISO;

  // relatório de uso (FUMS): usa o script oficial; se ele não carregou (sem internet), guarda para mandar depois
  function reportarUso(token) {
    if (!token || typeof window === 'undefined' || !window.fums) return;
    window.fums('trackView', token);
  }
  // selo do capítulo `ci` do livro `bi` (tokens vem de baixar())
  const seloDoCapitulo = (tokens, bi, ci) => { const r = tokens?.[bi]; return r ? r.t[r.i[ci]] || '' : '' };

  const api = {listarPortugues, baixar, lerVersiculos, creditoCurto, diasRestantes, vencida, precisaRenovar, reportarUso, seloDoCapitulo, LIVROS, DIAS, AVISO};
  if (typeof module !== 'undefined') module.exports = api; else g.APIBIBLE = api;
})(typeof window !== 'undefined' ? window : globalThis);
