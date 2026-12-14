import { POPULATION_TOTAL_2022, POPULATION_SOURCE_2022 } from '../data/populacao-municipal-censo-2022.js';
import { QUILOMBOLA_2022, QUILOMBOLA_SOURCE_2022 } from '../data/populacao-quilombola-censo-2022.js';
import { QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY, QUILOMBOLA_LOCALITIES_SOURCE } from '../data/localidades-quilombolas-municipais-censo-2022.js';

// Camada de dados municipais. Os atributos da malha são normalizados
// para uma estrutura estável, independentemente do nome original do campo.
const NAME_KEYS = ['NM_MUN','nm_mun','NM_MUNICIP','NM_MUNICIPIO','nome','Nome','municipio','MUNICIPIO','name','NAME'];
const CODE_KEYS = ['codarea','CD_MUN','cd_mun','CD_GEOCMU','CD_GEOCODI','codigo_ibge','cod_ibge','geocodigo','GEOCODIGO','id'];

function firstValue(properties, keys) {
  for (const key of keys) {
    const value = properties?.[key];
    if (value !== undefined && value !== null && String(value).trim() !== '') return value;
  }
  return null;
}

export function normalizeFeature(feature, index) {
  const props = feature.properties || {};
  const name = firstValue(props, NAME_KEYS) || `Município ${index + 1}`;
  const code = firstValue(props, CODE_KEYS);
  return {
    ...feature,
    id: String(code ?? index + 1).padStart(7, '0'),
    properties: {
      ...props,
      _app_id: String(code ?? index + 1).padStart(7, '0'),
      _app_name: String(name),
      _app_code: code ? String(code) : 'Não identificado'
    }
  };
}

export function normalizeCollection(collection) {
  return {
    ...collection,
    features: (collection.features || []).map(normalizeFeature)
  };
}

// Dados editoriais separados da geometria. A estrutura está pronta para
// receber dados validados, sem misturar estatísticas com a malha cartográfica.
export const MUNICIPAL_DATA = Object.fromEntries(
  Object.entries(POPULATION_TOTAL_2022).map(([code, row]) => {
    const [populationQuilombola = 0, populationQuilombolaInside = 0, populationQuilombolaOutside = 0] = QUILOMBOLA_2022[code] || [];
    return [code, {
      populationTotal: row.populationTotal,
      populationTotalSource: POPULATION_SOURCE_2022,
      populationQuilombola,
      populationQuilombolaInside,
      populationQuilombolaOutside,
      populationQuilombolaSource: QUILOMBOLA_SOURCE_2022,
      quilombolaLocalities: QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY[code] || null,
      quilombolaLocalitiesSource: QUILOMBOLA_LOCALITIES_SOURCE
    }];
  })
);

/* Estrutura editorial a complementar por município:
export const MUNICIPAL_EDITORIAL_DATA = {
  // Exemplo de estrutura futura:
  // "2600000": {
  //   populationTotal: 0, populationQuilombola: 0,
  //   communities: [], history: "", photos: [],
  //   sources: [{label:"IBGE Censo 2022", url:"...", year:2022}]
  // }
};
*/

