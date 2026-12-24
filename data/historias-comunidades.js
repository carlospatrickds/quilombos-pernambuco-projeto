// História e memória das cinco comunidades apresentadas no e-book.
// Textos das fichas da Parte 3 do e-book, com as respectivas fontes.
// Chave: código IBGE do município.
export const EBOOK_REFERENCE = "CARDOSO, Joana D’Arc Alves. Quilombos de Pernambuco: história, memória, identidade e resistência. Recife, 2026.";

const INCRA_TITLES = { label: "INCRA. Títulos expedidos às comunidades quilombolas. Brasília, DF, 15 jun. 2026", url: "https://www.gov.br/incra/pt-br/assuntos/governanca-fundiaria/titulos_expedidos_quilombolas.pdf" };
const PALMARES_LIST = { label: "IPATRIMÔNIO. Quilombos certificados: listagem com dados da Fundação Cultural Palmares, 20 jul. 2020", url: "https://www.ipatrimonio.org/wp-content/uploads/2021/01/ipatrimonio-Quilombos-certificados-2020-Fonte-Fundacao-Palmares.pdf" };

export const COMMUNITY_HISTORIES = {
  "2609600": {
    community: "Portão do Gelo, Nação Xambá",
    theme: "Memória, ancestralidade e resistência",
    sections: [
      ["Origem", "O território do Portão do Gelo fica na região de Peixinhos e São Benedito. Sua história está ligada à Nação Xambá, tradição religiosa de matriz africana que passou por Maceió, em Alagoas, antes de chegar a Pernambuco, por volta de 1930. A casa religiosa funcionou em outros lugares, como Campo Grande, e foi reaberta em 1950."],
      ["Território", "O Terreiro Santa Bárbara, Ilê Axé Oyá Meguê, é a referência central da comunidade. Ele é espaço religioso e também lugar de memória familiar, convivência e transmissão de conhecimentos."],
      ["Quem guarda a memória", "Severina Paraíso da Silva, a Mãe Biu; Mãe Maria de Lourdes, a Tia Lourdes; Mãe Rosinha; e Pai Ivo. Em diferentes momentos, essas lideranças mantiveram a casa e ensinaram os mais jovens."],
      ["Reconhecimento", "Certificada pela Fundação Cultural Palmares em 2006. Não consta na lista de títulos do Incra de junho de 2026."]
    ],
    sources: [
      { label: "NAÇÃO Xambá - Pai Ivo de Xambá (Ile Asé Oya Meguê). Canal União de Todas as Nações, YouTube, 17 out. 2017", url: "https://www.youtube.com/watch?v=WphIGZYqQRM" },
      { label: "NAÇÃO XAMBÁ. História. Site da comunidade", url: "https://www.xamba.com.br/his.html" },
      PALMARES_LIST, INCRA_TITLES
    ]
  },
  "2606200": {
    community: "Povoação de São Lourenço",
    theme: "Vida entre a maré e o mangue",
    sections: [
      ["Origem", "A comunidade se reconhece como herdeira do Quilombo do Catucá, que ocupou uma área extensa entre o Recife e Goiana. Em gravação de 2006, um morador conta que o dono de um engenho vizinho fez uma promessa a São Lourenço para que seu gado parasse de morrer. Atendido, teria ofertado ao santo as terras da Povoação."],
      ["Território e trabalho", "A pesca é a principal fonte de renda. As marisqueiras acompanham o horário da maré e buscam o marisco no mangue. Os mais velhos lembram também o trabalho pesado no engenho, carregando cana e bagaço, e os roçados de feijão, milho e batata. Em 2006, já diziam que o espaço era pequeno para tantas famílias."],
      ["Memória e cultura", "A festa de São Lourenço, em 10 de agosto, tem procissão e carreto da lenha. Moradores preparam garrafadas e outros remédios caseiros. A partir de 2003, a professora Gedália Maria da Silva, a Dadá Quilombola, liderou o resgate da história local. Ela criou um grupo de coco de roda com crianças e adolescentes e defende a restauração da Igreja do Rosário dos Homens Pretos, hoje em ruínas."],
      ["Reconhecimento", "Certificada em 2005. Tem processo aberto no Incra desde 2013 e ainda não é titulada."]
    ],
    sources: [
      { label: "COMUNIDADE Quilombola Povoação de São Lourenço, imagens e entrevistas. Crioulas Vídeo, 2006. Canal Tankalé, YouTube, 7 jul. 2023", url: "https://www.youtube.com/watch?v=wS1fitVM0Cg" },
      { label: "ANDRADE, Crislaine Venceslau de. Mulheres quilombolas de Povoação de São Lourenço. Dissertação. UFPE, 2023", url: "https://repositorio.ufpe.br/bitstream/123456789/54082/1/DISSERTA%c3%87%c3%83O%20Crislaine%20Venceslau%20de%20Andrade.pdf" },
      { label: "CARNEIRO, Giovanna. Conheça a história e a luta de Catucá, o maior quilombo de Pernambuco. Marco Zero Conteúdo, 29 mar. 2023", url: "https://marcozero.org/conheca-a-historia-e-a-luta-de-catuca-o-maior-quilombo-de-pernambuco/" },
      { label: "COMISSÃO PRÓ-ÍNDIO DE SÃO PAULO. Terra Quilombola Povoação de São Lourenço, 17 ago. 2021", url: "https://cpisp.org.br/povoacao-de-sao-lourenco/" },
      PALMARES_LIST
    ]
  },
  "2606002": {
    community: "Castainho",
    theme: "Mulheres, terra e ancestralidade",
    sections: [
      ["Origem", "A memória da comunidade conta que os antepassados chegaram há mais de 300 anos, depois da destruição de Palmares. Eles seguiram caminhos próximos ao rio Mundaú e escolheram áreas altas, que lembravam a Serra da Barriga."],
      ["Território e trabalho", "O cultivo da mandioca atravessa gerações. Na casa de farinha, o trabalho das mulheres foi fundamental para alimentar as famílias e garantir renda nas feiras."],
      ["Organização e cultura", "Em 2015 surgiu o grupo Guerreiras Quilombolas do Castainho, que retomou a luta de mulheres como Marinete e Dalta. Elas defendem saúde, educação, infraestrutura e participação nas decisões. O samba e a memória das antigas parteiras também fazem parte dessa história."],
      ["Reconhecimento", "Certificada em 2005 e parcialmente titulada, com títulos do Incra e do governo do estado. O título estadual, entregue em 2020, foi o primeiro concedido por Pernambuco a um quilombo."]
    ],
    sources: [
      { label: "GUERREIRAS Quilombolas do Castainho: nossa ancestralidade nos guia. Direção: Alda Félix, Ângela Pereira e Thaiara Lago, 2022", url: "https://www.youtube.com/watch?v=MbYvdlrYGCc" },
      { label: "COMISSÃO PRÓ-ÍNDIO DE SÃO PAULO. Terra Quilombola Castainho, 12 dez. 2023", url: "https://cpisp.org.br/castainho/" },
      { label: "INCRA. Comunidade quilombola recebe título de regularização de terras em Pernambuco, 27 out. 2020", url: "https://www.gov.br/incra/pt-br/assuntos/noticias/comunidade-quilombola-recebe-titulo-de-regularizacao-de-terras-em-pernambuco" },
      PALMARES_LIST, INCRA_TITLES
    ]
  },
  "2612208": {
    community: "Conceição das Crioulas",
    theme: "Seis mulheres e uma escritura",
    sections: [
      ["Origem", "A memória da comunidade conta que seis mulheres negras livres chegaram à região entre o fim do século XVIII e o início do XIX. Elas arrendaram a terra e pagaram a renda com o trabalho na lavoura e na fiação do algodão, vendido em Flores. Em 1802, conseguiram a escritura. O nome do lugar homenageia Nossa Senhora da Conceição."],
      ["Território e organização", "Com o tempo, fazendeiros tomaram partes das terras, e a comunidade resistiu. A Associação Quilombola de Conceição das Crioulas (AQCC), criada em 2000, reúne as associações dos sítios e cuida de temas como educação, saúde, renda e comunicação."],
      ["Educação e cultura", "Em 1994 foi inaugurada a Escola José Néu de Carvalho. Ter professores da própria comunidade foi uma conquista, e a história do lugar faz parte das aulas. As bonecas de fibra de caroá homenageiam dez mulheres importantes na luta do quilombo. As novenas têm banda de pífano e a dança do trancelim."],
      ["Reconhecimento", "Certificada em 2005 e parcialmente titulada. Entre 2014 e 2015, o Incra emitiu oito títulos, que somam cerca de 2.080 dos 16.865 hectares reconhecidos."]
    ],
    sources: [
      { label: "CARVALHO, Maria Letícia de Alvarenga. Quilombo de Conceição das Crioulas. Livreto, 2016", url: "https://cdn.prod.website-files.com/5f80666abc83ca81a92a2c8e/62e82f0b150a70539f3d5aab_Conceicao%20das%20Crioulas-PE.pdf" },
      { label: "CARNEIRO, Giovanna. Antes da universidade, o quilombo já ensinava. Marco Zero Conteúdo, 10 fev. 2026", url: "https://marcozero.org/antes-da-universidade-o-quilombo-ja-ensinava/" },
      { label: "COMISSÃO PRÓ-ÍNDIO DE SÃO PAULO. Terra Quilombola Conceição das Crioulas, 20 dez. 2023", url: "https://cpisp.org.br/conceicao-das-crioulas/" },
      PALMARES_LIST, INCRA_TITLES
    ]
  },
  "2608750": {
    community: "Lambedor",
    theme: "Uma família que virou comunidade",
    sections: [
      ["Origem", "A comunidade descende de Isaac Pereira Borges, homem negro que fugiu da escravidão e se refugiou em uma ilha do rio São Francisco. Dois anos depois, ele se fixou na Fazenda Belmonte, onde formou família. Em 1911, seu descendente Félix Pereira Borges comprou a primeira propriedade no lugar onde a comunidade vive hoje."],
      ["Território e trabalho", "Cerca de vinte famílias vivem na Caatinga, a sete quilômetros da sede do município. A agricultura familiar depende hoje de poços artesianos. As ruínas da antiga casa de farinha lembram as farinhadas, feitas em grupo e ao som de cantigas."],
      ["Cultura", "O rezado e a dança de São Gonçalo são apresentados também em outras localidades. Os biscoitos de goma seguem uma receita centenária. O Lambedor foi o primeiro Ponto de Cultura reconhecido no município."],
      ["Reconhecimento", "Certificada em 2011. Não consta na lista de títulos do Incra de junho de 2026."]
    ],
    sources: [
      { label: "DOCUMENTÁRIO Comunidade Quilombola de Lambedor: Lagoa Grande/PE. Canal Grupo de Dança Estilizarte, YouTube, 8 ago. 2024", url: "https://www.youtube.com/watch?v=HaxCEBUkSns" },
      { label: "COMISSÃO PRÓ-ÍNDIO DE SÃO PAULO. Terra Quilombola Lambedor, 17 ago. 2021", url: "https://cpisp.org.br/lambedor/" },
      PALMARES_LIST, INCRA_TITLES
    ]
  }
};
