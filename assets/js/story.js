/*
 * A Maré que Sussurra — dados da história (fundação da versão pública)
 *
 * Como expandir:
 * - Cada nó é uma cena. `choices` liga cenas e declara o custo de tempo
 *   em minutos, que o motor exibe no botão e aplica ao relógio.
 * - `effects` pode trazer: tired (cansaço), clue (pista), item (item),
 *   sleep: { hours, safe } para dormir.
 * - `requires: { item: "óleo" }` trava uma escolha até o jogador ter o item.
 * - Novos capítulos entram como novos conjuntos de nós; registre o capítulo
 *   em `chapters` e desbloqueie em `unlockedChapters` quando estiver pronto.
 */
window.STORY = {
  startNode: "inicio",
  startMinutes: 17 * 60 + 10, // Dia 1, 17:10
  chapters: [
    { id: 1, title: "Capítulo I — O Farol de Pedra Negra", playable: true },
    { id: 2, title: null, playable: false },
    { id: 3, title: null, playable: false },
    { id: 4, title: null, playable: false },
    { id: 5, title: null, playable: false },
    { id: 6, title: null, playable: false }
  ],
  places: {
    cais: {
      name: "Cais das Redes",
      art: "cais",
      description: "Barcos encalhados na lama da maré baixa e redes estendidas como teias. O cheiro de sal e peixe morto nunca sai da roupa de quem passa."
    },
    pensao: {
      name: "Pensão da Dona Odete",
      art: "pensao",
      description: "A única hospedagem da vila. O livro de visitas tem páginas arrancadas exatamente nos meses em que o farol apagou."
    },
    praia: {
      name: "Praia das Pegadas",
      art: "praia",
      description: "Areia negra e conchas ocas. Na maré baixa aparecem pegadas que saem do mar — e nenhuma que volte para ele."
    },
    arquivo: {
      name: "Arquivo da Vila",
      art: "arquivo",
      description: "Registros de nascimento, óbito e naufrágio guardados em caixas de madeira. Alguns nomes foram riscados com tinta ainda fresca."
    },
    capela: {
      name: "Capela de São Brandão",
      art: "capela",
      description: "Sino rachado, bancos voltados para a parede do fundo. Dizem que é para ninguém ver quem entra pela porta durante a missa da maré."
    },
    farol: {
      name: "Farol de Pedra Negra",
      art: "farol",
      description: "Torre de pedra escura sobre os recifes. A luz gira mesmo nas noites em que ninguém sobe para acendê-la."
    },
    lente: {
      name: "Sala da Lente",
      art: "lente",
      description: "O coração de vidro do farol. De perto, a lente parece um olho — e olhos, aqui, costumam olhar de volta."
    }
  },
  nodes: {
    inicio: {
      place: "cais",
      art: "cais",
      speaker: "Narrador",
      text: "A carta chegou sem remetente, {name}: “O farol apagou de novo. Venha antes da maré alta.” Você desce do ônibus no Cais das Redes às 17h10, com a mala numa mão e a carta amassada na outra. O Farol de Pedra Negra recorta o céu cinzento ao longe — apagado, mas de algum modo atento.",
      choices: [
        { label: "Falar com o pescador sobre o clima", minutes: 5, to: "pescador" },
        { label: "Reler a carta antiga com calma", minutes: 20, to: "carta", effects: { clue: "A carta foi escrita com tinta de lula e cheira a maré baixa." } },
        { label: "Ir direto à pensão da vila", minutes: 15, to: "pensao" }
      ]
    },
    pescador: {
      place: "cais",
      art: "cais",
      speaker: "Silas, o pescador",
      text: "“Tempo fechando, {name}. Maré alta às nove, e quem conhece a vila não fica na rua depois dela.” Silas não olha para o céu ao falar do clima. Olha para o farol. “Se veio pelo farol… não suba sozinho. E não durma na praia.”",
      choices: [
        { label: "Perguntar por que o farol apagou", minutes: 10, to: "farol_caminho", effects: { clue: "Silas jura que a luz girou sozinha na noite em que apagou." } },
        { label: "Ajudar Silas a remendar a rede", minutes: 30, to: "rede", effects: { item: "óleo" } },
        { label: "Caminhar pela praia até os recifes", minutes: 15, to: "praia" }
      ]
    },
    rede: {
      place: "cais",
      art: "cais",
      speaker: "Silas, o pescador",
      text: "Você remenda a rede em silêncio, do jeito que a vila gosta. Ao terminar, Silas empurra uma lata de óleo de lamparina para as suas mãos. “Para a lente, se for teimoso. Favor se paga com favor, {name} — eu lembro.”",
      choices: [
        { label: "Seguir para o farol antes da maré", minutes: 20, to: "farol_caminho" },
        { label: "Passar na pensão para descansar", minutes: 15, to: "pensao" }
      ]
    },
    carta: {
      place: "cais",
      art: "cais",
      speaker: "Narrador",
      text: "Vinte minutos de leitura e a letra muda no meio da carta, como se outra mão tivesse terminado a frase: “…e traga o seu nome inteiro. A maré coleciona nomes incompletos.” No verso, um nome riscado até furar o papel. O seu sobrenome, {name}.",
      choices: [
        { label: "Procurar o nome no arquivo da vila", minutes: 15, to: "arquivo" },
        { label: "Perguntar a Dona Odete na pensão", minutes: 15, to: "pensao" }
      ]
    },
    pensao: {
      place: "pensao",
      art: "pensao",
      speaker: "Dona Odete",
      text: "A pensão cheira a café e madeira molhada. Dona Odete registra seu nome no livro de visitas sem perguntar — ela já sabia como se escreve. “Quarto 3, {name}. Tranque a porta. Se ouvir batidas depois da maré alta, não responda com o seu nome.”",
      choices: [
        { label: "Conversar com Dona Odete sobre a carta", minutes: 10, to: "odete" },
        { label: "Folhear o livro de visitas antigo", minutes: 20, to: "livro", effects: { clue: "Hóspedes de 40 anos atrás assinaram com o mesmo nome: o seu." } },
        { label: "Dormir em segurança no quarto 3 (6 horas)", minutes: 360, to: "sonho", effects: { sleep: { hours: 6, safe: true } } }
      ]
    },
    odete: {
      place: "pensao",
      art: "pensao",
      speaker: "Dona Odete",
      text: "“Carta sem remetente é o jeito da maré de chamar.” Odete baixa a voz. “O faroleiro anterior também recebeu uma. Ele acendeu a lente na noite errada, {name}. Se for subir, leve óleo — e volte antes de a luz completar três voltas.”",
      choices: [
        { label: "Contar a verdade: a carta trazia seu sobrenome riscado", minutes: 10, to: "capela", effects: { clue: "Odete confirma: a maré risca o nome de quem ela pretende guardar." } },
        { label: "Mentir: dizer que veio só a passeio", minutes: 5, to: "arquivo" },
        { label: "Pedir óleo de lamparina emprestado", minutes: 10, to: "pensao_volta", effects: { item: "óleo" } }
      ]
    },
    pensao_volta: {
      place: "pensao",
      art: "pensao",
      speaker: "Dona Odete",
      text: "Odete entrega a lata de óleo sem cobrar. “Devolva cheia ou não devolva. Só não deixe a lente acesa tempo demais olhando para você.” Lá fora, o sino rachado da capela marca a hora errada.",
      choices: [
        { label: "Ir ao farol agora", minutes: 20, to: "farol_caminho" },
        { label: "Passar antes pela capela", minutes: 10, to: "capela" }
      ]
    },
    livro: {
      place: "pensao",
      art: "pensao",
      speaker: "Narrador",
      text: "Página após página, a mesma assinatura em caligrafias diferentes, sempre na véspera de uma maré alta histórica. A última entrada é de amanhã. Com a sua letra, {name}. Você fecha o livro depressa demais e o barulho acorda algo no andar de cima — ou é só a madeira.",
      choices: [
        { label: "Ir ao arquivo conferir os registros", minutes: 15, to: "arquivo" },
        { label: "Dormir em segurança no quarto 3 (6 horas)", minutes: 360, to: "sonho", effects: { sleep: { hours: 6, safe: true } } }
      ]
    },
    sonho: {
      place: "pensao",
      art: "pensao",
      speaker: "Sonho",
      text: "Você sonha com a vila submersa e os moradores andando no fundo do mar, de olhos abertos, repetindo nomes em coro. Um deles para diante de você e sussurra o seu — inteiro, sílaba por sílaba. Você acorda com gosto de sal e uma certeza: a lente precisa ser acesa, ou apagada para sempre, antes da próxima maré alta.",
      choices: [
        { label: "Levantar e ir ao farol", minutes: 20, to: "farol_caminho" },
        { label: "Anotar o sonho e ir ao arquivo", minutes: 25, to: "arquivo", effects: { clue: "No sonho, os afogados repetiam nomes — o seu estava entre eles." } }
      ]
    },
    praia: {
      place: "praia",
      art: "praia",
      speaker: "Narrador",
      text: "A Praia das Pegadas guarda o que a maré traz e não leva de volta. Pegadas recentes saem da água e sobem em direção à vila, descalças, com seis dedos. Um barco encalhado range na lama, convidativo demais para quem está cansado.",
      choices: [
        { label: "Examinar as pegadas de perto", minutes: 15, to: "pegadas", effects: { clue: "As pegadas têm seis dedos e param diante da pensão." } },
        { label: "Dormir no barco encalhado (4 horas, lugar inseguro)", minutes: 240, to: "despertar_barco", effects: { sleep: { hours: 4, safe: false } } },
        { label: "Voltar ao cais", minutes: 15, to: "pescador" }
      ]
    },
    pegadas: {
      place: "praia",
      art: "praia",
      speaker: "Narrador",
      text: "Seguindo as pegadas, você percebe o padrão: elas param em cada porta da vila, como quem confere uma lista. Diante da pensão, há dezenas sobrepostas. Diante da capela, nenhuma — o sal grosso na soleira funciona, ou a lista ainda não chegou lá.",
      choices: [
        { label: "Ir à capela investigar o sal", minutes: 10, to: "capela" },
        { label: "Seguir para o farol pelos recifes", minutes: 25, to: "farol_caminho" }
      ]
    },
    despertar_barco: {
      place: "praia",
      art: "praia",
      speaker: "Narrador",
      text: "Você acorda no barco com a maré lambendo o casco e a mala aberta ao lado, tudo molhado — menos a carta, seca e dobrada de um jeito que você não dobrou. Dormir em lugar errado tem preço nesta vila, {name}. O farol, apagado, parece mais perto do que antes.",
      choices: [
        { label: "Ir ao farol agora, sem perder tempo", minutes: 20, to: "farol_caminho" },
        { label: "Voltar à pensão para se recuperar", minutes: 15, to: "pensao" }
      ]
    },
    capela: {
      place: "capela",
      art: "capela",
      speaker: "Narrador",
      text: "Na Capela de São Brandão, os bancos encaram a parede e o sal desenha um círculo gasto no chão. No altar, um caderno de orações lista nomes riscados — e um espaço em branco, do tamanho exato do seu nome, {name}.",
      choices: [
        { label: "Ler o caderno de orações antigo", minutes: 20, to: "arquivo", effects: { clue: "O caderno risca o nome de quem a maré já guardou." } },
        { label: "Pegar um punhado do sal da soleira", minutes: 5, to: "capela_sal", effects: { item: "sal" } },
        { label: "Sair e ir ao farol", minutes: 25, to: "farol_caminho" }
      ]
    },
    capela_sal: {
      place: "capela",
      art: "capela",
      speaker: "Narrador",
      text: "O sal formiga na palma da mão, como se estivesse vivo e com fome. Lá fora, a maré começa a subir e o sino rachado toca uma vez, sozinho. É hora de decidir o que fazer com a luz do farol.",
      choices: [
        { label: "Subir ao farol", minutes: 25, to: "farol_caminho" },
        { label: "Conferir o arquivo antes", minutes: 15, to: "arquivo" }
      ]
    },
    arquivo: {
      place: "arquivo",
      art: "arquivo",
      speaker: "Narrador",
      text: "O Arquivo da Vila guarda nascimento, óbito e naufrágio na mesma caixa, porque aqui as três coisas costumam andar juntas. O índice antigo, encadernado em couro de peixe, traz o seu sobrenome na primeira página — e na última.",
      choices: [
        { label: "Ler o índice antigo com atenção", minutes: 20, to: "indice", effects: { clue: "Cada geração da sua família perdeu alguém para a maré alta." } },
        { label: "Catalogar as caixas de naufrágio", minutes: 60, to: "catalogo", effects: { item: "óleo" } },
        { label: "Ir ao farol antes que a maré suba", minutes: 20, to: "farol_caminho" }
      ]
    },
    indice: {
      place: "arquivo",
      art: "arquivo",
      speaker: "Narrador",
      text: "O índice é uma lista de dívidas: nome, data, e o que a maré cobrou. A sua linha já existe, {name}, com a data de hoje e o campo da cobrança em branco — esperando você escolher como pagar: com a luz, ou com o nome.",
      choices: [
        { label: "Subir ao farol e encarar a lente", minutes: 20, to: "farol_caminho" },
        { label: "Buscar sal na capela primeiro", minutes: 10, to: "capela" }
      ]
    },
    catalogo: {
      place: "arquivo",
      art: "arquivo",
      speaker: "Narrador",
      text: "Uma hora catalogando caixas e você encontra, entre relógios parados às 21h, uma lata de óleo de lamparina ainda cheia, etiquetada: “para o próximo faroleiro”. O próximo, aparentemente, é você.",
      choices: [
        { label: "Levar o óleo e ir ao farol", minutes: 20, to: "farol_caminho" },
        { label: "Descansar na pensão antes", minutes: 15, to: "pensao" }
      ]
    },
    farol_caminho: {
      place: "farol",
      art: "farol",
      speaker: "Narrador",
      text: "O caminho de pedra até o Farol de Pedra Negra some e reaparece conforme a maré respira. A porta da torre está entreaberta, embora Silas jure que a trancou. De dentro vem um cheiro de óleo velho e de fundo do mar.",
      choices: [
        { label: "Subir a escada da torre", minutes: 25, to: "sala_lente" },
        { label: "Contornar os recifes procurando outra entrada", minutes: 20, to: "recifes", effects: { clue: "Nos recifes há uma segunda porta, voltada para o mar aberto." } }
      ]
    },
    recifes: {
      place: "farol",
      art: "praia",
      speaker: "Narrador",
      text: "Entre os recifes, conchas ocas repetem o som da maré com um atraso de alguns segundos — como se algo, lá embaixo, estivesse aprendendo a imitar. A segunda porta do farol só abre por dentro. Ou por baixo.",
      choices: [
        { label: "Voltar e subir pela porta principal", minutes: 15, to: "sala_lente" },
        { label: "Ouvir as conchas por mais tempo", minutes: 20, to: "sala_lente", effects: { tired: 10, clue: "As conchas repetem nomes, não o som do mar." } }
      ]
    },
    sala_lente: {
      place: "lente",
      art: "lente",
      speaker: "Narrador",
      text: "A Sala da Lente é menor do que deveria e maior do que cabe na torre. A lente, apagada, reflete a vila inteira — e nela, {name}, todas as janelas estão acesas e todas as portas, abertas. O diário do faroleiro anterior espera sobre a mesa, aberto na última página.",
      choices: [
        { label: "Ler o diário do faroleiro", minutes: 20, to: "diario", effects: { clue: "“A luz não guia os barcos. Ela escolhe quais voltam.”" } },
        { label: "Acender a lente com o óleo", minutes: 15, to: "final_guardiao", requires: { item: "óleo" } },
        { label: "Traçar um círculo de sal e apagar a lente para sempre", minutes: 30, to: "final_mare", requires: { item: "sal" } },
        { label: "Descer e buscar o que falta na vila", minutes: 20, to: "pensao" }
      ]
    },
    diario: {
      place: "lente",
      art: "lente",
      speaker: "Diário do faroleiro",
      text: "“Quem acende a lente vira faroleiro: a vila dorme, os barcos voltam, e o nome de quem acendeu fica riscado no arquivo. Quem apaga a lente com sal liberta os nomes — e a maré, sem luz para escolher, cobra de quem estiver na rua.” A última linha é recente. É a sua letra, {name}.",
      choices: [
        { label: "Acender a lente e assumir o posto", minutes: 15, to: "final_guardiao", requires: { item: "óleo" } },
        { label: "Apagar a lente com o círculo de sal", minutes: 30, to: "final_mare", requires: { item: "sal" } },
        { label: "Descer e buscar o que falta na vila", minutes: 20, to: "pensao" }
      ]
    },
    final_guardiao: {
      place: "lente",
      art: "lente",
      speaker: "Final I — O Novo Guardião",
      ending: "guardiao",
      text: "A lente acende e gira. Lá embaixo, as janelas da vila se apagam uma a uma, aliviadas, e os barcos voltam guiados por uma luz que só eles veem. No arquivo, o seu nome amanhece riscado. Você é o faroleiro agora, {name} — e a maré, paciente, já escreve a próxima carta.",
      choices: []
    },
    final_mare: {
      place: "lente",
      art: "lente",
      speaker: "Final II — A Maré Sem Luz",
      ending: "mare",
      text: "O círculo de sal fecha e a lente morre com um suspiro de vidro. No arquivo, os nomes riscados voltam a aparecer, um por um, como quem acorda. Mas naquela noite, sem luz para escolher, a maré sobe mais alto do que nunca — e a vila aprende o preço de dever a ninguém. Você volta para casa com o nome inteiro, {name}. Quase inteiro.",
      choices: []
    }
  }
};
