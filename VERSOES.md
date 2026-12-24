## v256 — Roteiro da Zundara (24/12/2026)
- Roteiro de quatro paradas: o mapa, uma comunidade, um registro e um direito, com uma pergunta em cada parada.
- O estudante escolhe entre todas as comunidades da lista do Censo 2022 usada pelo Atlas e as que têm vídeo no acervo, ou sorteia uma.
- As cinco comunidades do e-book têm falas próprias; as demais têm falas montadas com os dados do Atlas, sem histórias inventadas.
- Arquivo novo: `js/roteiro-zundara.js`.
- Arquivos alterados: todas as páginas `.html`, `css/mascote-atlas.css`, `js/mascote-atlas.js`, `js/mapa.js`, `js/app.js`.
- Base: v255.

## v255 — Zundara mais discreta e com dados (24/12/2026)
- O balão se fecha sozinho depois do tempo de leitura e só se apresenta na primeira página da visita. Nas outras, a explicação aparece no primeiro clique.
- Os botões ×, M e E deram lugar a um botão de opções, com "Dormir" e "Esconder".
- No mapa, a Zundara informa a população quilombola e o número de comunidades do lugar escolhido, com a fonte.
- Página "Como ler o Atlas" atualizada com os novos botões.
- Arquivos alterados: todas as páginas `.html`, `css/mascote-atlas.css`, `js/mascote-atlas.js`, `js/mapa.js`, `js/app.js`.
- Base: v254.

## v254 — Zundara e seus botões juntos (24/12/2026)
- Ao arrastar a mascote para a metade esquerda, os botões ×, M e E ficam embaixo dela.
- A mascote permanece onde é solta; antes, saltava para o lado ao soltar.
- Arquivos alterados: `index.html`, `css/mascote-atlas.css`, `js/mascote-atlas.js`, `js/zundara-drag.js`.
- Base: v253.

## v253 — Nomes de estados e regiões sem repetição (23/12/2026)
- Cada município, estado e região recebe um único nome no mapa (antes o nome se repetia em pedaços do território).
- Pernambuco, Paraíba, Sergipe e os demais estados estreitos do litoral têm o nome ao lado da costa.
- Com o Brasil inteiro na tela, os estados aparecem pela sigla; ao aproximar, pelo nome.
- Arquivos alterados: `index.html`, `js/app.js`, `js/mapa.js`.
- Base: v252.

## v252 — Escala e enquadramento do mapa (23/12/2026)
- Barra de escala: o comprimento volta a corresponder à distância indicada.
- Enquadramento inicial de Pernambuco calculado sem Fernando de Noronha, para o mapa abrir maior e centralizado.
- Arquivos alterados: `index.html`, `css/style.css`, `js/app.js`, `js/mapa.js`.
- Base: v251.

## v251 — Autoria, histórias das comunidades e nomes no mapa (23/12/2026)
- Autoria de Joana D’Arc Alves Cardoso, orientação e programa visíveis na página inicial, também no celular, e autoria no rodapé de todas as páginas.
- Fichas históricas do e-book, com fontes, nos painéis de Olinda, Goiana, Garanhuns, Salgueiro e Lagoa Grande (`data/historias-comunidades.js`). Nos demais municípios, aviso público no lugar do texto provisório.
- Documentário “Conceição das Crioulas - Vestígios de Quilombo - 1996” vinculado a Salgueiro. Corrigida uma vírgula duplicada na lista de vídeos.
- Nomes dos municípios, estados e regiões no mapa: fonte Open Sans incluída em `assets/fontes/`.
- Retiradas duas fotografias de Cruz das Almas (Castainho), de Eduardo Cunha/Fundarpe/Secult-PE, por falta de licença confirmada. Fonte: reportagem do G1 de 18/09/2025.
- Relatórios: comunidades de mesmo nome em municípios diferentes passam a ser tratadas separadamente.
- Biblioteca visual: autoria, data, crédito e contador do carrossel do Lambedor acompanham a foto exibida.
- Base: v250. Situação: candidata para teste; não publicada no GitHub.

## v232 — Refinamento dos filtros e cartografia específica do Catucá
- Filtro renomeado para “Comunidade quilombola”, contendo apenas comunidades efetivas.
- Criado filtro separado “Coleção / referência cultural” para Adinkra e referências institucionais.
- Mapa histórico do Quilombo do Catucá retirado da seção genérica de outros registros e apresentado em seção cartográfica própria.
- Registro associado ao município de Goiana e à comunidade Catucá; preservados autoria, fonte, licença e metadados documentais.
- Texto explicita que se trata de representação histórica específica, não de mapa nacional, mapa administrativo atual ou fotografia contemporânea.
- Alteração restrita à Biblioteca Visual e à descrição do registro cartográfico.


