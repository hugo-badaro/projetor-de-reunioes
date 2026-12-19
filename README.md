# Projetor de Reuniões

Projeta hinos, louvores e a Bíblia no telão da igreja. Gratuito, funciona sem internet.

**Usar online:** https://hugo-badaro.github.io/projetor-de-reunioes/
**Baixar o aplicativo:** [Windows](https://github.com/hugo-badaro/projetor-de-reunioes/releases/latest/download/Projetor-de-Reunioes-Windows.exe) · [Mac](https://github.com/hugo-badaro/projetor-de-reunioes/releases/latest/download/Projetor-de-Reunioes-Mac.dmg)

- 686 hinos do hinário *Hinos e Cânticos* (19ª edição, com itálico dos refrões, “bis”, número da estrofe e observações), 33 louvores e a Bíblia completa em várias versões (Bíblia Livre, Almeida Revista e Corrigida 1911, Nova Bíblia Viva, Bíblia Portuguesa Mundial, King James, Berean). Dá para adicionar o arquivo de uma versão com direitos autorais (ARA, NVI…).
- Prévia separada do que está no ar: prepare o próximo hino enquanto o atual segue no telão.
- Ordem do culto, tela preta, tela sem texto, tela de espera.
- Personalização: nome e cidade da igreja, mensagem ou versículo da espera, símbolo ou logotipo, fundos e imagem de fundo, fonte e tamanho.
- Músicas próprias (criar, editar, copiar um hino) e envio de sugestões ao Auditório Evangélico.
- No aplicativo, o telão abre sozinho em tela cheia no projetor (segunda tela). No Chrome/Edge ele vai para a segunda tela depois da permissão “gerenciar janelas”.
- Atualização dentro do aplicativo (Windows: baixa e instala com um clique; Mac: abre a página de download) e aviso de nova versão no site.

Criado pelo **Auditório Evangélico de Manaus**. Toda honra e toda glória sejam dadas ao nosso Senhor Jesus!

## Para quem mantém

- `web/` é o sistema inteiro (o site publica esta pasta). `web/config.js` tem os contatos de sugestão.
- `electron/` empacota `web/` como aplicativo.
- Nova versão do aplicativo: aumente `version` no `package.json` (e `VER` em `web/sw.js`), faça commit e crie a tag: `git tag v1.0.1 && git push --tags`. O GitHub gera os instaladores de Windows e Mac sozinho.
- Testar localmente: `npm install` e `npm start`.
- A atualização automática do Windows lê o `latest.yml` publicado junto de cada versão; só funciona a partir de quem já instalou a versão 1.4.0 ou mais nova.
- Como os hinos foram atualizados: veja `ATUALIZACAO-HINOS.md`.

Textos bíblicos: Bíblia Livre (© 2018 Diego Santos, Mario Sérgio e Marco Teles, CC BY 3.0 BR); Nova Bíblia Viva (© Biblica, CC BY-SA 4.0); Almeida Revista e Corrigida (Lisboa, 1911), Bíblia Portuguesa Mundial, King James e Berean Standard Bible (domínio público). ARA, NAA, NVI e NIV não são distribuídas aqui por direitos autorais.
