// Mapas e fotos do estudo dos livros. Todas do Wikimedia Commons, em domínio público, CC0 ou CC BY (crédito sempre mostrado).
// f = arquivo em estudo-img/ · t = título · c = crédito · l = licença · u = página da imagem no Commons
window.ESTUDO_IMG = {
  img: {
    exodo: {f: 'exodo.jpg', t: 'Rota do êxodo: do Egito a Canaã', c: 'George F. Cram, mapa do século XIX', l: 'Domínio público', u: 'https://commons.wikimedia.org/wiki/File:George_F._Cram,_Map_of_Canaan._Part_of_Egypt_and_the_route_of_the_Israelites_through_the_wilderness_B._C._1652_-_1612_(FL37128262_3904094).jpg'},
    reino: {f: 'reino.jpg', t: 'O reino dividido: Israel e Judá (século VIII a.C.)', c: 'Tobias Schäfer 87', l: 'CC BY 4.0', u: 'https://commons.wikimedia.org/wiki/File:Kingdoms_of_Israel_and_Judah_(8th_century_BCE).svg'},
    palestina: {f: 'palestina.jpg', t: 'A Palestina no tempo de Jesus', c: 'Charles Foster Kent', l: 'Domínio público', u: 'https://commons.wikimedia.org/wiki/File:Palestine_in_the_time_of_Jesus.jpg'},
    paulo: {f: 'paulo.jpg', t: 'As viagens missionárias de Paulo', c: 'Friedrich Justus Knecht (livro); Wagner & Debes (mapa)', l: 'Domínio público', u: 'https://commons.wikimedia.org/wiki/File:Map_missionary_journeys_stpaul_knecht.png'},
    igrejas: {f: 'igrejas.jpg', t: 'As sete igrejas do Apocalipse, na Ásia Menor', c: 'Renato de Carvalho Ferreira', l: 'CC0', u: 'https://commons.wikimedia.org/wiki/File:Seven_churches_of_asia-pt.svg'},
    jerusalem: {f: 'jerusalem.jpg', t: 'Maquete de Jerusalém no tempo do Segundo Templo', c: 'Berthold Werner', l: 'Domínio público', u: 'https://commons.wikimedia.org/wiki/File:Jerusalem_Modell_BW_2.JPG'},
    isaias: {f: 'isaias.jpg', t: 'O Grande Rolo de Isaías (Qumran), capítulo 53', c: 'Foto de Ardon Bar Hama', l: 'Domínio público', u: 'https://commons.wikimedia.org/wiki/File:Great_Isaiah_Scroll_Ch53.jpg'},
    galileia: {f: 'galileia.jpg', t: 'O mar da Galileia', c: 'Pacman', l: 'Domínio público', u: 'https://commons.wikimedia.org/wiki/File:Sea_of_Galilee_2008.JPG'},
    // mapas desenhados para o projeto sobre dados do Natural Earth (s = nome da fonte mostrada no crédito)
    abraao: {f: 'abraao.jpg', t: 'A jornada de Abraão: de Ur a Canaã e ao Egito (rota esquemática)', c: 'Desenho do projeto', l: 'Dados em domínio público', s: 'Natural Earth', u: 'https://www.naturalearthdata.com/'},
    exilio: {f: 'exilio.jpg', t: 'O exílio na Assíria e na Babilônia (rotas esquemáticas)', c: 'Desenho do projeto', l: 'Dados em domínio público', s: 'Natural Earth', u: 'https://www.naturalearthdata.com/'}
  },
  // número do livro (0 = Gênesis … 65 = Apocalipse) → imagens mostradas no estudo
  livro: {
    0: ['abraao'], 1: ['exodo'], 3: ['exodo'], 4: ['exodo'], 5: ['exodo'],
    10: ['reino'], 11: ['reino', 'exilio'], 13: ['reino', 'exilio'], 22: ['isaias', 'reino', 'exilio'], 23: ['exilio'], 24: ['exilio'], 25: ['exilio'], 26: ['exilio'], 27: ['reino'], 29: ['reino'], 32: ['reino'],
    39: ['palestina', 'galileia', 'jerusalem'], 40: ['palestina', 'galileia'], 41: ['palestina', 'galileia', 'jerusalem'], 42: ['palestina', 'galileia', 'jerusalem'],
    43: ['paulo', 'palestina'], 44: ['paulo'], 45: ['paulo'], 46: ['paulo'], 47: ['paulo'], 48: ['paulo'], 49: ['paulo'], 50: ['paulo'], 51: ['paulo'], 52: ['paulo'],
    53: ['paulo'], 54: ['paulo'], 55: ['paulo'], 56: ['paulo'],
    65: ['igrejas']
  }
};
