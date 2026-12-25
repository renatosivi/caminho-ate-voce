/* ============================================================
   TODOS OS TEXTOS DO JOGO — pode editar à vontade.
   Cada fala é ["Quem fala", "Texto"]. Deixe "" para narração.
   ============================================================ */
const TEXTOS = {
  intro: [
    ["", "Véspera de Natal. A neve cai sem parar..."],
    ["", "Kedja, o Renato está te esperando no alto da Montanha da Estrela."],
    ["", "A vila, o bosque e a montanha: três caminhos até ele."],
  ],

  /* ---------- FASE 1: a vila ---------- */
  noelInicio: [
    ["Papai Noel", "Ho, ho, ho! Feliz Natal, Kedja!"],
    ["Papai Noel", "O Renato passou por aqui. Disse que vai te esperar lá no alto."],
    ["Papai Noel", "Mas o vento espalhou 5 presentes dele pela vila. Junte todos e o portão se abre!"],
  ],
  noelEspera: [["Papai Noel", "Ainda faltam presentes. Olhe perto das casas e dos pinheiros."]],
  noelPronto: [["Papai Noel", "O portão está aberto. Vá, querida!"]],
  duende: [
    ["Duende", "Segure B enquanto anda para correr!"],
    ["Duende", "E aperte A para conversar e ler placas."],
  ],
  boneco: [["Boneco de Neve", "Psiu... Ele foi para o norte. E não parava de repetir: “minha garota...”"]],
  pinguim: [["Pinguim", "A árvore da praça está linda, mas ele disse que você é mais."]],
  placa1: [["Placa", "VILA DOS PINHEIROS. Onde toda janela fica acesa esperando alguém."]],
  presentes: [
    "“Cada presente é um pedacinho do meu carinho por você.”",
    "“Seu sorriso é a luz mais bonita do Natal.”",
    "“Com você, até o frio fica quentinho.”",
    "“Minha garota, você está no caminho certo.”",
    "“O meu presente favorito é você.”",
  ],
  portaoAbre1: [["", "Você juntou os 5 presentes! O portão ao norte se abriu."]],

  /* ---------- FASE 2: o bosque e a coelhinha ---------- */
  coelhaSumiu: [
    ["", "Penas brancas sobre a neve... Você conhece essas asas."],
    ["Kedja", "É a coelhinha que o meu amor me deu! Preciso encontrá-la."],
  ],
  penas: [
    "Uma pena branca, bem comprida.",
    "Outra pena. Ela passou por aqui!",
    "A terceira pena ainda está quentinha...",
  ],
  achouCoelha: [
    ["", "Um bater de asas... e algo macio pousa do seu lado."],
    ["Kedja", "Minha coelhinha! Achei você!"],
    ["Coelhinha", "*pisca os olhos verdes e balança as longas orelhas*"],
    ["", "Ela vai voar na frente para te guiar. De frente para a água, aperte A e ela te leva voando."],
  ],
  renaAntes: [["Rena", "Vi uma coelhinha branca voando por aqui. Siga as penas!"]],
  rena: [
    ["Rena", "Os três sinos de Natal abrem o portão do bosque."],
    ["Rena", "Siga a sua coelhinha. Ela sabe onde eles estão."],
  ],
  renaPronto: [["Rena", "Que som bonito! O caminho para a montanha está aberto."]],
  pinguimGelo: [["Pinguim", "Cuidado no lago! No gelo, você só para quando bate em alguma coisa."]],
  placa2: [["Placa", "BOSQUE CONGELADO. Escorregadio para os pés, quentinho para o coração."]],
  sinos: [
    "O sino canta: “Amor, continue. Estou te esperando.”",
    "O sino canta: “Você consegue, minha garota!”",
    "O sino canta: “Falta pouco, amor.”",
  ],
  portaoAbre2: [["", "Os sinos tocaram juntos! O portão ao norte se abriu."]],
  despedida: [
    ["Coelhinha", "*esfrega o focinho na sua mão*"],
    ["", "Ela te trouxe até o pé da montanha. Daqui em diante, o caminho é seu."],
  ],
  carinho: [["Coelhinha", "*fecha os olhos verdes e se aconchega em você*"]],

  /* ---------- FASE 3: a montanha ---------- */
  noite: [["", "A noite caiu. Lá no alto, uma estrela espera para brilhar."]],
  coruja: [
    ["Coruja", "Uuh... A noite está escura na montanha."],
    ["Coruja", "Acenda as 3 lamparinas (aperte A) para a estrela mostrar o caminho."],
  ],
  corujaPronto: [["Coruja", "Uuh! Olhe a estrela. Ele está logo ali em cima."]],
  placa3: [["Placa", "MONTANHA DA ESTRELA. No topo, uma cabana e um coração esperando."]],
  lampioes: [
    "Uma luz se acende... como quando você chega.",
    "Mais uma luz. O caminho até ele está ficando claro.",
    "A última luz! A estrela brilhou lá em cima.",
  ],
  portaoAbre3: [["", "O portão da cabana se abriu."]],

  /* ---------- FINAL ---------- */
  final1: [
    ["Renato", "Minha garota... você veio."],
    ["Kedja", "Amor! Eu te encontrei!"],
    ["Kedja", "Atravessei toda essa neve só para ficar pertinho de você."],
  ],
  final2: [["Renato", "Você está comigo. Se mantenha colada em mim. Sempre vou cuidar de você."]],

  /* ---------- AVISOS ---------- */
  semCoelha: [["", "A água está gelada demais... Só voando. Encontre a coelhinha!"]],
  aguaFria: [["", "A água está gelada demais. Melhor ir pela ponte."]],
  dicaVoo: [["", "Aperte A para a coelhinha te levar voando por cima da água."]],
  portaoFechado: [["", "O portão está fechado. Veja o objetivo no canto da tela."]],
};