## v231 — Filtros da Biblioteca Visual
- Mantidos os filtros de município/abrangência, comunidade/referência, tipo de registro, ano/período e temática.
- Incluída busca textual por município, comunidade e conteúdo do registro.
- Os filtros atuam sobre os álbuns comunitários, símbolos Adinkra e registros institucionais sem desmontar carrosséis nem alterar créditos.
- Contador atualizado conforme a quantidade de fotografias e referências visíveis.
- Limpar filtros restaura todo o acervo.
- Alteração exclusiva da Biblioteca Visual.
## v193 — candidata para teste local
- Data: 08/12/2026.
- Torna recolhível, fechado por padrão, o catálogo de disponibilidade das comunidades; o campo de busca permanece visível.
- Acrescenta geração de PDF do Guia de Reconhecimentos, reutilizando o conteúdo integral de `reconhecimentos.html`, inclusive fontes e links institucionais.
- Oculta a Zundara, seus balões e controles na impressão dos relatórios e no PDF do guia.
- Mantém os relatórios por município e por comunidade e preserva a seleção de comunidades.
- Situação: candidata para teste local; não publicada no GitHub.

# Versionamento — Atlas Territorial Quilombolas em Pernambuco

## Política
- MAJOR: mudanças estruturais incompatíveis ou reformulação ampla.
- MINOR: novas funcionalidades compatíveis.
- PATCH: correções e refinamentos sem mudança de escopo funcional.
- Versões candidatas usam sufixos `-rc.N` e só viram estáveis após teste e aprovação do responsável pelo projeto.

## v192 — candidata para teste local
- Data: 07/12/2026.
- Ao abrir a página de reconhecimentos, exibe a mensagem introdutória “Reconhecimentos · Zundara”.
- O primeiro clique avança para autodefinição e certificação, sem consumir a etapa inicial.
- Situação: aguardando teste local; não publicada.

## v191 — candidata para teste local
- Data: 07/12/2026.
- Inclui fala final convidando à leitura integral da página e às fontes do rodapé, após a explicação da titulação coletiva.
- A sequência permanece na etapa final, sem reiniciar.
- Situação: aguardando teste local; não publicada.

## v190 — candidata para teste local
- Data: 07/12/2026.
- Zundara conduz cinco etapas de explicação na página de reconhecimentos, avançando a cada clique.
- Mensagem genérica inicial desativada somente nessa página.
- Demais páginas e recursos preservados.
- Situação: aguardando teste local; não publicada.

## v189 — candidata para teste local
- Data: 07/12/2026.
- Usa a arte `zundara-dorme.webp` quando o guia é desligado no modo dormir.
- Fundo quadriculado removido; transparência preservada.
- Mantém o efeito apagado e a animação suave de repouso.
- Situação: aguardando teste local; não publicada.

## v188 — candidata para teste local
- Data: 07/12/2026.
- Corrige a pose de repouso para exibir a Zundara de corpo inteiro.
- Reutiliza `zundara-piscando.png`, sem criar imagem nova.
- Mantém otimização WebP, controles e comportamento sem corrida.
- Situação: aguardando teste local; não publicada.

## v187 — candidata para teste local
- Data: 07/12/2026.
- Remove a corrida e a perseguição do cursor introduzidas na v185.
- Restaura o JavaScript e CSS da Zundara da v184.
- Mantém as imagens WebP otimizadas da v186.
- Preserva os controles e as demais funcionalidades do Atlas.
- Situação: aguardando teste local; não publicada.

## v186 — candidata para teste local
- Data: 07/12/2026.
- Otimiza as seis expressões adicionadas na v184, substituindo PNG por WebP de alta qualidade.
- Mantém dimensões originais e transparência quando existente.
- Atualiza os caminhos das poses de corrida usadas pela v185.
- Preserva o comportamento da Zundara, mapas e demais funcionalidades.
- Situação: aguardando teste local; não publicada.

## v185 — candidata para teste local
- Data: 07/12/2026.
- Zundara acompanha o cursor dentro de uma zona invisível próxima à personagem.
- Alterna duas poses PNG de corrida, com deslocamento suave e distância mínima do ponteiro.
- Interrompe o movimento ao parar/sair da zona, ao perder foco ou ao desligar o mascote.
- Situação: aguardando teste funcional local; não publicada.

## v1.0.0 — referência estável inicial
- Data de referência: 26/11/2026.
- Estado preservado na branch GitHub `release/v1.0.0`.
- Inclui identidade visual editorial, indicadores territoriais, mapas Brasil/Nordeste/Pernambuco, visualização municipal/sub-regional e camada opcional de comunidades com destaque municipal e bolhas proporcionais.
- Cobertura da camada comunitária ainda parcial: quantitativos documentados do Agreste.