// Acervo documental municipal. Os registros são editoriais e não alteram
// indicadores estatísticos, vínculos comunitários ou geometrias cartográficas.
// Cada item deve informar categoria, título, descrição, autoria, data, fonte,
// licença/autorização e URL do material, conforme aplicável.
export const MUNICIPAL_ARCHIVES = {
  // Olinda — registros vinculados especificamente à comunidade Nação Xambá.
  "2609600": [
    {
      type: "photograph",
      title: "Polo Xambá — manifestação cultural da comunidade Nação Xambá",
      communityGroup: "Nação Xambá",
      description: "Registro de manifestação cultural da Nação Xambá, quilombo urbano localizado em Olinda, Pernambuco. A fotografia documenta a presença e as expressões culturais da comunidade.",
      author: "Sandro Barros / Prefeitura de Olinda (crédito informado na descrição do arquivo)",
      date: "14/02/2018, 15h38",
      source: "Prefeitura de Olinda · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:14.02.18_Polo_Xamb%C3%A1_(38459185470).jpg",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
      libraryUrl: "biblioteca.html#foto-fachada-museu-mae-biu",
      url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/14.02.18_Polo_Xamb%C3%A1_(38459185470).jpg",
      thumbnail: "https://commons.wikimedia.org/wiki/Special:FilePath/14.02.18_Polo_Xamb%C3%A1_(38459185470).jpg?width=1200"
    },
    {
      type: "photograph",
      title: "Polo Xambá — território e identidade da Nação Xambá",
      communityGroup: "Nação Xambá",
      description: "Registro de manifestação pública da Nação Xambá, quilombo urbano localizado em Olinda, Pernambuco. A imagem integra o conjunto de registros fotográficos do Polo Xambá.",
      author: "Sandro Barros / Prefeitura de Olinda (crédito informado na descrição do arquivo)",
      date: "14/02/2018, 15h34",
      source: "Prefeitura de Olinda · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:14.02.18_Polo_Xamb%C3%A1_(39558174174).jpg",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
      libraryUrl: "biblioteca.html#foto-fachada-museu-mae-biu",
      url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/14.02.18_Polo_Xamb%C3%A1_(39558174174).jpg",
      thumbnail: "https://commons.wikimedia.org/wiki/Special:FilePath/14.02.18_Polo_Xamb%C3%A1_(39558174174).jpg?width=1200"
    }
  ],
  // Goiana (código municipal 2606200) — representação cartográfica histórica associada ao Catucá.
  // O registro é específico da memória territorial do Catucá; não deve ser tratado como mapa nacional.
  "2606200": [
    {
      type: "historical-map",
      title: "Mapa histórico do Quilombo do Catucá",
      description: "Representação cartográfica histórica associada à memória territorial do Quilombo do Catucá, em Goiana-PE. O registro tem recorte histórico específico e não corresponde a um mapa administrativo atual nem a uma representação nacional.",
      panelReference: "Referência: Marcus Carvalho, “O Quilombo de Malunguinho: O Rei das Matas de Pernambuco”, em Liberdade por um fio: história dos quilombos no Brasil.",
      author: "Marcus Carvalho (autoria indicada na descrição do arquivo)",
      date: "17/02/2021",
      source: "Marcus Carvalho, O Quilombo de Malunguinho: O Rei das Matas de Pernambuco, em Liberdade por um fio: história dos quilombos no Brasil · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:IMG-20210217-WA0034.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.pt_BR",
      libraryUrl: "biblioteca.html#foto-quilombo-catuca",
      url: "https://upload.wikimedia.org/wikipedia/commons/5/52/IMG-20210217-WA0034.jpg",
      thumbnail: "https://upload.wikimedia.org/wikipedia/commons/5/52/IMG-20210217-WA0034.jpg"
    }
  ],
  // Garanhuns — registro fotográfico da Casa da Farinha do Quilombo Castainho.
  "2606002": [
    {
      type: "photograph",
      title: "Casa da Farinha do Quilombo",
      communityName: "Castainho",
      communityGroup: "Castainho",
      description: "Espaço relacionado à fabricação de produtos derivados da mandioca, situado na comunidade quilombola Castainho, em Garanhuns, Pernambuco.",
      author: "Alex Santos",
      date: "2008",
      source: "Wikimedia Commons (arquivo originalmente indicado no Mapio.net)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Casa_da_Farinha.jpg",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
      url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Casa_da_Farinha.jpg",
      thumbnail: "https://commons.wikimedia.org/wiki/Special:FilePath/Casa_da_Farinha.jpg?width=1200",
      libraryUrl: "biblioteca.html#foto-casa-farinha-castainho"
    },
    {
      type: "photograph",
      title: "Sítio Histórico de Cruz das Almas",
      communityName: "Castainho",
      communityGroup: "Castainho",
      description: "Sítio Histórico de Cruz das Almas, no quilombo Castainho, preserva suas características arquitetônicas e rituais, mesmo diante de transformações externas.",
      author: "Eduardo Cunha",
      date: "Não informada",
      source: "G1 — reportagem sobre o tombamento do Sítio Histórico de Cruz das Almas; crédito fotográfico: Eduardo Cunha/Fundarpe/Secult-PE.",
      sourceUrl: "https://g1.globo.com/pe/caruaru-regiao/noticia/2025/09/18/sitio-historico-de-cruz-das-almas-em-comunidade-quilombola-de-garanhuns-e-tombado-pelo-governo-de-pernambuco.ghtml",
      license: "Condições de uso não informadas; confirmar com a Fundarpe/Secult-PE antes de reutilização externa.",
      licenseUrl: "",
      url: "assets/sitio-historico-cruz-das-almas-castainho.jpg",
      thumbnail: "assets/sitio-historico-cruz-das-almas-castainho.jpg",
      libraryUrl: "biblioteca.html#foto-sitio-cruz-das-almas-castainho"
    },
    {
      type: "photograph",
      title: "Interior do monumento religioso de Cruz das Almas",
      communityName: "Castainho",
      communityGroup: "Castainho",
      description: "O monumento religioso é uma construção do século XVIII.",
      author: "Eduardo Cunha",
      date: "Não informada",
      source: "G1 — reportagem sobre o tombamento do Sítio Histórico de Cruz das Almas; crédito fotográfico: Eduardo Cunha/Fundarpe/Secult-PE.",
      sourceUrl: "https://g1.globo.com/pe/caruaru-regiao/noticia/2025/09/18/sitio-historico-de-cruz-das-almas-em-comunidade-quilombola-de-garanhuns-e-tombado-pelo-governo-de-pernambuco.ghtml",
      license: "Condições de uso não informadas; confirmar com a Fundarpe/Secult-PE antes de reutilização externa.",
      licenseUrl: "",
      url: "assets/interior-monumento-religioso-cruz-das-almas-castainho.jpg",
      thumbnail: "assets/interior-monumento-religioso-cruz-das-almas-castainho.jpg",
      libraryUrl: "biblioteca.html#foto-interior-monumento-religioso-cruz-das-almas-castainho"
    }
  ],
  // Sertânia — fotografia documental do Quilombo Riacho dos Porcos.
  "2614105": [
    {
      type: "photograph",
      title: "Patrimônio Natural e Histórico de Pernambuco",
      communityName: "Quilombo Riacho dos Porcos",
      communityGroup: "Riacho dos Porcos",
      description: "Paisagem do Quilombo Riacho dos Porcos, Sertânia (PE). Fotografia de Karine Coimbra, 26 maio 2011. Identificação patrimonial: Q112532298. Imagem original, sem filtros, recortes ou alterações.",
      author: "Karine Coimbra",
      date: "26/05/2011",
      source: "Wikimedia Commons · 897 × 656 pixels · identificação patrimonial Q112532298",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Patrim%C3%B4nio_Natural_e_Hist%C3%B3rico_de_Pernambuco.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.pt_BR",
      libraryUrl: "biblioteca.html#foto-riacho-dos-porcos",
      url: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Patrim%C3%B4nio_Natural_e_Hist%C3%B3rico_de_Pernambuco.jpg",
      thumbnail: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Patrim%C3%B4nio_Natural_e_Hist%C3%B3rico_de_Pernambuco.jpg"
    }
  ],
};
