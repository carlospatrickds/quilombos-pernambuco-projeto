import { AUDIOVISUAL_RECORDS } from "../data/biblioteca-audiovisual.js?v=20261202-tres-producoes-v2";

const results = document.querySelector("#audiovisual-results");
const fiches = document.querySelector("#audiovisual-fiches");
const count = document.querySelector("#audiovisual-count");
const filterIds = {
  municipality: "filter-municipality",
  community: "filter-community",
  type: "filter-type",
  year: "filter-year",
  theme: "filter-theme"
};
const filters = Object.fromEntries(Object.entries(filterIds).map(([key,id]) => [key,document.getElementById(id)]));

function uniqueSorted(values) {
  return [...new Set(values.filter(value => value !== null && value !== undefined && value !== ""))]
    .sort((a,b) => String(a).localeCompare(String(b),"pt-BR",{numeric:true}));
}
function populateFilter(select, values) {
  uniqueSorted(values).forEach(value => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.append(option);
  });
}
populateFilter(filters.municipality,AUDIOVISUAL_RECORDS.map(item=>item.municipality));
populateFilter(filters.community,AUDIOVISUAL_RECORDS.map(item=>item.community));
populateFilter(filters.type,AUDIOVISUAL_RECORDS.map(item=>item.format));
populateFilter(filters.year,AUDIOVISUAL_RECORDS.map(item=>item.year));
populateFilter(filters.theme,AUDIOVISUAL_RECORDS.flatMap(item=>item.themes));

