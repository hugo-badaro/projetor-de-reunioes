/* Idioma do painel. O texto de origem é português; em inglês, este dicionário troca os textos da interface na tela.
   Nunca traduz o telão, as letras, os nomes de livros e as coisas que a igreja cadastra (ver SKIP). */
(() => {
let lang = 'pt';
try {lang = JSON.parse(localStorage.getItem('pc.settings') || '{}').lang === 'en' ? 'en' : 'pt'} catch {}
document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';

const EN = {
  'Projetor de Reuniões': 'Meeting Projector', 'Telão desconectado': 'Screen not connected', 'Telão conectado': 'Screen connected', 'Baixar app': 'Download app',
  'Configurações': 'Settings', 'Configurações e personalização': 'Settings and customization', 'Configurações e personalização: igreja, aparência e telão': 'Settings and customization: church, appearance and screen', 'Referência e crédito (embaixo da letra):': 'Reference and credit (below the text):', 'Personalizar': 'Customize', 'Abrir telão': 'Open screen', 'Tela cheia': 'Full screen', 'Hinário': 'Hymnal', 'Louvores': 'Praise', 'Novos': 'New', 'Slides': 'Slides',
  'Bíblia': 'Bible', 'Ver o que está no ar': 'Go to what is on air', 'Ordem da reunião': 'Meeting order', 'Na ordem da reunião': 'In the meeting order',
  'Projetar do início': 'Project from the start', 'No ar': 'On air', 'NO AR': 'ON AIR', 'Anterior': 'Previous', 'Próximo': 'Next', 'Tela preta': 'Black screen',
  'Sem texto': 'No text', 'Espera': 'Waiting', 'Limpar': 'Clear', 'Tipo de reunião…': 'Meeting type…', 'Tipo de reunião': 'Meeting type',
  'Escolha o próximo hino, passagem ou slide à vontade: o telão só muda quando você clicar numa tela ou usar': 'Pick the next hymn, passage or slide freely: the screen only changes when you click a screen or use',
  'Criado pelo': 'Created by', '· Toda honra e toda glória sejam dadas ao nosso Senhor Jesus!': '· All honor and all glory be to our Lord Jesus!',
  'Toda honra e toda glória sejam dadas ao nosso Senhor Jesus!': 'All honor and all glory be to our Lord Jesus!', 'Relatórios': 'Reports',
  'Igreja': 'Church', 'Aparência do app': 'App appearance', 'Fundos e imagens': 'Backgrounds and images', 'Letras no telão': 'Text on screen', 'Tela de espera': 'Waiting screen',
  'Cópia de segurança': 'Backup', 'Sua igreja': 'Your church', 'Nome da igreja': 'Church name', 'Cidade / localidade': 'City / location',
  'Aparecem no alto do painel e na tela de espera.': 'Shown at the top of the panel and on the waiting screen.', 'Tipos de reunião': 'Meeting types', 'Um por linha': 'One per line',
  'Aparecem na lista “Ordem da reunião” e nos relatórios.': 'Shown in the “Meeting order” list and in the reports.', 'Modo': 'Mode', 'Escuro': 'Dark', 'Claro': 'Light',
  'Cor do painel': 'Panel color', 'Azul': 'Blue', 'Vinho': 'Wine', 'Verde': 'Green', 'Grafite': 'Graphite', 'Fonte do painel': 'Panel font', 'Símbolo do app': 'App symbol',
  'Templo': 'Church', 'Cruz': 'Cross', 'Pomba': 'Dove', 'Chama': 'Flame', 'Coroa': 'Crown', 'Logotipo': 'Logo', 'Nenhum': 'None',
  'Aparece no alto do painel, na tela inicial e no ícone da aba do navegador.': 'Shown at the top of the panel, on the start screen and on the browser tab icon.',
  'Idioma': 'Language', 'Fundo do telão': 'Screen background', 'Noite': 'Night', 'Terra': 'Earth', 'Preto': 'Black', 'Fotos de fundo': 'Background photos',
  'Cada situação pode ter sua foto. Sem foto, vale o fundo acima.': 'Each situation can have its own photo. Without a photo, the background above is used.',
  'Do computador': 'From computer', 'Remover': 'Remove', 'Hinos e louvores': 'Hymns and praise songs', 'Slides próprios': 'Custom slides',
  'Escurecer as fotos para o texto ler bem:': 'Darken photos so text stays readable:', 'Galeria de fotos': 'Photo gallery', 'Aplicar em': 'Apply to', 'Hinos': 'Hymns', 'Todas': 'All',
  'Bíblia aberta': 'Open Bible', 'Pomba branca': 'White dove', 'Pomba no céu': 'Dove in the sky', 'Pomba em voo': 'Dove in flight', 'Cruz iluminada': 'Lit cross',
  'Pôr do sol no mar': 'Sunset over the sea', 'Pôr do sol no lago': 'Sunset over the lake', 'Amanhecer no mar': 'Sunrise at sea', 'Nuvens e luz': 'Clouds and light',
  'Luz na floresta': 'Light in the forest', 'Árvores ao amanhecer': 'Trees at dawn', 'Montanhas': 'Mountains', 'Lago com neblina': 'Misty lake', 'Lago espelhado': 'Mirror lake',
  'Árvore no lago': 'Tree in the lake', 'Campo de trigo': 'Wheat field', 'Colina verde': 'Green hill', 'Céu estrelado': 'Starry sky', 'Rio ao entardecer': 'River at dusk',
  'Créditos das fotos': 'Photo credits', 'Fotos do Wikimedia Commons, usadas conforme a licença de cada autor:': 'Photos from Wikimedia Commons, used under each author’s license:',
  'Fonte do telão': 'Screen font', 'Montserrat (moderna)': 'Montserrat (modern)', 'Source Sans (clássica)': 'Source Sans (classic)',
  'Nunito (suave)': 'Nunito (soft)', 'Lora (com serifa)': 'Lora (serif)', 'Source Serif (tradicional)': 'Source Serif (traditional)', 'Tamanho': 'Size',
  'Hinos e louvores:': 'Hymns and praise songs:', 'Bíblia:': 'Bible:', 'Slides próprios:': 'Custom slides:', 'Estilo': 'Style', 'Espessura da letra': 'Font weight',
  'Normal': 'Regular', 'Seminegrito (recomendado)': 'Semibold (recommended)', 'Negrito': 'Bold', 'Tudo em MAIÚSCULAS': 'ALL CAPS',
  'Mostrar número e título do hino no alto da tela': 'Show hymn number and title at the top of the screen', 'Versão': 'Version',
  'Destacar as palavras de Jesus': 'Highlight the words of Jesus', '(na BPM e na King James, que marcam essas falas)': '(in the BPM and King James, which mark these words)',
  'Mostrar a sigla da versão junto da referência (ex.: João 3:16 · KJV)': 'Show the version abbreviation next to the reference (e.g. John 3:16 · KJV)',
  'Informações de apoio nos hinos': 'Singing cues in hymns', 'Mostrar no telão quem canta cada parte e as repetições': 'Show on screen who sings each part and the repeats',
  'Aparecem só nos hinos e louvores que têm essas marcações: [Homens], [Mulheres] e [Todos] numa linha, [2x] para repetir e (texto) para o eco ou resposta. Desligando, o telão mostra só a letra.':
    'Only shown in hymns and praise songs that have these marks: [Homens] (men), [Mulheres] (women) and [Todos] (all) on their own line, [2x] to repeat and (text) for an echo or response. Turned off, the screen shows only the lyrics.',
  'Textos': 'Texts', 'Título grande (vazio = nome da igreja)': 'Large title (empty = church name)', 'Mensagem ou versículo': 'Message or verse', 'Referência': 'Reference',
  'Mostrar o tipo da reunião (ex.: Reunião de oração)': 'Show the meeting type (e.g. Prayer meeting)', 'Símbolo': 'Symbol', 'Enviar logotipo': 'Upload logo',
  'O logotipo aparece no lugar do símbolo. Use PNG com fundo transparente.': 'The logo replaces the symbol. Use a PNG with a transparent background.',
  'Salva configurações, fotos, músicas, slides e a ordem da reunião num arquivo. Serve também para levar tudo para outro computador.': 'Saves settings, photos, songs, slides and the meeting order to a file. Also use it to move everything to another computer.',
  'Exportar arquivo': 'Export file', 'Importar arquivo': 'Import file', 'Restaurar': 'Reset', 'Volta a aparência ao padrão. Suas músicas, slides e a ordem da reunião ficam.': 'Resets the appearance to default. Your songs, slides and meeting order are kept.',
  'Restaurar aparência padrão': 'Reset default appearance', 'Hino no telão': 'Hymn on screen', 'Bíblia no telão': 'Bible on screen', 'As mudanças são salvas e aparecem no telão na hora.': 'Changes are saved and show on the screen right away.',
  'Pronto': 'Done', 'Importar PowerPoint': 'Import PowerPoint', 'Colar a letra': 'Paste lyrics', 'Tela por tela': 'Screen by screen', 'Título': 'Title', 'Tipo': 'Type', 'Hino': 'Hymn',
  'Louvor': 'Praise song', 'Autor ou observação (opcional)': 'Author or note (optional)', 'Apoio:': 'Cues:', 'Homens': 'Men', 'Mulheres': 'Women', 'Todos': 'All', 'Letra': 'Lyrics',
  'Como fica a 1ª tela': 'How the 1st screen looks', 'Dica: estrofes de até 6 linhas ficam com letra bem grande. Para repetir o coro, cole-o de novo onde ele é cantado.': 'Tip: stanzas of up to 6 lines get very large text. To repeat the chorus, paste it again where it is sung.',
  'Apoio': 'Cues', '[Homens], [Mulheres] ou [Todos] numa linha sozinha mostram quem canta o trecho; [2x] no fim da linha indica repetição; (texto) entre parênteses aparece como eco ou resposta.':
    '[Homens] (men), [Mulheres] (women) or [Todos] (all) on a line by itself show who sings that part; [2x] at the end of a line means repeat; (text) in parentheses shows as an echo or response.',
  'Salvar': 'Save', 'guarda a música na aba Novos, só neste computador.': 'keeps the song in the New tab, on this computer only.', 'Enviar para a lista oficial': 'Send to the official list',
  'manda a letra para a equipe do Auditório revisar: aprovada, ela sai da aba Novos e entra em Hinário ou Louvores para todas as igrejas na próxima versão do app.': 'sends the lyrics for the Auditório team to review: once approved, it leaves the New tab and joins the Hymnal or Praise list for every church in the next app version.',
  'Excluir': 'Delete', 'Cancelar': 'Cancel', 'Nome da apresentação': 'Presentation name', 'Novo slide': 'New slide', 'Modelo': 'Layout', 'Título (opcional)': 'Title (optional)', 'Texto (opcional)': 'Text (optional)',
  'Escolher imagem': 'Choose image', 'Subir': 'Move up', 'Descer': 'Move down', 'Duplicar': 'Duplicate', 'Excluir slide': 'Delete slide', 'Prévia': 'Preview',
  'Use para avisos, estudos, esboços da pregação, fotos e informações. Cada slide vira uma tela.': 'Use for announcements, studies, sermon outlines, photos and information. Each slide becomes a screen.',
  'Excluir apresentação': 'Delete presentation', 'Sugerir música': 'Suggest a song', 'Música': 'Song', 'Cidade': 'City', 'Seu nome e contato (opcional)': 'Your name and contact (optional)',
  'A letra vai para o Auditório Evangélico de Manaus. Se aprovada, entra no sistema para todas as igrejas na próxima atualização.': 'The lyrics go to Auditório Evangélico de Manaus. If approved, they join the system for every church in the next update.',
  'Enviar por e-mail': 'Send by email', 'Enviar por WhatsApp': 'Send by WhatsApp', 'Pedir ajuste ou melhoria': 'Request a fix or improvement',
  'Encontrou um erro, falta algum hino ou tem uma ideia? Conte para a equipe do Auditório Evangélico de Manaus.': 'Found an error, missing a hymn or have an idea? Tell the Auditório Evangélico de Manaus team.',
  'O que você precisa': 'What you need', 'Seu nome e contato': 'Your name and contact', 'Relatórios de uso': 'Usage reports', 'Últimos 30 dias': 'Last 30 days', 'Últimos 90 dias': 'Last 90 days',
  'Último ano': 'Last year', 'Desde o início': 'All time', 'Todas as reuniões': 'All meetings', 'Contado neste computador, cada vez que um hino, louvor, slide ou versículo vai ao telão.': 'Counted on this computer, every time a hymn, praise song, slide or verse goes on screen.',
  'Zerar relatórios': 'Clear reports', 'Fechar': 'Close', 'Baixar o aplicativo': 'Download the app', 'Instale no computador da igreja e use sem internet, com o telão abrindo sozinho no projetor.': 'Install it on the church computer and use it offline, with the screen opening on the projector by itself.',
  'Windows 10 ou 11 · instalador .exe': 'Windows 10 or 11 · .exe installer', 'macOS 11 ou mais novo · .dmg': 'macOS 11 or newer · .dmg',
  'Na primeira vez, o Windows pode mostrar “O Windows protegeu o computador”: clique em': 'The first time, Windows may show “Windows protected your PC”: click', 'Mais informações → Executar assim mesmo': 'More info → Run anyway',
  '. No Mac, abra com o botão direito →': '. On a Mac, right-click →', 'Abrir': 'Open', '. Isso acontece porque o app é gratuito e não tem certificado pago.': '. This happens because the app is free and has no paid certificate.',
  'Prefere não instalar nada?': 'Prefer not to install anything?', 'Instalar pelo navegador': 'Install from the browser', 'Em breve. Enquanto isso, use a versão online no Mac.': 'Coming soon. Meanwhile, use the online version on a Mac.',
  'Como usar': 'How to use', 'Ligue o projetor como': 'Connect the projector as a', 'segunda tela (estender)': 'second screen (extend)', 'e clique em': 'and click',
  'No aplicativo, o telão abre sozinho em tela cheia no projetor. No navegador (Chrome ou Edge), permita “gerenciar janelas” e ele vai para a segunda tela; clique nele (ou aperte F) para a tela cheia.': 'In the app, the screen opens by itself, full screen, on the projector. In the browser (Chrome or Edge), allow “manage windows” and it goes to the second display; click it (or press F) for full screen.',
  'Monte a': 'Build the', 'ordem da reunião': 'meeting order', 'com o botão': 'with the', 'ao lado de cada hino, passagem ou slide.': 'button next to each hymn, passage or slide.',
  'Clique numa tela para mandá-la ao telão e avance com': 'Click a screen to send it to the projector and move on with', 'ou com o passador de slides.': 'or with a slide clicker.',
  'Enquanto isso, pode procurar o próximo item: o telão não muda até você mandar.': 'Meanwhile you can look for the next item: the screen does not change until you send it.',
  'Espaço': 'Space', 'Próxima tela (no fim, segue para o próximo da ordem da reunião)': 'Next screen (at the end, a black screen, then the next item in the meeting order)', 'Tela anterior': 'Previous screen',
  'Vai direto para a estrofe': 'Jump to that stanza', 'Tela preta · sem texto · tela de espera': 'Black screen · no text · waiting screen', 'Buscar': 'Search', 'Abrir telão · tela cheia aqui': 'Open screen · full screen here',
  'Situação da janela do telão': 'Screen window status', 'Ajuda e atalhos (?)': 'Help and shortcuts (?)', 'Personalizar igreja, aparência e telão': 'Customize church, appearance and screen',
  'Abre a janela do telão (tecla T)': 'Opens the screen window (T key)', 'Projeta nesta tela (tecla F)': 'Projects on this screen (F key)', 'Novos hinos e louvores criados aqui': 'New hymns and praise songs created here',
  'Avisos, estudos, imagens e slides criados por você': 'Announcements, studies, images and slides you create', 'Ex.: João 3 16 · Sl 23 · 1 Co 13:4': 'E.g. John 3 16 · Ps 23 · 1 Cor 13:4',
  'Versão da Bíblia': 'Bible version', 'Capítulo anterior': 'Previous chapter', 'Próximo capítulo': 'Next chapter', 'Tecla B': 'B key', 'Tecla L: só o fundo, sem texto': 'L key: background only, no text', 'Tecla E': 'E key',
  'Hinos e versículos mais usados': 'Most used hymns and verses', 'Envie o logotipo em Tela de espera': 'Upload the logo under Waiting screen', 'Envie um logotipo primeiro': 'Upload a logo first',
  'Ex.: Grandioso és tu': 'E.g. How Great Thou Art', 'Marcações de apoio: clique para inserir onde está o cursor': 'Singing cues: click to insert at the cursor',
  'Cole ou digite a letra.\n\nDeixe uma linha em branco entre as estrofes:\ncada estrofe vira uma tela no telão.': 'Paste or type the lyrics.\n\nLeave a blank line between stanzas:\neach stanza becomes a screen.',
  'Ex.: Avisos da semana · Estudo de Romanos 8': 'E.g. This week’s announcements · Romans 8 study', 'Ex.: o hino 245 está com a 3ª estrofe errada…': 'E.g. hymn 245 has the 3rd stanza wrong…',
  'Baixar aplicativo': 'Download app', 'Ajuda': 'Help',
  'Antigo Testamento': 'Old Testament', 'Novo Testamento': 'New Testament', 'Voltar aos livros': 'Back to books', 'Copiar e editar': 'Copy and edit', 'Editar': 'Edit', 'Editar slides': 'Edit slides',
  'Cria uma cópia na aba Novos para editar': 'Creates a copy in the New tab to edit', 'Novo hino ou louvor': 'New hymn or praise song', 'Novo hino': 'New hymn', 'Novo louvor': 'New praise song', 'Novos slides': 'New slides',
  'Copiar para a aba Novos': 'Copy to the New tab', 'Tudo pronto para a reunião': 'Ready for the meeting', 'Escolha um hino, uma passagem ou um slide na coluna da esquerda.': 'Choose a hymn, a passage or a slide in the left column.',
  'Ligue o projetor como segunda tela e clique em': 'Connect the projector as a second screen and click', 'O telão abre sozinho em tela cheia no projetor.': 'The screen opens full screen on the projector by itself.',
  'Arraste a janela até o projetor e dê dois cliques nela.': 'Drag the window to the projector and double-click it.', 'com o': 'with the', 'ao lado de cada item.': 'next to each item.',
  'Clique numa tela para mandar ao telão e avance com': 'Click a screen to send it to the projector and move on with', 'ou com o passador.': 'or with a slide clicker.',
  'Use o': 'Use the', 'ao lado dos itens para montar a sequência. No fim de cada um,': 'next to the items to build the sequence. At the end of each one,', 'segue para o próximo.': 'moves to the next.',
  'Próximo da ordem': 'Next in the order', 'Comece por aqui': 'Start here', 'Nada na sequência': 'Nothing next', 'Tela preta até você escolher o próximo': 'Black screen until you choose the next one',
  'Fim do hino': 'End of hymn', 'Fim do louvor': 'End of praise song', 'Tirar': 'Remove', 'Tirar da ordem da reunião': 'Remove from the meeting order', 'Pôr na ordem da reunião': 'Add to the meeting order',
  'Excluir esta tela': 'Delete this screen', 'Nova tela': 'New screen', 'Hino salvo na aba Novos': 'Hymn saved in the New tab', 'Louvor salvo na aba Novos': 'Praise song saved in the New tab',
  'Nada encontrado.': 'Nothing found.', 'Mostrando 300. Refine a busca.': 'Showing 300. Refine your search.', 'Livro não encontrado. Tente “João 3 16” ou “Salmos 23”.': 'Book not found. Try “John 3 16” or “Psalms 23”.',
  'Nenhum hino ou louvor novo ainda.': 'No new hymns or praise songs yet.', 'Clique em': 'Click', ': dá para importar um PowerPoint, colar a letra ou montar tela por tela.': ': import a PowerPoint, paste the lyrics or build it screen by screen.',
  'Crie avisos, estudos, esboços e fotos para projetar.': 'Create announcements, studies, outlines and photos to project.',
  'Número, título ou trecho do hino': 'Number, title or line of the hymn', 'Título ou trecho do louvor': 'Title or line of the praise song', 'Buscar nos novos hinos e louvores': 'Search new hymns and praise songs', 'Buscar nos seus slides': 'Search your slides',
  'Texto': 'Text', 'Imagem inteira': 'Full image', 'Imagem e texto': 'Image and text', 'Slides próprios mais usados': 'Most used custom slides', 'Hinos e louvores mais usados': 'Most used hymns and praise songs',
  'Versículos mais lidos': 'Most read verses', 'Livros da Bíblia mais lidos': 'Most read Bible books', 'vezes que algo foi ao telão': 'times something went on screen', 'hinos e louvores diferentes': 'different hymns and praise songs',
  'versículos diferentes': 'different verses', 'Nada registrado neste período.': 'Nothing recorded in this period.',
  'Adicionado à ordem da reunião': 'Added to the meeting order', 'Removido da ordem da reunião': 'Removed from the meeting order', 'Foto aplicada': 'Photo applied', 'Fundo aplicado': 'Background applied',
  'Arquivo importado': 'File imported', 'Slides salvos': 'Slides saved', 'Música excluída': 'Song deleted', 'Apresentação excluída': 'Presentation deleted',
  'Telão aberto na segunda tela': 'Screen opened on the second display', 'Arraste a janela até o projetor e dê dois cliques nela': 'Drag the window to the projector and double-click it',
  'Preencha o título e a letra.': 'Fill in the title and lyrics.', 'Escreva o que você precisa.': 'Write what you need.', 'Escreva um texto ou escolha uma imagem em pelo menos um slide.': 'Write some text or choose an image in at least one slide.',
  'Esse arquivo não é uma cópia do Projetor de Reuniões.': 'This file is not a Meeting Projector backup.', 'Não consegui abrir essa imagem.': 'Could not open this image.',
  'Não consegui carregar essa versão da Bíblia.': 'Could not load this Bible version.', 'Não consegui ler esse arquivo.': 'Could not read this file.', 'Não encontrei texto nesse arquivo.': 'No text found in this file.',
  'Não foi possível salvar: memória cheia.': 'Could not save: storage is full.', 'Este navegador não guarda fotos: elas somem ao fechar.': 'This browser does not keep photos: they disappear when closed.',
  'O navegador bloqueou a janela do telão. Permita pop-ups para este site e tente de novo.': 'The browser blocked the screen window. Allow pop-ups for this site and try again.',
  'O navegador não permitiu a tela cheia aqui.': 'The browser did not allow full screen here.', 'Esse é o formato antigo do PowerPoint. Abra o arquivo no PowerPoint e use “Salvar como” .pptx.': 'This is the old PowerPoint format. Open the file in PowerPoint and use “Save as” .pptx.',
  'Apagar todos os registros de uso deste computador?': 'Delete all usage records on this computer?', 'Voltar a aparência ao padrão? Suas músicas, slides e a ordem da reunião ficam.': 'Reset the appearance to default? Your songs, slides and meeting order are kept.',
  'Muda os textos do painel. As letras dos hinos e louvores continuam como estão; a Bíblia passa para uma versão em inglês.': 'Changes the panel texts. Hymn and praise lyrics stay as they are; the Bible switches to an English version.',
  'Nova música': 'New song',
  'Bíblias: Bíblia Livre (© 2018 Diego Santos, Mario Sérgio e Marco Teles, CC BY 3.0 BR); Nova Bíblia Viva (© Biblica, CC BY-SA 4.0); Bíblia Portuguesa Mundial, King James e Berean Standard Bible (domínio público). Hinário: Hinos e Cânticos.': 'Bibles: Bíblia Livre (© 2018 Diego Santos, Mario Sérgio and Marco Teles, CC BY 3.0 BR); Nova Bíblia Viva (© Biblica, CC BY-SA 4.0); Bíblia Portuguesa Mundial, King James and Berean Standard Bible (public domain). Hymnal: Hinos e Cânticos.',
  'Editar hino': 'Edit hymn', 'Editar louvor': 'Edit praise song', 'ver original': 'view original'
};
Object.assign(EN, {
  'Bíblias do api.bible (ARA, NAA, NTLH e outras)': 'api.bible Bibles (ARA, NAA, NTLH and others)',
  'Ao salvar a chave, todas as versões liberadas na sua conta são baixadas sozinhas, uma depois da outra (cerca de 4 minutos cada; as principais primeiro). Se o plano não permitir alguma, ela é pulada e o aviso aparece aqui. Todas juntas usam cerca de 2.200 das 5.000 chamadas mensais do plano gratuito.': 'When you save the key, all versions available in your account are downloaded automatically, one after the other (about 4 minutes each; the main ones first). If your plan does not allow one, it is skipped and the notice appears here. All together they use about 2,200 of the free plan\'s 5,000 monthly calls.',
  'Chave do api.bible': 'api.bible key', 'Salvar e ver as versões': 'Save and see the versions', 'Apagar a chave': 'Delete the key',
  'Versões com direitos autorais liberadas de graça pelo api.bible para uso sem fins comerciais. Cada igreja usa a sua própria chave gratuita (crie a conta em api.bible). A chave fica só neste computador e não entra na cópia de segurança. O texto baixado vale por 30 dias e é renovado sozinho quando houver internet; baixar uma versão usa cerca de 270 chamadas do limite mensal da sua conta.': 'Copyrighted versions made available free of charge by api.bible for non-commercial use. Each church uses its own free key (create an account at api.bible). The key stays only on this computer and is not included in the backup. Downloaded text is valid for 30 days and renews itself when there is internet; downloading one version uses about 270 calls of your account\'s monthly limit.',
 "Estrofe": "Verse",
 "Refrão": "Chorus",
 "vezes": "times",
 "bis": "twice",
 "3 vezes": "3 times",
 "Arranjo": "Arrangement",
 "Observação do hinário": "Hymnal note",
 "Iniciais do autor no hinário": "Author's initials in the hymnal",
 "Selecione o trecho primeiro.": "Select the text first.",
 "Informações de apoio nos hinos": "Support information in hymns",
 "Mostrar quem canta e as repetições": "Show who sings and the repeats",
 "Refrões e destaques em itálico": "Choruses and highlights in italics",
 "(como no hinário impresso)": "(as in the printed hymnal)",
 "Mostrar o número da estrofe embaixo": "Show the verse number at the bottom",
 "(ex.: Estrofe 2)": "(e.g. Verse 2)",
 "Assim aparecem no telão, só nos hinos e louvores que têm essas informações. Desligando, o telão mostra apenas a letra.": "This is how they look on screen, only in hymns and praise songs that have this information. Turning it off shows just the lyrics.",
 "Autor (opcional)": "Author (optional)",
 "Observação para quem opera (opcional; não aparece no telão)": "Note for the operator (optional; not shown on screen)",
 "Quem canta:": "Who sings:",
 "Repetir:": "Repeat:",
 "Estilo:": "Style:",
 "Itálico": "Italic",
 "Negrito": "Bold",
 "os botões inserem as marcações onde está o cursor. Homens, Mulheres, Todos e Refrão ficam numa linha só deles, antes do trecho. “bis” e “3 vezes” vão no fim da linha que se repete; sozinhos numa linha, repetem o trecho todo. Itálico e Negrito envolvem o texto selecionado. Texto entre parênteses aparece como eco ou resposta.": "the buttons insert the marks where the cursor is. Men, Women, Everyone and Chorus go on a line of their own, before the passage. “twice” and “3 times” go at the end of the repeated line; alone on a line, they repeat the whole passage. Italic and Bold wrap the selected text. Text in parentheses shows as an echo or response.",
 "Telão e projetor": "Screen and projector",
 "Tela do telão": "Screen for the display",
 "Automática: a segunda tela": "Automatic: the second screen",
 "Automática: ao clicar em Abrir telão, ele vai sozinho, em tela cheia, para a segunda tela (o projetor). Se só houver uma tela, abre numa janela; aperte F no telão para a tela cheia. No menu Telão: trocar de tela, tela cheia e fechar.": "Automatic: when you click Open screen, it goes by itself, full screen, to the second display (the projector). With only one display it opens in a window; press F on it for full screen. In the Screen menu: switch display, full screen and close.",
 "No Chrome ou Edge, ao abrir o telão o navegador pede permissão para gerenciar janelas: permita, e ele vai sozinho para a segunda tela. Clique uma vez no telão (ou aperte F) para a tela cheia. No aplicativo para computador, tudo isso é automático.": "In Chrome or Edge, when you open the screen the browser asks for permission to manage windows: allow it and it goes to the second display by itself. Click once on the screen (or press F) for full screen. In the desktop app, all of this is automatic.",
 "Depois": "Later",
 "Nova versão disponível:": "New version available:",
 "Atualizar agora": "Update now",
 "Baixar a nova versão": "Download the new version",
 "Baixando a atualização…": "Downloading the update…",
 "Atualização pronta. Reinicie o aplicativo para concluir.": "Update ready. Restart the app to finish.",
 "Reiniciar agora": "Restart now",
 "Não consegui atualizar sozinho.": "Couldn't update automatically.",
 "Baixar o instalador": "Download the installer",
 "Procurar atualização": "Check for updates",
 "Estudo do livro": "Book study",
 "Projetar": "Project",
 "Projetar o estudo desde o início": "Project the study from the start",
 "Projetar no telão": "Project on the screen",
 "Estudo": "Study",
 "telas": "screens",
 "Profecias sobre Cristo": "Prophecies about Christ",
 "Atualizando…": "Updating…",
 "Tela do computador e do projetor": "Computer and projector screen",
 "Manter a tela sempre ligada, sem protetor de tela nem descanso, enquanto a plataforma estiver aberta": "Keep the screen always on, with no screensaver or sleep, while the platform is open",
 "Mapas e fotos": "Maps and photos",
 "Clique para ampliar": "Click to enlarge",
 "Autor e data": "Author and date",
 "Contexto histórico": "Historical background",
 "Objetivo e temas": "Purpose and themes",
 "Cristo no livro e profecias": "Christ in the book and prophecies",
 "Ligações com outros livros": "Links with other books",
 "Apoio para pregação e ensino": "Help for preaching and teaching",
 "Profecias sobre Cristo ligadas a este livro": "Prophecies about Christ linked to this book",
 "Anunciado em": "Foretold in",
 "cumprido em": "fulfilled in",
 "Texto de apoio do projeto. Confira sempre na Bíblia; datas e autoria têm variações entre os estudiosos.": "Study aid written for this project. Always check it against the Bible; dates and authorship vary among scholars.",
 "Não sabe a melodia?": "Don't know the tune?",
 "Ouvir a gravação": "Listen to the recording",
 "YouTube: 4 vozes": "YouTube: 4 voices",
 "YouTube: playback": "YouTube: backing track",
 "Música 1": "Tune 1",
 "Música 2": "Tune 2",
 "Sobre a plataforma": "About the platform",
 "Procurar atualização agora": "Check for updates now",
 "Procurando…": "Checking…",
 "Mais": "More",
 "Abrir o site e os instaladores": "Open the website and installers",
 "100% é o maior tamanho que ainda cabe inteiro na tela. Diminua para deixar a letra menor (mínimo 20%).": "100% is the largest size that still fits the whole text on screen. Lower it for smaller letters (minimum 20%).",
 "O aplicativo procura atualização sozinho ao abrir e a cada hora; a versão online, a cada 20 minutos. Quando houver uma nova, aparece um aviso no alto da tela.": "The app looks for updates by itself on opening and every hour; the online version every 20 minutes. When there is a new one, a notice appears at the top of the screen.",
 "Você já está com a versão mais recente.": "You already have the latest version.",
 "A atualização automática funciona só no aplicativo instalado.": "Automatic updates work only in the installed app.",
 "Não consegui verificar agora. Confira a internet.": "Couldn't check right now. Check your internet connection.",
 "Telão aberto em tela cheia na segunda tela": "Screen opened full screen on the second display",
 "Só há uma tela: o telão abriu em janela. Aperte F nele para a tela cheia.": "Only one display: the screen opened in a window. Press F on it for full screen.",
 "Telão na segunda tela. Clique nele (ou aperte F) para a tela cheia.": "Screen on the second display. Click it (or press F) for full screen.",
 "Arraste a janela até o projetor e clique nela (ou aperte F) para a tela cheia.": "Drag the window to the projector and click it (or press F) for full screen.",
 "Clique aqui para a tela cheia": "Click here for full screen",
 "Projetar aqui": "Project here",
 "Abre o telão no projetor, em tela cheia (tecla T)": "Opens the screen on the projector, full screen (key T)",
 "Usa esta mesma tela como telão (tecla F)": "Uses this same screen as the display (key F)",
 "O telão abre sozinho, em tela cheia, no projetor.": "The screen opens by itself, full screen, on the projector.",
 "O telão vai para a segunda tela. Clique nele (ou aperte F) para a tela cheia.": "The screen goes to the second display. Click it (or press F) for full screen.",
 "Adicionar a minha Bíblia (arquivo)": "Add my own Bible (file)",
 "Nome da versão": "Version name",
 "Sigla": "Abbreviation",
 "Escolher o arquivo…": "Choose the file…",
 "Remover": "Remove",
 "Para versões com direitos autorais (ARA, NAA, NVI, NIV…), adicione o arquivo da versão que a sua igreja tem o direito de usar. Ele fica só neste computador e não é enviado a ninguém. Formato: .json com os 66 livros, cada um com seus capítulos e versículos.": "For copyrighted versions (ARA, NAA, NVI, NIV…), add the file of a version your church has the right to use. It stays only on this computer and is not sent to anyone. Format: .json with the 66 books, each with its chapters and verses.",
 "Escreva o nome da versão antes de escolher o arquivo.": "Type the version name before choosing the file.",
 "Esse arquivo não tem o formato esperado (66 livros, com capítulos e versículos).": "This file does not have the expected format (66 books, with chapters and verses).",
 "Não consegui guardar essa Bíblia neste navegador.": "Could not save this Bible in this browser.",
 "Bíblias: Bíblia Livre (© 2018 Diego Santos, Mario Sérgio e Marco Teles, CC BY 3.0 BR); Nova Bíblia Viva (© Biblica, CC BY-SA 4.0); Almeida Revista e Corrigida (1911), Bíblia Portuguesa Mundial, King James e Berean Standard Bible (domínio público). Hinário: Hinos e Cânticos.": "Bibles: Bíblia Livre (© 2018 Diego Santos, Mario Sérgio and Marco Teles, CC BY 3.0 BR); Nova Bíblia Viva (© Biblica, CC BY-SA 4.0); Almeida Revista e Corrigida (1911), Bíblia Portuguesa Mundial, King James and Berean Standard Bible (public domain). Hymnal: Hinos e Cânticos."
});
const RX = [
  [/^(\d+) hinos$/, '$1 hymns'], [/^(\d+) louvores$/, '$1 praise songs'], [/^(\d+) novos$/, '$1 new'], [/^(\d+) encontrados?$/, '$1 found'],
  [/^(\d+) apresentação$/, '$1 presentation'], [/^(\d+) apresentações$/, '$1 presentations'], [/^Hino (\d+)$/, 'Hymn $1'], [/^(\d+) versículos$/, '$1 verses'],
  [/^(\d+) capítulos$/, '$1 chapters'], [/^· (\d+) tela$/, '· $1 screen'], [/^· (\d+) telas$/, '· $1 screens'], [/^Tela (\d+) de (\d+)$/, 'Screen $1 of $2'],
  [/^Letra da tela (\d+)$/, 'Lyrics for screen $1'],
  [/^No ar: (.*) · tela (\d+) de (\d+)\. As setas continuam controlando o telão\.$/, 'On air: $1 · screen $2 of $3. The arrow keys still control the screen.'],
  [/^(\d+) telas importadas\. Confira o texto antes de salvar\.$/, '$1 screens imported. Check the text before saving.'],
  [/^Versão (\S+) · aplicativo$/, 'Version $1 · app'], [/^Versão (\S+) · online$/, 'Version $1 · online'],
  [/^Texto: (.*) — (.*)\. ARA, NAA, NVI e NIV têm direitos autorais das editoras: para usá-las, adicione o arquivo da sua versão \(mais abaixo\)\.$/, (m, a, b) => `Text: ${a} — ${b.replace('Domínio público', 'public domain').replace('Adicionada por você', 'added by you')}. ARA, NAA, NVI and NIV are copyrighted by their publishers: to use them, add the file of your version (below).`],
  [/^Excluir “(.*)” da aba Novos\?$/, 'Delete “$1” from the New tab?'], [/^Excluir a apresentação “(.*)”\?$/, 'Delete the presentation “$1”?'],
  [/^Tecle$/, 'Press'], [/^para abrir (.*) e projetar\.$/, 'to open and project $1.'], [/^para abrir (.*)\.$/, 'to open $1.'],
  [/^(.+) · Foto: (.+)$/, (m, a, b) => (EN[a] || a) + ' · Photo: ' + b]
];
const SKIP = '.stage,.slides,.books,#list .row,#order .t,.whead h1,.whead .a,#galCred,.bar .l span,textarea,input,#meeting option:not(:first-child)';
function t(s) {
  if (lang !== 'en' || typeof s !== 'string') return s;
  const k = s.trim(); if (!k) return s;
  let v = EN[k];
  if (v == null) for (const [re, r] of RX) if (re.test(k)) {v = k.replace(re, r); break}
  return v == null ? s : s.replace(k, v);
}
const skip = el => !el || !!el.closest(SKIP);
const ATTRS = ['placeholder', 'title', 'aria-label'];
function trEl(el) {
  if (skip(el)) return;
  for (const a of ATTRS) {const v = el.getAttribute(a); if (v) {const n = t(v); if (n !== v) el.setAttribute(a, n)}}
}
function trTree(root) {
  if (root.nodeType === 3) {if (!skip(root.parentElement)) {const n = t(root.nodeValue); if (n !== root.nodeValue) root.nodeValue = n} return}
  if (root.nodeType !== 1) return;
  trEl(root); root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(trEl);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (!skip(n.parentElement)) {const v = t(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v}
}
function start() {
  if (lang !== 'en') return;
  document.title = t(document.title);
  trTree(document.body);
  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === 'childList') m.addedNodes.forEach(trTree);
      else if (m.type === 'characterData') trTree(m.target);
      else if (m.type === 'attributes') trEl(m.target);
    }
  }).observe(document.body, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS});
}
window.I18N = {lang, t, start};
window.T = t;
})();
