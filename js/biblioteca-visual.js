// Biblioteca Visual — coleções abertas, organizadas por comunidade.
(() => {
  const main = document.querySelector(".library-main");
  const symbols = document.getElementById("biblioteca-visual");
  const photoSection = document.getElementById("fotografias-comunidades");
  const historySection = document.getElementById("representacoes-historicas-cartograficas");
  if (!main || !symbols || !photoSection) return;

  // A coleção Adinkra abre a página e preserva os três registros e seus áudios.
  const intro = main.querySelector(".library-intro");
  if (intro) intro.after(symbols);

  // A navegação global antiga não se aplica mais: cada álbum tem seu próprio carrossel.
  document.querySelector(".visual-catalog")?.remove();

  const collection = document.createElement("section");
  collection.className = "library-section visual-community-collections";
  collection.id = "acervos-comunidades";
  collection.setAttribute("aria-labelledby", "community-albums-title");
  collection.innerHTML = '<div class="library-section-heading"><div><span class="section-kicker">ACERVO FOTOGRÁFICO · PERNAMBUCO</span><h2 id="community-albums-title">Fotografias por comunidade</h2><p>Álbuns fotográficos organizados por comunidade, com créditos e condições de uso associados a cada imagem.</p></div></div>';

  const albumData = [
    { id: "foto-casa-farinha-castainho", name: "Castainho", municipality: "Garanhuns", count: "01 fotografia" },
    { id: "fotos-comunidade-lambedor", name: "Lambedor", municipality: "Lagoa Grande", count: "03 fotografias" },
    { id: "foto-fachada-museu-mae-biu", name: "Nação Xambá", municipality: "Olinda · Portão do Gelo", count: "06 fotografias" }
  ];

  function makeTechnicalDetails(card) {
    const body = card.querySelector(".library-card-body");
    if (!body || body.querySelector(".visual-technical")) return;
    const nodes = [...body.children].filter(node => node.matches("dl,.record-note,.source-link"));
    if (!nodes.length) return;
    const details = document.createElement("details");
    details.className = "visual-technical";
    const summary = document.createElement("summary");
    summary.textContent = "Mostrar especificação técnica";
    const content = document.createElement("div");
    content.className = "visual-technical-content";
    details.append(summary, content);
    nodes.forEach(node => content.append(node));
    body.append(details);
  }

  // Nos símbolos Adinkra, recolhe apenas a ficha técnica; significado, pronúncia e contexto permanecem visíveis.\n  symbols.querySelectorAll(".library-card").forEach(makeTechnicalDetails);\n\n  albumData.forEach((album, index) => {
    const card = document.getElementById(album.id);
    if (!card) return;
    makeTechnicalDetails(card);
    const block = document.createElement("section");
    block.className = "visual-community-album";
    block.setAttribute("aria-labelledby", "album-title-" + index);
    const heading = document.createElement("div");
    heading.className = "visual-album-heading";
    heading.innerHTML = '<div><h3 id="album-title-' + index + '">' + album.name + '</h3><p>' + album.municipality + ' · Pernambuco</p></div><span class="visual-album-count">' + album.count + '</span>';
    block.append(heading, card);
    card.classList.add("visual-album-card");
    collection.append(block);
  });

  // O registro do Censo permanece institucional e não é atribuído a uma comunidade específica.
  const census = document.getElementById("foto-censo-quilombola");
  if (census) makeTechnicalDetails(census);
  const other = document.createElement("section");
  other.className = "library-section visual-other-records";
  other.innerHTML = '<div class="library-section-heading"><div><span class="section-kicker">OUTROS REGISTROS</span><h2>Referências institucionais e históricas</h2><p>Materiais que não constituem álbuns de uma comunidade específica.</p></div></div>';
  if (census) other.append(census);
  if (historySection) {
    const catuca = document.getElementById("foto-quilombo-catuca");
    if (catuca) {
      makeTechnicalDetails(catuca);
      other.append(catuca);
    }
    historySection.remove();
  }
  photoSection.remove();
  symbols.after(collection);
  collection.after(other);
})();