function make(tag,className,text) {
  const node=document.createElement(tag);
  if(className) node.className=className;
  if(text!==undefined && text!==null) node.textContent=text;
  return node;
}
function addLink(parent,href,label,className="") {
  const link=document.createElement("a");
  link.href=href;
  link.textContent=label;
  if(className) link.className=className;
  parent.append(link);
  return link;
}
function addField(parent,label,value) {
  if(value===null || value===undefined || value==="" || (Array.isArray(value)&&!value.length)) return;
  const row=make("div","audiovisual-detail-row");
  row.append(make("dt","",label));
  row.append(make("dd","",Array.isArray(value)?value.join(", "):String(value)));
  parent.append(row);
}
function renderCard(item) {
  const card=make("article","audiovisual-card");
  card.id="card-"+item.id;
  const media=make("a","audiovisual-media");
  media.href="#"+item.id;
  media.setAttribute("aria-label","Conhecer documentário: "+item.title);
  const thumb=document.createElement("img");
  thumb.className="audiovisual-thumbnail";
  thumb.src=item.thumbnail;
  thumb.alt="Miniatura oficial do vídeo: "+item.title;
  thumb.loading="lazy";
  thumb.decoding="async";
  media.append(thumb,make("span","audiovisual-play-mark","▶"));
  const body=make("div","audiovisual-card-body");
  body.append(make("span","record-status",item.status||"Registro catalogado"));
  body.append(make("h3","",item.title));
  body.append(make("p","audiovisual-community",item.community+" · "+item.municipality+" — "+item.state));
  const meta=make("div","audiovisual-meta");
  [item.format,"Registro: "+item.year,item.duration,item.publicationDate].filter(Boolean)
    .forEach(value=>meta.append(make("span","",value)));
  body.append(meta,make("p","",item.description));
  const action=addLink(body,"#"+item.id,"Conhecer documentário","audiovisual-button");
  action.setAttribute("aria-label","Conhecer documentário: "+item.title);
  card.append(media,body);
  return card;
}
function renderFiche(item) {
  const fiche=make("article","audiovisual-fiche");
  fiche.id=item.id;
  const header=make("div","audiovisual-fiche-heading");
  header.append(make("span","section-kicker","FICHA AUDIOVISUAL"));
  header.append(make("h3","",item.title));
  header.append(make("p","audiovisual-community",item.community+" · "+item.municipality+" — "+item.state));
  fiche.append(header);

  const layout=make("div","audiovisual-fiche-layout");
  const visual=make("div","audiovisual-fiche-visual");
  const image=document.createElement("img");
  image.src=item.thumbnail;
  image.alt=item.imageCredit || ("Miniatura oficial do vídeo: "+item.title);
  image.loading="lazy";
  image.decoding="async";
  visual.append(image,make("p","audiovisual-image-credit",item.imageCredit));
  const body=make("div","audiovisual-fiche-body");
  body.append(make("h4","","Sobre a produção"));
  body.append(make("p","audiovisual-synopsis",item.description));
  const themes=make("div","audiovisual-themes");
  item.themes.forEach(theme=>themes.append(make("span","audiovisual-theme",theme)));
  body.append(themes);
  const metadata=make("dl","audiovisual-detail-list");
  addField(metadata,"Comunidade",item.community);
  addField(metadata,"Município",item.municipality+" (PE)");
  addField(metadata,"Localidade",item.locality);
  addField(metadata,"Ano do registro/produção",item.year);
  addField(metadata,"Publicação no YouTube",item.publicationDate);
  addField(metadata,"Formato",item.format);
  addField(metadata,"Duração",item.duration);
  addField(metadata,"Produção",item.production);
  addField(metadata,"Canal",item.channel);
  addField(metadata,"Reportagem, produção e direção",item.reportingProductionDirection);
  addField(metadata,"Produção e registro escrito",item.writtenProduction);
  addField(metadata,"Apoio",item.support);
  addField(metadata,"Fonte/crédito informado",item.sourceCredit);
  addField(metadata,"Direção",item.direction);
  addField(metadata,"Produção executiva",item.executiveProduction);
  addField(metadata,"Coordenação",item.coordination);
  addField(metadata,"Direção de fotografia",item.photography);
  addField(metadata,"Responsável pelas imagens e entrevistas",item.responsibleForImages);
  addField(metadata,"Participantes identificados",item.participants);
  addField(metadata,"Acervo",item.archive);
  addField(metadata,"Financiamento",item.funding);
  addField(metadata,"Créditos adicionais",item.individualCredits);
  body.append(metadata);
  if(item.pedagogy) {
    const pedagogy=make("div","audiovisual-pedagogy");
    pedagogy.append(make("strong","","Conexão pedagógica"));
    pedagogy.append(make("p","",item.pedagogy));
    body.append(pedagogy);
  }
  const actions=make("div","audiovisual-actions");
  const watch=addLink(actions,item.url,"Assistir no YouTube ↗","audiovisual-button");
  watch.target="_blank";watch.rel="noopener noreferrer";
  fiche.append(layout);
  layout.append(visual,body);
  const playerSection=make("section","audiovisual-player-section");
  playerSection.append(make("h4","","Assistir ao vídeo"));
  const player=make("div","audiovisual-player");
  const iframe=document.createElement("iframe");
  iframe.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(item.videoId)+"?rel=0";
  iframe.title="Player oficial do YouTube: "+item.title;
  iframe.loading="lazy";
  iframe.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.referrerPolicy="strict-origin-when-cross-origin";
  iframe.allowFullscreen=true;
  player.append(iframe);
  playerSection.append(player,actions);
  fiche.append(playerSection);
  if(item.qrCode) {
    const qrSection=make("section","audiovisual-qr-section");
    qrSection.append(make("h4","","QR Code para o e-book"));
    qrSection.append(make("p","","Aponte a câmera do celular para acessar a reportagem original no YouTube."));
    const qr=document.createElement("img");
    qr.className="audiovisual-qr-code";
    qr.src="https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data="+encodeURIComponent(item.url);
    qr.alt="QR Code que direciona à reportagem Candomblé Xambá — A História de um Quilombo Urbano";
    qr.loading="lazy";
    qrSection.append(qr);
    const qrLink=addLink(qrSection,item.url,"Abrir reportagem original","audiovisual-qr-link");
    qrLink.target="_blank";qrLink.rel="noopener noreferrer";
    fiche.append(qrSection);
  }
  const reference=make("p","audiovisual-reference");
  reference.append(make("strong","","Referência audiovisual: "),document.createTextNode(item.reference));
  fiche.append(reference);
  return fiche;
}
function selectedRecords() {
  const selected=Object.fromEntries(Object.entries(filters).map(([key,node])=>[key,node.value]));
  return AUDIOVISUAL_RECORDS.filter(item=>
    (!selected.municipality||item.municipality===selected.municipality)&&
    (!selected.community||item.community===selected.community)&&
    (!selected.type||item.format===selected.type)&&
    (!selected.year||String(item.year)===selected.year)&&
    (!selected.theme||item.themes.includes(selected.theme))
  );
}
function render() {
  const matches=selectedRecords();
  results.replaceChildren();
  fiches.replaceChildren();
  if(!matches.length) {
    results.append(make("div","audiovisual-empty","Nenhuma produção corresponde aos filtros selecionados."));
    fiches.hidden=true;
  } else {
    fiches.hidden=false;
    matches.forEach(item=>results.append(renderCard(item)));
    matches.forEach(item=>fiches.append(renderFiche(item)));
  }
  count.textContent=matches.length+" "+(matches.length===1?"produção":"produções");
  const targetId=decodeURIComponent(window.location.hash.slice(1));
  if(targetId) {
    const target=matches.find(item=>item.id===targetId);
    if(target) requestAnimationFrame(()=>document.getElementById(targetId)?.scrollIntoView({behavior:"smooth",block:"start"}));
  }
}
Object.values(filters).forEach(select=>select.addEventListener("change",render));
document.getElementById("clear-audiovisual-filters").addEventListener("click",()=>{
  Object.values(filters).forEach(select=>select.value="");
  render();
});
window.addEventListener("hashchange",()=>{
  const target=document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
  if(target) target.scrollIntoView({behavior:"smooth",block:"start"});
});
render();