## v1.1.0-rc.1 — candidata em teste
- Data: 26/11/2026.
- Etiquetas informativas ao passar o cursor no computador.
- No celular, primeiro toque mostra etiqueta com botão para abrir painel; segundo toque no mesmo território (até 2,8 segundos) abre o painel.
- Clique no computador abre o painel diretamente.
- Controle para ligar/desligar etiquetas automáticas.
- Clique/toque em bolha proporcional abre a ficha do município correspondente.
- Situação: aguardando teste funcional e aprovação; não é versão estável.

## Regra de publicação
Uma candidata só será promovida a versão estável após teste em celular e computador. A última versão estável permanece preservada em branch própria. Cada atualização deve registrar versão, data, arquivos, alterações, testes, pendências e commit no `CHANGELOG.md`.


## v210 — Posicionamento responsivo da Zundara
- Margem mínima ampliada para 24 px no arraste e 30 px na posição padrão.
- Balão limitado à largura disponível da janela.
- Balão muda de alinhamento quando a mascote é arrastada para o lado esquerdo.


## v211 — Reformulação do guia Como ler o Atlas
- Reorganiza a página como guia editorial de navegação.
- Acrescenta orientações sobre a Zundara, controles, arraste e uso em telas menores.
- Reúne atalhos para Atlas territorial, reconhecimentos, bibliotecas e relatórios.
- Preserva as explicações existentes sobre indicadores, comunidades, territórios, fontes e metodologia.


## v211 — Reformulação do guia Como ler o Atlas
- Reorganiza a página como guia editorial de navegação.
- Acrescenta orientações sobre a Zundara, controles, arraste e uso em telas menores.
- Reúne atalhos para Atlas territorial, reconhecimentos, bibliotecas e relatórios.
- Preserva as explicações existentes sobre indicadores, comunidades, territórios, fontes e metodologia.


## v212 — Abertura compacta e menu reorganizado
- O título e a apresentação do guia aparecem antes da fotografia documental.
- A fotografia da Comunidade Quilombola Lambedor foi mantida em formato horizontal compacto, com referência, autoria, data e licença preservadas.
- Menu reorganizado em todas as páginas: Atlas territorial, Como ler o Atlas, Entenda os reconhecimentos, Biblioteca visual, Biblioteca documental, Biblioteca audiovisual e Relatórios inteligentes.


## v213 — Créditos dinâmicos da Biblioteca Visual
- Mantém os metadados técnicos ocultos no DOM para que os carrosséis atualizem autoria, fonte, crédito e licença conforme a imagem selecionada.
- O modal de créditos passa a clonar os dados atuais da imagem selecionada, em vez de perder os metadados ao remover o corpo do cartão.


## v214 — Ajuste do seletor de recortes territoriais
- Em telas estreitas, o rótulo do botão passa a ocupar duas linhas: “Recortes” e “territoriais”.
- Em telas maiores, o rótulo permanece em uma linha.


## v217 — Quebra exclusiva de Recortes territoriais
- Em telas de até 720 px, força “Recortes” e “territoriais” em linhas separadas somente no botão de recortes do seletor de Pernambuco.
- Não altera a estrutura, largura, altura, visibilidade ou comportamento dos demais botões e controles.
- Mantém a apresentação desktop inalterada.


## v218 — Correção efetiva do ranking do Nordeste e do rótulo de Pernambuco
- Inclui o elemento de destino do ranking logo abaixo da área cartográfica.
- Move o mesmo elemento de ranking para a faixa no Nordeste e o devolve à área do mapa nas demais regiões.
- Atualiza a referência de cache do módulo mapa.js.
- No botão de Pernambuco, empilha somente o texto de “Recortes territoriais”, sem alterar os botões vizinhos.


## v219 — Correção do rótulo Recortes territoriais
- No layout responsivo, o botão de recortes de Pernambuco usa uma grade interna de duas linhas para separar “Recortes” e “territoriais”.
- A regra afeta somente o botão `data-map-mode="subregioes"`; não altera o grupo nem os botões vizinhos.
- Mantém integralmente a correção do ranking do Nordeste da v218.


## v226 — Carrossel de Castainho
As três fotografias de Castainho passam a ser exibidas em carrossel, uma por vez. Cada fotografia mantém sua legenda, ficha técnica e crédito individual no botão de consulta.


## v229 — Carrossel único de Castainho com legendas individuais

- As três fotografias de Castainho agora ocupam um único cartão/carrossel.
- Cada slide apresenta título e descrição próprios: Casa de Farinha; Santuário religioso — fachada no Sítio Histórico de Cruz das Almas; interior do santuário religioso.
- O modal de créditos acompanha a fotografia selecionada e exibe os metadados correspondentes.

- **v230** — correção pontual do vínculo entre o registro audiovisual de Poços dos Cavalos e a localidade IBGE “POÇO DOS CAVALOS”, em Itacuruba. Incluídos aliases explícitos e validação pelo código municipal 2607406. Base: v229.
