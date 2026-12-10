// Biblioteca Visual — álbuns comunitários com estrutura visual uniforme.
(() => {
  const main = document.querySelector(".library-main");
  const symbols = document.getElementById("biblioteca-visual");
  const photoSection = document.getElementById("fotografias-comunidades");
  const historySection = document.getElementById("representacoes-historicas-cartograficas");
  if (!main || !symbols || !photoSection) return;

  const intro = main.querySelector(".library-intro");
  if (intro) intro.after(symbols);
  document.querySelector(".visual-catalog")?.remove();

  const collection = document.createElement("section");
  collection.className = "library-section visual-community-collections";
  collection.id = "acervos-comunidades";
  collection.innerHTML = '<div class="library-section-heading"><div><span class="section-kicker">ACERVO FOTOGRÁFICO · PERNAMBUCO</span><h2>Fotografias por comunidade</h2></div></div>';

  const albumData = [
    {id:"foto-casa-farinha-castainho",name:"Castainho",municipality:"Garanhuns",count:"01 fotografia"},
    {id:"fotos-comunidade-lambedor",name:"Lambedor",municipality:"Lagoa Grande",count:"03 fotografias"},
    {id:"foto-fachada-museu-mae-biu",name:"Nação Xambá",municipality:"Olinda · Portão do Gelo",count:"06 fotografias"},
    {id:"foto-riacho-dos-porcos",name:"Riacho dos Porcos",municipality:"Sertânia",count:"01 fotografia"}
  ];

  let creditsModal;
  function getCreditsModal() {
    if (creditsModal) return creditsModal;
    creditsModal = document.createElement("div");
    creditsModal.className = "visual-credits-modal";
    creditsModal.hidden = true;
    creditsModal.innerHTML = '<div class="visual-credits-backdrop" data-close-credits></div><section class="visual-credits-dialog" role="dialog" aria-modal="true" aria-labelledby="visual-credits-title"><button type="button" class="visual-credits-close" aria-label="Fechar">×</button><span class="section-kicker">BIBLIOTECA VISUAL</span><h2 id="visual-credits-title">Créditos e informações técnicas</h2><div class="visual-credits-content"></div></section>';
    document.body.append(creditsModal);
    creditsModal.querySelectorAll("[data-close-credits],.visual-credits-close").forEach(el=>el.addEventListener("click",()=>{creditsModal.hidden=true;}));
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!creditsModal.hidden)creditsModal.hidden=true;});
    return creditsModal;
  }

  function makeTechnicalDetails(card) {
    const body=card.querySelector(".library-card-body");
    const caption=card.querySelector(".museum-carousel-caption");
    if(!body||!caption||caption.querySelector(".visual-credits-button"))return;
    const button=document.createElement("button");
    button.type="button";
    button.className="visual-credits-button";
    button.textContent="Consultar créditos e informações técnicas";
    caption.append(button);
    button.addEventListener("click",()=>{
      const modal=getCreditsModal();
      const content=modal.querySelector(".visual-credits-content");
      content.replaceChildren();
      const title=caption.querySelector("h3")?.textContent||card.querySelector("h3")?.textContent||"Fotografia";
      modal.querySelector("#visual-credits-title").textContent=title;
      const technical=body.querySelector("dl");
      const note=body.querySelector(".record-note");
      const sourceLinks=[...body.querySelectorAll(".source-link")];
      if(technical)content.append(technical.cloneNode(true));
      if(note)content.append(note.cloneNode(true));
      sourceLinks.forEach(link=>content.append(link.cloneNode(true)));
      const attribution=document.createElement("p");
      attribution.className="visual-credits-current";
      const currentSource=body.querySelector("[data-lambedor-source],[data-carousel-source]");
      if(currentSource){const link=currentSource.cloneNode(true);attribution.append("Fonte da imagem selecionada: ",link);content.append(attribution);}
      modal.hidden=false;
      modal.querySelector(".visual-credits-close").focus();
    });
    // Mantém os metadados no DOM, ocultos visualmente. Os carrosséis atualizam
    // esses campos conforme a fotografia selecionada; o modal clona sempre os
    // créditos atuais, sem perder autoria, origem ou licença.
    body.hidden = true;
    body.setAttribute("aria-hidden", "true");
  }

  function standardizeStaticPhoto(card) {
    if(card.querySelector(".museum-carousel"))return;
    const oldLink=card.querySelector(":scope > .photo-library-image");
    const body=card.querySelector(".library-card-body");
    if(!oldLink||!body)return;
    const image=oldLink.querySelector("img");
    if(!image)return;
    const title=body.querySelector("h3");
    const description=[...body.querySelectorAll(":scope > p")].find(p=>!p.classList.contains("record-meaning"));
    const carousel=document.createElement("div");
    carousel.className="museum-carousel visual-single-carousel";
    carousel.setAttribute("aria-label",image.alt);
    const stage=document.createElement("div");
    stage.className="museum-carousel-stage";
    const link=document.createElement("a");
    link.className="museum-carousel-image";
    link.href=oldLink.href;
    link.target="_blank";
    link.rel="noopener noreferrer";
    link.append(image);
    stage.append(link);
    const count=document.createElement("span");
    count.className="museum-carousel-count";
    count.textContent="1 / 1";
    stage.append(count);
    const caption=document.createElement("div");
    caption.className="museum-carousel-caption";
    const status=body.querySelector(":scope > .record-status");
    if(status)caption.append(status.cloneNode(true));
    if(title){caption.append(title);title.remove();}
    if(description){caption.append(description);description.remove();}
    carousel.append(stage,caption);
    oldLink.replaceWith(carousel);
  }

  albumData.forEach((album,index)=>{
    const card=document.getElementById(album.id);
    if(!card)return;
    standardizeStaticPhoto(card);
    makeTechnicalDetails(card);
    card.classList.add("visual-album-card");
    const block=document.createElement("section");
    block.className="visual-community-album";
    const heading=document.createElement("div");
    heading.className="visual-album-heading";
    heading.innerHTML='<div><h3>'+album.name+'</h3><p>'+album.municipality+' · Pernambuco</p></div><span class="visual-album-count">'+album.count+'</span>';
    block.append(heading,card);
    collection.append(block);
  });

  const census=document.getElementById("foto-censo-quilombola");
  if(census){standardizeStaticPhoto(census);makeTechnicalDetails(census);census.classList.add("visual-album-card");}
  const other=document.createElement("section");
  other.className="library-section visual-other-records";
  other.innerHTML='<div class="library-section-heading"><div><span class="section-kicker">OUTROS REGISTROS</span><h2>Referências institucionais e históricas</h2><p>Materiais que não constituem álbuns de uma comunidade específica.</p></div></div>';
  if(census)other.append(census);
  if(historySection){
    const catuca=document.getElementById("foto-quilombo-catuca");
    if(catuca){standardizeStaticPhoto(catuca);makeTechnicalDetails(catuca);catuca.classList.add("visual-album-card");other.append(catuca);}
    historySection.remove();
  }
  photoSection.remove();
  symbols.after(collection);
  collection.after(other);
})();
