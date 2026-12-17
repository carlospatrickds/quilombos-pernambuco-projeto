// Biblioteca Visual — álbuns comunitários com estrutura visual uniforme.
(() => {
  const main = document.querySelector(".library-main");
  const symbols = document.getElementById("biblioteca-visual");
  const photoSection = document.getElementById("fotografias-comunidades");
  const catalog = document.querySelector(".visual-catalog");
  const historySection = document.getElementById("representacoes-historicas-cartograficas");
  if (!main || !symbols || !photoSection) return;

  const intro = main.querySelector(".library-intro");
  if (intro && catalog) intro.after(catalog);
  if (catalog && symbols) catalog.after(symbols);

  const collection = document.createElement("section");
  collection.className = "library-section visual-community-collections";
  collection.id = "acervos-comunidades";
  collection.innerHTML = '<div class="library-section-heading"><div><span class="section-kicker">ACERVO FOTOGRÁFICO · PERNAMBUCO</span><h2>Fotografias por comunidade</h2></div></div>';

  const albumData = [
    {ids:["foto-casa-farinha-castainho","foto-sitio-cruz-das-almas-castainho","foto-interior-monumento-religioso-cruz-das-almas-castainho"],name:"Castainho",municipality:"Garanhuns",count:"03 fotografias"},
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
    const ids=album.ids||[album.id];
    const cards=ids.map(id=>document.getElementById(id)).filter(Boolean);
    if(!cards.length)return;
    const block=document.createElement("section");
    block.className="visual-community-album";
    const heading=document.createElement("div");
    heading.className="visual-album-heading";
    heading.innerHTML='<div><h3>'+album.name+'</h3><p>'+album.municipality+' · Pernambuco</p></div><span class="visual-album-count">'+album.count+'</span>';
    block.append(heading);

    if(album.name === "Castainho" && cards.length > 1){
      // Um único cartão/carrossel para Castainho. Cada slide mantém sua
      // legenda, descrição e documentação próprias, atualizadas no modal.
      cards.forEach(standardizeStaticPhoto);
      const slides=cards.map(card=>{
        const carousel=card.querySelector('.museum-carousel');
        const link=carousel?.querySelector('.museum-carousel-image');
        const image=link?.querySelector('img');
        const caption=carousel?.querySelector('.museum-carousel-caption');
        const body=card.querySelector('.library-card-body');
        return {
          href:link?.getAttribute('href')||image?.getAttribute('src')||'',
          src:image?.getAttribute('src')||'', alt:image?.alt||'',
          title:caption?.querySelector('h3')?.textContent||card.querySelector('h3')?.textContent||'',
          description:caption?.querySelector('p:not(.record-meaning)')?.textContent||'',
          status:caption?.querySelector('.record-status')?.cloneNode(true)||null,
          metadata:body?[...body.children].map(el=>el.cloneNode(true)):[]
        };
      });
      const primary=cards[0];
      const carousel=primary.querySelector('.museum-carousel');
      const stage=carousel?.querySelector('.museum-carousel-stage');
      const link=carousel?.querySelector('.museum-carousel-image');
      const image=link?.querySelector('img');
      const count=carousel?.querySelector('.museum-carousel-count');
      const caption=carousel?.querySelector('.museum-carousel-caption');
      const body=primary.querySelector('.library-card-body');
      if(carousel&&stage&&link&&image&&count&&caption&&body){
        const title=caption.querySelector('h3');
        const description=caption.querySelector('p:not(.record-meaning)');
        let active=0;
        const previous=document.createElement('button');
        previous.type='button'; previous.className='museum-carousel-arrow museum-carousel-prev';
        previous.setAttribute('aria-label','Fotografia anterior'); previous.textContent='‹';
        const next=document.createElement('button');
        next.type='button'; next.className='museum-carousel-arrow museum-carousel-next';
        next.setAttribute('aria-label','Próxima fotografia'); next.textContent='›';
        stage.append(previous,next);
        const show=(index)=>{
          active=(index+slides.length)%slides.length;
          const slide=slides[active];
          link.href=slide.href; image.src=slide.src; image.alt=slide.alt;
          if(title)title.textContent=slide.title;
          if(description)description.textContent=slide.description;
          count.textContent=(active+1)+' / '+slides.length;
          body.replaceChildren(...slide.metadata.map(el=>el.cloneNode(true)));
          const status=caption.querySelector('.record-status');
          if(status&&slide.status)status.replaceWith(slide.status.cloneNode(true));
        };
        previous.addEventListener('click',()=>show(active-1));
        next.addEventListener('click',()=>show(active+1));
        show(0);
        makeTechnicalDetails(primary);
        primary.classList.add('visual-album-card');
        block.append(primary);
        cards.slice(1).forEach(card=>card.remove());
      } else {
        cards.forEach(card=>{makeTechnicalDetails(card);card.classList.add('visual-album-card');block.append(card);});
      }
    } else {
      cards.forEach(card=>{
        standardizeStaticPhoto(card);
        makeTechnicalDetails(card);
        card.classList.add("visual-album-card");
        block.append(card);
      });
    }
    collection.append(block);
  });

  const census=document.getElementById("foto-censo-quilombola");
  if(census){standardizeStaticPhoto(census);makeTechnicalDetails(census);census.classList.add("visual-album-card");}
  const catucaSection=document.createElement("section");
  catucaSection.className="library-section visual-catuca-cartography";
  catucaSection.id="cartografia-catuca-goiana";
  catucaSection.innerHTML='<div class="library-section-heading"><div><span class="section-kicker">CARTOGRAFIA HISTÓRICA · GOIANA</span><h2>Quilombo do Catucá</h2><p>Mapa histórico com recorte territorial próprio, associado à memória do Catucá em Goiana. Não é uma representação cartográfica nacional.</p></div></div>';
  const other=document.createElement("section");
  other.className="library-section visual-other-records";
  other.innerHTML='<div class="library-section-heading"><div><span class="section-kicker">OUTROS REGISTROS</span><h2>Referências institucionais e históricas</h2><p>Materiais que não constituem álbuns de uma comunidade específica.</p></div></div>';
  if(census)other.append(census);
  if(historySection){
    const catuca=document.getElementById("foto-quilombo-catuca");
    if(catuca){standardizeStaticPhoto(catuca);makeTechnicalDetails(catuca);catuca.classList.add("visual-album-card");catucaSection.append(catuca);}
    historySection.remove();
  }
  photoSection.remove();
  symbols.after(collection);
  collection.after(catucaSection);
  catucaSection.after(other);

  // Filtros da Biblioteca Visual: aplicados aos álbuns comunitários,
  // símbolos Adinkra e registros institucionais, sem desmontar carrosséis.
  const filterMunicipality=document.getElementById("visual-filter-municipality");
  const filterCommunity=document.getElementById("visual-filter-community");
  const filterCollection=document.getElementById("visual-filter-collection");
  const filterType=document.getElementById("visual-filter-type");
  const filterYear=document.getElementById("visual-filter-year");
  const filterTheme=document.getElementById("visual-filter-theme");
  const filterSearch=document.getElementById("visual-filter-search");
  const countLabel=document.getElementById("visual-count");
  const clearButton=document.getElementById("clear-visual-filters");

  const records=[];
  const addRecord=(element,meta)=>{
    if(!element)return;
    element.dataset.visualMunicipality=meta.municipality||"";
    element.dataset.visualCommunity=meta.community||"";
    element.dataset.visualCollection=meta.collection||"";
    element.dataset.visualCategory=meta.category||"community";
    element.dataset.visualType=meta.type||"";
    element.dataset.visualYear=meta.year||"Não informado";
    element.dataset.visualTheme=meta.theme||"";
    element.dataset.visualQuantity=String(meta.quantity||1);
    records.push(element);
  };
  collection.querySelectorAll(".visual-community-album").forEach(album=>{
    const name=album.querySelector(".visual-album-heading h3")?.textContent.trim()||"";
    const municipality=album.querySelector(".visual-album-heading p")?.textContent.split("·")[0].trim()||"";
    const themes={
      "Castainho":"Patrimônio; Arquitetura; Religiosidade",
      "Lambedor":"Território; Paisagem; Cotidiano",
      "Nação Xambá":"Memória; Patrimônio; Cultura",
      "Riacho dos Porcos":"Território; Paisagem; Patrimônio"
    };
    addRecord(album,{municipality,community:name,collection:"",category:"community",type:"Fotografia",year:"Não informado",theme:themes[name]||"Fotografia",quantity:({"Castainho":3,"Lambedor":3,"Nação Xambá":6,"Riacho dos Porcos":1}[name]||1)});
  });
  symbols.querySelectorAll(".adinkra-card").forEach(card=>{
    const name=card.querySelector("h3")?.textContent.trim()||"Símbolo Adinkra";
    addRecord(card,{municipality:"África Ocidental · tradição Akan",community:"",collection:name,category:"reference",type:"Símbolo Adinkra",year:"Não informado",theme:"Referência cultural; Simbologia; Cultura Akan",quantity:1});
  });
  if(census)addRecord(census,{municipality:"Abrangência nacional",community:"",collection:"Censo Demográfico 2022",category:"reference",type:"Fotografia institucional",year:"2023",theme:"Censo; População quilombola; Institucional",quantity:1});
  const catucaRecord=document.getElementById("foto-quilombo-catuca");
  if(catucaRecord)addRecord(catucaRecord,{municipality:"Goiana",community:"Catucá",collection:"",category:"community",type:"Mapa histórico específico",year:"2021",theme:"Cartografia histórica; História; Território",quantity:1});

  const fillOptions=(select,values)=>{
    if(!select)return;
    const first=select.options[0];
    select.replaceChildren(first);
    [...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pt-BR")).forEach(value=>{
      const option=document.createElement("option");option.value=value;option.textContent=value;select.append(option);
    });
  };
  fillOptions(filterMunicipality,records.map(el=>el.dataset.visualMunicipality));
  fillOptions(filterCommunity,records.filter(el=>el.dataset.visualCategory==="community").map(el=>el.dataset.visualCommunity));
  fillOptions(filterCollection,records.filter(el=>el.dataset.visualCategory==="reference").map(el=>el.dataset.visualCollection));
  fillOptions(filterType,records.map(el=>el.dataset.visualType));
  fillOptions(filterYear,records.map(el=>el.dataset.visualYear));
  const themes=[...new Set(records.flatMap(el=>el.dataset.visualTheme.split(";").map(v=>v.trim()).filter(Boolean)))];
  fillOptions(filterTheme,themes);

  // Permite abrir a Biblioteca Visual diretamente a partir do painel municipal,
  // com município e comunidade previamente selecionados.
  const incomingParams = new URLSearchParams(window.location.search);
  const requestedMunicipality = incomingParams.get("municipio") || "";
  const requestedCommunity = incomingParams.get("comunidade") || "";
  const normalize=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("pt-BR");
  const applyFilters=()=>{
    const municipality=filterMunicipality?.value||"";
    const community=filterCommunity?.value||"";
    const collectionValue=filterCollection?.value||"";
    const type=filterType?.value||"";
    const year=filterYear?.value||"";
    const theme=filterTheme?.value||"";
    const search=normalize(filterSearch?.value||"");
    let visible=0;
    records.forEach(element=>{
      const haystack=normalize(element.textContent+" "+element.dataset.visualMunicipality+" "+element.dataset.visualCommunity);
      const match=(!municipality||element.dataset.visualMunicipality===municipality)
        &&(!community||element.dataset.visualCommunity===community)
        &&(!collectionValue||element.dataset.visualCollection===collectionValue)
        &&(!type||element.dataset.visualType===type)
        &&(!year||element.dataset.visualYear===year)
        &&(!theme||element.dataset.visualTheme.split(";").map(v=>v.trim()).includes(theme))
        &&(!search||haystack.includes(search));
      element.hidden=!match;
      if(match)visible+=Number(element.dataset.visualQuantity||1);
    });
    if(symbols)symbols.hidden=!records.some(el=>el.classList.contains("adinkra-card")&&!el.hidden);
    if(collection)collection.hidden=!records.some(el=>el.classList.contains("visual-community-album")&&!el.hidden);
    if(catucaSection)catucaSection.hidden=!records.some(el=>el.id==="foto-quilombo-catuca"&&!el.hidden);
    if(other)other.hidden=!records.some(el=>el.id==="foto-censo-quilombola"&&!el.hidden);
    if(countLabel)countLabel.textContent=visible+ (visible===1?" fotografia ou referência":" fotografias e referências");
  };
  const findOptionValue=(select,requested)=>{
    if(!select||!requested)return "";
    const wanted=normalize(requested);
    return [...select.options].find(option=>normalize(option.value)===wanted)?.value||"";
  };
  if(filterMunicipality)filterMunicipality.value=findOptionValue(filterMunicipality,requestedMunicipality);
  if(filterCommunity)filterCommunity.value=findOptionValue(filterCommunity,requestedCommunity);
  [filterMunicipality,filterCommunity,filterCollection,filterType,filterYear,filterTheme].forEach(el=>el?.addEventListener("change",applyFilters));
  filterSearch?.addEventListener("input",applyFilters);
  clearButton?.addEventListener("click",()=>{
    [filterMunicipality,filterCommunity,filterCollection,filterType,filterYear,filterTheme].forEach(el=>{if(el)el.value="";});
    if(filterSearch)filterSearch.value="";
    applyFilters();
  });
  applyFilters();
  if(requestedCommunity && collection){
    requestAnimationFrame(()=>collection.scrollIntoView({behavior:"smooth",block:"start"}));
  }
})();
