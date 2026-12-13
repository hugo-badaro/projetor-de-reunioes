# Projetor do Culto

Projeta hinos, louvores e a Bíblia no telão da igreja. Gratuito, funciona sem internet.

**Usar online:** https://hugo-badaro.github.io/projetor-de-reunioes/
**Baixar o aplicativo:** [Windows](https://github.com/hugo-badaro/projetor-de-reunioes/releases/latest/download/Projetor-de-Reunioes-Windows.exe) · [Mac](https://github.com/hugo-badaro/projetor-de-reunioes/releases/latest/download/Projetor-de-Reunioes-Mac.dmg)

- 686 hinos do hinário *Hinos e Cânticos*, 33 louvores e a Bíblia completa (Bíblia Livre).
- Prévia separada do que está no ar: prepare o próximo hino enquanto o atual segue no telão.
- Ordem do culto, tela preta, tela sem texto, tela de espera.
- Personalização: nome e cidade da igreja, mensagem ou versículo da espera, símbolo ou logotipo, fundos e imagem de fundo, fonte e tamanho.
- Músicas próprias (criar, editar, copiar um hino) e envio de sugestões ao Auditório Evangélico.
- No aplicativo, o telão abre sozinho em tela cheia no projetor (segunda tela).

Criado pelo **Auditório Evangélico de Manaus**. Toda honra e toda glória sejam dadas ao nosso Senhor Jesus!

## Para quem mantém

- `web/` é o sistema inteiro (o site publica esta pasta). `web/config.js` tem os contatos de sugestão.
- `electron/` empacota `web/` como aplicativo.
- Nova versão do aplicativo: aumente `version` no `package.json` (e `VER` em `web/sw.js`), faça commit e crie a tag: `git tag v1.0.1 && git push --tags`. O GitHub gera os instaladores de Windows e Mac sozinho.
- Testar localmente: `npm install` e `npm start`.

Texto bíblico: Bíblia Livre (BLIVRE), © 2018 Diego Santos, Mario Sérgio e Marco Teles, licença CC BY 3.0 BR.
