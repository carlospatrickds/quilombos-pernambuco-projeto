// Jogos de palavras do Atlas, por região. As grades são as mesmas das fichas em PDF.
// Nomes e municípios: lista de localidades quilombolas do Censo 2022 (IBGE) usada no Atlas.
// Leitão da Carapuça, em Afogados da Ingazeira, vem do acervo audiovisual.
// caca: a primeira grade é a da ficha; as outras aparecem em "Outro tabuleiro". cruz: d = 0 horizontal, 1 vertical.
export const JOGOS = [
 {
  "id": "agreste",
  "nome": "Agreste",
  "caca": {
   "n": 12,
   "grades": [
    [
     "HGUARACIABAI",
     "MACAMBIRAECD",
     "NEGROSDOOSSO",
     "SNNAIHJMCPAH",
     "EVZOMQAOAJMH",
     "ANOABFPCSCBB",
     "IHCPEIEATTAT",
     "HAAAUDCMAEQC",
     "GAVOSEABIXUC",
     "LEUOALNONEII",
     "HUCSOAGIHFME",
     "PZOIEOAAOCPA"
    ],
    [
     "APMIMBEEROIG",
     "SUIOXHNCISEU",
     "AAJEIZUTIGOA",
     "MVEIACAVUCOR",
     "BMEVPHXJEABA",
     "ACASTAINHOUC",
     "QMACAMBIRAEI",
     "UMMOCAMBOUFA",
     "IOJAPECANGAB",
     "MFAAHOSEUTIA",
     "NEGROSDOOSSO",
     "XTEEIFIDELAO"
    ],
    [
     "SNMFIDELAOAA",
     "IEAIONCAVUCO",
     "NGCHOBUISVDN",
     "CRAJAPECANGA",
     "AOMGGAIEMOLE",
     "SSBAAQMOBVET",
     "TDIEEIBCAUUL",
     "AOREPHELQAPA",
     "IOAEGBOEUMEA",
     "NSGUARACIABA",
     "HSOAMOCAMBOI",
     "OOOJAIEJIALE"
    ],
    [
     "JAPECANGAOUE",
     "IMBELQABAOSX",
     "EHPMACAMBIRA",
     "EAEAEHDBFMEL",
     "EJVJMOCAMBOU",
     "IEAICAVUCOJD",
     "AIGUARACIABA",
     "SAMBAQUIMEXA",
     "NEGROSDOOSSO",
     "CASTAINHODHU",
     "EFOUVUOMRGEP",
     "ZGFIDELAODIC"
    ],
    [
     "EOTNEIHUNOHC",
     "TGUSACTMEMOA",
     "ASXEGAJOGAAS",
     "AABFUVACRCMT",
     "IMRIAUPAOASA",
     "IBUDRCEMSMII",
     "PACEAOCBDBCN",
     "GQILCVAOOIDH",
     "UUPAIANCOROO",
     "EIAOADGESAVI",
     "NMECBIAISHEG",
     "IENHATNROJIP"
    ],
    [
     "EBPNGLRPEMII",
     "QJIEUCBEMAOM",
     "EEJGAAFCOCSB",
     "MOARRSIACAAE",
     "OIPOATDHAMMX",
     "UIESCAECMBBT",
     "EMCDIILABIAO",
     "OIAOANAVORQH",
     "EANOBHOUAAUI",
     "DOGSAODCFIIE",
     "CUASEUGOTTMI",
     "EAUOHRNEGOAH"
    ]
   ],
   "palavras": [
    {
     "w": "CASTAINHO",
     "nome": "Castainho",
     "lugar": "Garanhuns"
    },
    {
     "w": "NEGROSDOOSSO",
     "nome": "Negros do Osso",
     "lugar": "Pesqueira"
    },
    {
     "w": "MACAMBIRA",
     "nome": "Macambira",
     "lugar": "Águas Belas"
    },
    {
     "w": "SAMBAQUIM",
     "nome": "Sambaquim",
     "lugar": "Cupira e Panelas"
    },
    {
     "w": "MOCAMBO",
     "nome": "Mocambo",
     "lugar": "Itaíba"
    },
    {
     "w": "JAPECANGA",
     "nome": "Japecanga",
     "lugar": "São Caitano"
    },
    {
     "w": "FIDELAO",
     "nome": "Fidelão",
     "lugar": "Capoeiras"
    },
    {
     "w": "CAVUCO",
     "nome": "Cavuco",
     "lugar": "Lagoa dos Gatos"
    },
    {
     "w": "GUARACIABA",
     "nome": "Guaraciaba",
     "lugar": "Altinho"
    },
    {
     "w": "IMBE",
     "nome": "Imbé",
     "lugar": "Capoeiras"
    }
   ]
  },
  "cruz": {
   "colunas": 9,
   "linhas": 14,
   "palavras": [
    {
     "w": "ANGICO",
     "n": 1,
     "x": 1,
     "y": 0,
     "d": 0,
     "nome": "Angico",
     "lugar": "Bom Conselho",
     "dica": "Comunidade de Bom Conselho com nome de árvore de casca usada para curtir couro."
    },
    {
     "w": "CASCAVEL",
     "n": 2,
     "x": 5,
     "y": 0,
     "d": 1,
     "nome": "Cascavel",
     "lugar": "Capoeiras",
     "dica": "Comunidade de Capoeiras com nome de cobra que tem chocalho na cauda."
    },
    {
     "w": "NEGROSDOOSSO",
     "n": 3,
     "x": 1,
     "y": 2,
     "d": 1,
     "nome": "Negros do Osso",
     "lugar": "Pesqueira",
     "dica": "Três palavras, sem espaço. Comunidade de Pesqueira, tema de um documentário de 2026 que está no Atlas."
    },
    {
     "w": "TIMBO",
     "n": 4,
     "x": 3,
     "y": 3,
     "d": 1,
     "nome": "Timbó",
     "lugar": "Garanhuns",
     "dica": "Comunidade de Garanhuns com nome de cipó usado em um tipo antigo de pescaria."
    },
    {
     "w": "CASTAINHO",
     "n": 5,
     "x": 8,
     "y": 4,
     "d": 1,
     "nome": "Castainho",
     "lugar": "Garanhuns",
     "dica": "Comunidade de Garanhuns. A memória local conta que os antepassados chegaram depois da destruição de Palmares."
    },
    {
     "w": "PRIMAVERA",
     "n": 6,
     "x": 0,
     "y": 5,
     "d": 0,
     "nome": "Primavera",
     "lugar": "São Bento do Una",
     "dica": "Comunidade de São Bento do Una com nome de estação do ano."
    },
    {
     "w": "IMBE",
     "n": 7,
     "x": 4,
     "y": 8,
     "d": 1,
     "nome": "Imbé",
     "lugar": "Capoeiras",
     "dica": "Comunidade de Capoeiras com nome de planta trepadeira. Tem quatro letras."
    },
    {
     "w": "MOCAMBO",
     "n": 8,
     "x": 0,
     "y": 9,
     "d": 0,
     "nome": "Mocambo",
     "lugar": "Itaíba",
     "dica": "Comunidade de Itaíba. O nome é outra palavra para quilombo."
    },
    {
     "w": "ESTRELA",
     "n": 9,
     "x": 0,
     "y": 11,
     "d": 0,
     "nome": "Estrela",
     "lugar": "Garanhuns",
     "dica": "Comunidade de Garanhuns com nome de astro que brilha no céu."
    },
    {
     "w": "PORTEIRA",
     "n": 10,
     "x": 0,
     "y": 13,
     "d": 0,
     "nome": "Porteira",
     "lugar": "Tupanatinga",
     "dica": "Comunidade de Tupanatinga. No sítio, é o portão largo da cerca."
    }
   ]
  }
 },
 {
  "id": "sertao",
  "nome": "Sertão",
  "caca": {
   "n": 12,
   "grades": [
    [
     "FSEGREDOOXEH",
     "CCSNCCARURUE",
     "OAAETAMBORIL",
     "NROCRATHEIIA",
     "TVTVARZINHAZ",
     "EAUHQAOUMUDF",
     "NLNLDQITPXHE",
     "DHISIEOAILEI",
     "AACQEPSMHNAJ",
     "SDOHCATOLEHA",
     "IASPHERAUUQO",
     "NJOZNFIOTQZH"
    ],
    [
     "FEIJAOAODEAA",
     "FAGVCDDDZMAV",
     "SETMACNCSXUC",
     "EEAZTCLAUCEO",
     "RVMCOGSRUAAN",
     "RABILHEVFRTT",
     "OROFEEGAOUUE",
     "TZREETRLDRNN",
     "IIIALGEHCUID",
     "NNLHIADADICA",
     "HHACPVODAEOS",
     "OAEIGEHATSSB"
    ],
    [
     "CONTENDASVAZ",
     "ESFEIJAOUMOE",
     "XBEVARZINHAH",
     "SEGREDOGBXQA",
     "AIOIOOCGPGAG",
     "BUCARURUBFIG",
     "UESERROTINHO",
     "OAEFETUNICOS",
     "ICOIEDCGNHOO",
     "ZCARVALHADAI",
     "OIXUTAMBORIL",
     "CATOLEVTFXLA"
    ],
    [
     "FMEZQPFEGJOP",
     "TCONTENDASOH",
     "UFSERROTINHO",
     "NOQTAMBORILF",
     "IAZCARURUNIE",
     "CGFTVARZINHA",
     "OSEGREDOTEIF",
     "SVFNIIEAIIXE",
     "HZJEAZIUIGBI",
     "UGDEFPLIHXOJ",
     "OBUCATOLEQUA",
     "ECARVALHADAO"
    ],
    [
     "SEGREDOOSAUQ",
     "FIGCATOLEROJ",
     "ZDCARVALHADA",
     "VARZINHAVAIQ",
     "HFUCARURUIBH",
     "ELLVTUNICOSF",
     "MACMBOVRJEJE",
     "ETCTOTSZJUII",
     "IPJEUJAZFTIJ",
     "USERROTINHOA",
     "TAMBORILXSUO",
     "OLCONTENDASJ"
    ],
    [
     "GRIFEIJAOOVO",
     "VARZINHAUEIE",
     "CARVALHADANA",
     "EOCADSEGREDO",
     "JVNLQZXLCVAM",
     "TTCONTENDASR",
     "UXAJSNCATOLE",
     "NBEAAOFSQILP",
     "IECARURUJETG",
     "CATAMBORILSG",
     "OROEMIDOPNSB",
     "SHSERROTINHO"
    ]
   ],
   "palavras": [
    {
     "w": "CATOLE",
     "nome": "Catolé",
     "lugar": "Serra Talhada"
    },
    {
     "w": "FEIJAO",
     "nome": "Feijão",
     "lugar": "Mirandiba"
    },
    {
     "w": "CARURU",
     "nome": "Caruru",
     "lugar": "Mirandiba"
    },
    {
     "w": "SERROTINHO",
     "nome": "Serrotinho",
     "lugar": "Mirandiba"
    },
    {
     "w": "CONTENDAS",
     "nome": "Contendas",
     "lugar": "Salgueiro"
    },
    {
     "w": "SEGREDO",
     "nome": "Segredo",
     "lugar": "Triunfo"
    },
    {
     "w": "CARVALHADA",
     "nome": "Carvalhada",
     "lugar": "Flores"
    },
    {
     "w": "TUNICOS",
     "nome": "Tunicos",
     "lugar": "Araripina"
    },
    {
     "w": "TAMBORIL",
     "nome": "Tamboril",
     "lugar": "Custódia e Salgueiro"
    },
    {
     "w": "VARZINHA",
     "nome": "Varzinha",
     "lugar": "Iguaracy"
    }
   ]
  },
  "cruz": {
   "colunas": 12,
   "linhas": 10,
   "palavras": [
    {
     "w": "CRIOULAS",
     "n": 1,
     "x": 0,
     "y": 0,
     "d": 1,
     "nome": "Conceição das Crioulas",
     "lugar": "Salgueiro",
     "dica": "Conceição das ____, em Salgueiro. A memória da comunidade fala de seis mulheres negras livres."
    },
    {
     "w": "FEIJAO",
     "n": 2,
     "x": 3,
     "y": 0,
     "d": 0,
     "nome": "Feijão",
     "lugar": "Mirandiba",
     "dica": "Comunidade de Mirandiba com nome do grão que acompanha o arroz."
    },
    {
     "w": "ABELHAS",
     "n": 3,
     "x": 7,
     "y": 0,
     "d": 1,
     "nome": "Abelhas",
     "lugar": "Carnaíba",
     "dica": "Comunidade de Carnaíba com nome dos insetos que fazem mel."
    },
    {
     "w": "MANDACARU",
     "n": 4,
     "x": 11,
     "y": 1,
     "d": 1,
     "nome": "Mandacaru",
     "lugar": "Mirandiba",
     "dica": "Comunidade de Mirandiba com nome de cacto alto da Caatinga."
    },
    {
     "w": "CATOLE",
     "n": 5,
     "x": 2,
     "y": 2,
     "d": 0,
     "nome": "Catolé",
     "lugar": "Serra Talhada",
     "dica": "Comunidade de Serra Talhada com nome de palmeira que dá um coco pequeno."
    },
    {
     "w": "CAJUEIRO",
     "n": 6,
     "x": 9,
     "y": 2,
     "d": 1,
     "nome": "Cajueiro",
     "lugar": "Mirandiba",
     "dica": "Comunidade de Mirandiba com nome da árvore que dá caju."
    },
    {
     "w": "JARDIM",
     "n": 7,
     "x": 5,
     "y": 4,
     "d": 1,
     "nome": "Jardim",
     "lugar": "Mirandiba",
     "dica": "Comunidade de Mirandiba. Também é um lugar onde se cultivam flores."
    },
    {
     "w": "CARAPUCA",
     "n": 8,
     "x": 4,
     "y": 5,
     "d": 0,
     "nome": "Leitão da Carapuça",
     "lugar": "Afogados da Ingazeira",
     "dica": "Leitão da ____, em Afogados da Ingazeira. O vídeo de 2007 no Atlas fala da banda de pífanos."
    },
    {
     "w": "SEGREDO",
     "n": 9,
     "x": 0,
     "y": 7,
     "d": 0,
     "nome": "Segredo",
     "lugar": "Triunfo",
     "dica": "Comunidade de Triunfo. Também é aquilo que não se conta a ninguém."
    },
    {
     "w": "LIVRAMENTO",
     "n": 10,
     "x": 0,
     "y": 9,
     "d": 0,
     "nome": "Livramento",
     "lugar": "Triunfo",
     "dica": "Comunidade de Triunfo. A palavra significa libertação."
    }
   ]
  }
 },
 {
  "id": "sao-francisco",
  "nome": "São Francisco",
  "caca": {
   "n": 12,
   "grades": [
    [
     "AOJENEAIXGOX",
     "VTZEEHZNLGPA",
     "JIOILISGNABA",
     "IRPBINHANHUM",
     "LIBHFEDZFVJA",
     "ARAHBNOEAISS",
     "MIUOAAOIITAS",
     "BCXFOOQRNORA",
     "EARLSVUASRUP",
     "DEEIOJIEVIEE",
     "OUMBURANANAQ",
     "RJREMANSOOMB"
    ],
    [
     "AJOMASSAPEUV",
     "ESBOZBZRECMJ",
     "TLAMBEDORTBI",
     "MSARUEATUAUN",
     "IINHANHUMTRG",
     "EQREMANSOIAA",
     "JIPZMAJIARNZ",
     "AIDOTEFDEIAE",
     "OBHCASBOIROI",
     "CVITORINOIXR",
     "IFANDANGOCVA",
     "GEIIIEABRAZA"
    ],
    [
     "REMANSOAZUVI",
     "DHRGLMQLXRIS",
     "CAVNAFAAZTTA",
     "INGAZEIRAUOR",
     "UNRUEANCSLRU",
     "BAIAZFUZJAIE",
     "IIMASSAPEMNG",
     "ETIRIRICABOO",
     "ZINHANHUMEIQ",
     "FANDANGOEDAO",
     "DTEIIASAROCM",
     "UMBURANAIRAP"
    ],
    [
     "OIUMBURANALV",
     "INADJONIAOAI",
     "RHADESIVRUMT",
     "EAAROGARTEBO",
     "MNHMNIBRZMER",
     "AHOUAIIAUXDI",
     "NUVBSAESOEON",
     "SMTIRIRICARO",
     "OEMINGAZEIRA",
     "AVFANDANGOBE",
     "RGPIHANJEEOJ",
     "IZOMEMASSAPE"
    ],
    [
     "AIBJMASSAPEE",
     "BNBOOQSARUEL",
     "LHGUMBURANAZ",
     "XADVITORINOJ",
     "FNGTISUGROFI",
     "THFINGAZEIRA",
     "GUEEXVMEDIAB",
     "PMFANDANGOIS",
     "EOBLAMBEDORD",
     "UJIETIRIRICA",
     "IREMANSOSJEO",
     "NLAOMCEHIAHB"
    ],
    [
     "LVITORINOAER",
     "AINHANHUMLSO",
     "AFIOIASETBAA",
     "IAILAMBEDORA",
     "ANRUMBURANAT",
     "QDGEAINGIIUI",
     "EAPAMASSAPER",
     "NNZDZAZUEOOI",
     "IGDQXENHATLR",
     "MOFIIJISQZII",
     "ESARUEAROROC",
     "ABGEHJUIANEA"
    ]
   ],
   "palavras": [
    {
     "w": "LAMBEDOR",
     "nome": "Lambedor",
     "lugar": "Lagoa Grande"
    },
    {
     "w": "INHANHUM",
     "nome": "Inhanhum",
     "lugar": "Santa Maria da Boa Vista"
    },
    {
     "w": "UMBURANA",
     "nome": "Umburana",
     "lugar": "Orocó"
    },
    {
     "w": "TIRIRICA",
     "nome": "Tiririca",
     "lugar": "Carnaubeira da Penha"
    },
    {
     "w": "INGAZEIRA",
     "nome": "Ingazeira",
     "lugar": "Floresta"
    },
    {
     "w": "REMANSO",
     "nome": "Remanso",
     "lugar": "Orocó"
    },
    {
     "w": "FANDANGO",
     "nome": "Fandango",
     "lugar": "Petrolina"
    },
    {
     "w": "SARUE",
     "nome": "Saruê",
     "lugar": "Santa Maria da Boa Vista"
    },
    {
     "w": "VITORINO",
     "nome": "Vitorino",
     "lugar": "Orocó"
    },
    {
     "w": "MASSAPE",
     "nome": "Massapé",
     "lugar": "Floresta"
    }
   ]
  },
  "cruz": {
   "colunas": 11,
   "linhas": 10,
   "palavras": [
    {
     "w": "FANDANGO",
     "n": 1,
     "x": 0,
     "y": 0,
     "d": 1,
     "nome": "Fandango",
     "lugar": "Petrolina",
     "dica": "Comunidade de Petrolina com nome de dança e festa."
    },
    {
     "w": "GILU",
     "n": 2,
     "x": 6,
     "y": 0,
     "d": 0,
     "nome": "Negros de Gilu",
     "lugar": "Itacuruba",
     "dica": "Negros de ____, em Itacuruba. Tem quatro letras."
    },
    {
     "w": "LAMBEDOR",
     "n": 3,
     "x": 8,
     "y": 0,
     "d": 1,
     "nome": "Lambedor",
     "lugar": "Lagoa Grande",
     "dica": "Comunidade de Lagoa Grande que descende de Isaac Pereira Borges."
    },
    {
     "w": "CAVALOS",
     "n": 4,
     "x": 2,
     "y": 1,
     "d": 1,
     "nome": "Poço dos Cavalos",
     "lugar": "Itacuruba",
     "dica": "Poço dos ____, em Itacuruba. O vídeo de 2007 no Atlas lembra a época antes da barragem de Itaparica."
    },
    {
     "w": "REMANSO",
     "n": 5,
     "x": 4,
     "y": 1,
     "d": 1,
     "nome": "Remanso",
     "lugar": "Orocó",
     "dica": "Comunidade de Orocó. É o trecho do rio em que a água fica quase parada."
    },
    {
     "w": "INGAZEIRA",
     "n": 6,
     "x": 10,
     "y": 1,
     "d": 1,
     "nome": "Ingazeira",
     "lugar": "Floresta",
     "dica": "Comunidade de Floresta com nome da árvore que dá ingá."
    },
    {
     "w": "UMBURANA",
     "n": 7,
     "x": 6,
     "y": 2,
     "d": 1,
     "nome": "Umburana",
     "lugar": "Orocó",
     "dica": "Comunidade de Orocó com nome de árvore da Caatinga."
    },
    {
     "w": "ARACA",
     "n": 8,
     "x": 0,
     "y": 4,
     "d": 0,
     "nome": "Araçá",
     "lugar": "Afrânio",
     "dica": "Comunidade de Afrânio com nome de fruta parecida com a goiaba."
    },
    {
     "w": "SERROTE",
     "n": 9,
     "x": 4,
     "y": 6,
     "d": 0,
     "nome": "Serrote",
     "lugar": "Santa Maria da Boa Vista",
     "dica": "Comunidade de Santa Maria da Boa Vista. É uma ferramenta e também um morro pequeno."
    },
    {
     "w": "CUPIRA",
     "n": 10,
     "x": 1,
     "y": 9,
     "d": 0,
     "nome": "Cupira",
     "lugar": "Santa Maria da Boa Vista",
     "dica": "Comunidade de Santa Maria da Boa Vista com nome de abelha sem ferrão."
    }
   ]
  }
 },
 {
  "id": "mata-metropolitana",
  "nome": "Mata e Região Metropolitana",
  "caca": {
   "n": 12,
   "grades": [
    [
     "OQARPUOGFOSC",
     "PAEIOCOSZNAA",
     "RNGTRLJCSZXN",
     "ADURTVDADECA",
     "TJEIASITTNIB",
     "ADRGOIJUIEPR",
     "NRRUDQECMGOA",
     "XAAEOUOAORAV",
     "HXDIGEMITALA",
     "ANCREITIESUB",
     "XEEOLRMEOODF",
     "PEESOAZOIIRQ"
    ],
    [
     "MSONZENEGRAS",
     "BVJDSIQUEIRA",
     "PIROZLIRHEMU",
     "RCTIMOTEOGME",
     "PORTAODOGELO",
     "CEEAGUERRAIF",
     "AOCIQICMQUOI",
     "TCANABRAVAAT",
     "UTTRIGUEIROS",
     "COLBAHCIPOAL",
     "AEZPPRATAAIX",
     "ELENAHAGIDOF"
    ],
    [
     "OCCANABRAVAG",
     "PORTAODOGELO",
     "VOTUNADCTHUO",
     "BNIVGRCURERE",
     "PZMCIEAXIVUA",
     "EEOIGZTLGORI",
     "PNTPETUFUIUG",
     "REEOLOCRECLU",
     "AGOAEHAUIHEE",
     "TRALIIQNREHR",
     "AAAQJIGAOIER",
     "SSAOSECCSIUA"
    ],
    [
     "TAEPVCOCOVQT",
     "IHCOAAAASTSR",
     "POERETENIZLI",
     "ROUTGUGAQDOG",
     "AEUAUCSBUZCU",
     "TOHOEACRECDE",
     "AGIDRRSAIASI",
     "ABAORXOVROER",
     "SUHGAUBAAAHO",
     "ONZENEGRASLS",
     "EIILBUCIPOAL",
     "XCGOTIMOTEOV"
    ],
    [
     "CXSAAPFAXSCM",
     "ICAIAORSHIAT",
     "CANABRAVAQTI",
     "IPEHETFAUUUM",
     "PRUUOALLRECO",
     "OAGUNOTXXIAT",
     "ATEJODEOHRDE",
     "LAZTUOZXRARO",
     "LITRIGUEIROS",
     "ONZENEGRASMP",
     "GIMQPLUEIZAO",
     "IAZAIONJCZRE"
    ],
    [
     "QXPGOCBNTOOA",
     "AJOUCIPOINES",
     "TOREAVOIMZET",
     "RNTRTLRQOEPQ",
     "IEARUODETNFU",
     "GGOACCIOEEPE",
     "UNDOAERAOGRA",
     "ESOSIQUEIRAA",
     "IPGOPMTJAATU",
     "RZECIPOALSAS",
     "OPLOAFAEVAOE",
     "SOOCANABRAVA"
    ]
   ],
   "palavras": [
    {
     "w": "ONZENEGRAS",
     "nome": "Onze Negras",
     "lugar": "Cabo de Santo Agostinho"
    },
    {
     "w": "TRIGUEIROS",
     "nome": "Trigueiros",
     "lugar": "Vicência"
    },
    {
     "w": "PORTAODOGELO",
     "nome": "Portão do Gelo",
     "lugar": "Olinda"
    },
    {
     "w": "TIMOTEO",
     "nome": "Timóteo",
     "lugar": "São Benedito do Sul"
    },
    {
     "w": "GUERRA",
     "nome": "Guerra",
     "lugar": "Ipojuca"
    },
    {
     "w": "SIQUEIRA",
     "nome": "Siqueira",
     "lugar": "Rio Formoso e Tamandaré"
    },
    {
     "w": "CIPOAL",
     "nome": "Cipoal",
     "lugar": "Vitória de Santo Antão"
    },
    {
     "w": "CANABRAVA",
     "nome": "Cana Brava",
     "lugar": "Goiana"
    },
    {
     "w": "CATUCA",
     "nome": "Catucá",
     "lugar": "Goiana"
    },
    {
     "w": "PRATA",
     "nome": "Prata",
     "lugar": "Goiana"
    }
   ]
  },
  "cruz": {
   "colunas": 11,
   "linhas": 11,
   "palavras": [
    {
     "w": "TIMOTEO",
     "n": 1,
     "x": 2,
     "y": 0,
     "d": 0,
     "nome": "Timóteo",
     "lugar": "São Benedito do Sul",
     "dica": "Comunidade de São Benedito do Sul com nome de homem, também de um personagem da Bíblia."
    },
    {
     "w": "ONZENEGRAS",
     "n": 2,
     "x": 5,
     "y": 0,
     "d": 1,
     "nome": "Onze Negras",
     "lugar": "Cabo de Santo Agostinho",
     "dica": "Duas palavras, sem espaço. Comunidade do Cabo de Santo Agostinho com um número no nome."
    },
    {
     "w": "CIPOAL",
     "n": 3,
     "x": 2,
     "y": 2,
     "d": 1,
     "nome": "Cipoal",
     "lugar": "Vitória de Santo Antão",
     "dica": "Comunidade de Vitória de Santo Antão. É um mato cheio de cipós."
    },
    {
     "w": "TRIGUEIROS",
     "n": 4,
     "x": 0,
     "y": 3,
     "d": 0,
     "nome": "Trigueiros",
     "lugar": "Vicência",
     "dica": "Comunidade de Vicência. O vídeo de 2007 no Atlas fala de artesanato e do trabalho na cana-de-açúcar."
    },
    {
     "w": "LOURENCO",
     "n": 5,
     "x": 1,
     "y": 5,
     "d": 0,
     "nome": "Povoação de São Lourenço",
     "lugar": "Goiana",
     "dica": "Povoação de São ____, em Goiana. A pesca é a principal fonte de renda."
    },
    {
     "w": "CATUCA",
     "n": 6,
     "x": 7,
     "y": 5,
     "d": 1,
     "nome": "Catucá",
     "lugar": "Goiana",
     "dica": "Comunidade de Goiana com o nome do quilombo que ocupou uma área extensa entre o Recife e Goiana."
    },
    {
     "w": "GUERRA",
     "n": 7,
     "x": 10,
     "y": 5,
     "d": 1,
     "nome": "Guerra",
     "lugar": "Ipojuca",
     "dica": "Comunidade de Ipojuca. A palavra é o contrário de paz."
    },
    {
     "w": "PRATA",
     "n": 8,
     "x": 4,
     "y": 7,
     "d": 0,
     "nome": "Prata",
     "lugar": "Goiana",
     "dica": "Comunidade de Goiana com nome de metal."
    },
    {
     "w": "MERCES",
     "n": 9,
     "x": 0,
     "y": 9,
     "d": 0,
     "nome": "Ilha de Mercês",
     "lugar": "Ipojuca",
     "dica": "Ilha de ____, em Ipojuca."
    },
    {
     "w": "XAMBA",
     "n": 10,
     "x": 6,
     "y": 10,
     "d": 0,
     "nome": "Portão do Gelo, Nação Xambá",
     "lugar": "Olinda",
     "dica": "Nação ____: povo do Portão do Gelo, em Olinda."
    }
   ]
  }
 }
];
