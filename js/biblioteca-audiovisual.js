import { AUDIOVISUAL_RECORDS } from "../data/biblioteca-audiovisual.js?v=20261202-onze-negras-v2";

const results = document.querySelector("#audiovisual-results");
const count = document.querySelector("#audiovisual-count");
const filterIds = {
  municipality: "filter-municipality",
  community: "filter-community",
  type: "filter-type",
  year: "filter-year",
  theme: "filter-theme"
};
const filters = Object.fromEntries(Object.entries(filterIds).map(([key,id]) => [key,document.getElementById(id)]));
let activeIndex = 0;
let visibleRecords = [...AUDIOVISUAL_RECORDS];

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
function addField(parent,label,value) {
  if(value===null || value===undefined || value==="" || (Array.isArray(value)&&!value.length)) return;
  const row=make("div","audiovisual-detail-row");
  row.append(make("dt","",label));
  row.append(make("dd","",Array.isArray(value)?value.join(", "):String(value)));
  parent.append(row);
}
function addLink(parent,href,label,className="") {
  const link=document.createElement("a");
  link.href=href;
  link.textContent=label;
  if(className) link.className=className;
  link.target="_blank";
  link.rel="noopener noreferrer";
  parent.append(link);
  return link;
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
function renderEmpty() {
  results.replaceChildren(make("div","audiovisual-empty","Nenhuma produção corresponde aos filtros selecionados."));
}
function renderActive() {
  const item=visibleRecords[activeIndex];
  if(!item) return renderEmpty();
  results.replaceChildren();

  const mediaColumn=make("div","audiovisual-carousel-media");
  const player=make("div","audiovisual-player");
  const iframe=document.createElement("iframe");
  iframe.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(item.videoId)+"?rel=0";
  iframe.title="Player oficial do YouTube: "+item.title;
  iframe.loading="lazy";
  iframe.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.referrerPolicy="strict-origin-when-cross-origin";
  iframe.allowFullscreen=true;
  player.append(iframe);
  mediaColumn.append(player);
  const playerActions=make("div","audiovisual-player-actions");
  addLink(playerActions,item.url,"Assistir no YouTube ↗","audiovisual-button secondary");
  mediaColumn.append(playerActions);

  const details=make("article","audiovisual-carousel-details");
  details.id=item.id;
  details.append(make("span","section-kicker","FICHA TÉCNICA · "+(item.status||"REGISTRO CATALOGADO")));
  details.append(make("h3","",item.title));
  details.append(make("p","audiovisual-community",item.community+" · "+item.municipality+" — "+item.state));
  details.append(make("h4","","Sobre a produção"));
  details.append(make("p","audiovisual-synopsis",item.description));
  if(item.themes?.length) {
    const themes=make("div","audiovisual-themes");
    item.themes.forEach(theme=>themes.append(make("span","audiovisual-theme",theme)));
    details.append(themes);
  }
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
  details.append(metadata);
  if(item.pedagogy) {
    const pedagogy=make("div","audiovisual-pedagogy");
    pedagogy.append(make("strong","","Conexão pedagógica"),make("p","",item.pedagogy));
    details.append(pedagogy);
  }
  if(item.qrCode) {
    const qrSection=make("div","audiovisual-qr-section");
    qrSection.append(make("h4","","QR Code para o e-book"));
    qrSection.append(make("p","","Aponte a câmera do celular para acessar a reportagem original no YouTube."));
    const qr=document.createElement("img");
    qr.className="audiovisual-qr-code";
    qr.src="https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data="+encodeURIComponent(item.url);
    qr.alt="QR Code que direciona à reportagem original";
    qr.loading="lazy";
    qrSection.append(qr);
    addLink(qrSection,item.url,"Abrir reportagem original","audiovisual-qr-link");
    details.append(qrSection);
  }
  details.append(make("p","audiovisual-reference","Referência audiovisual: "+item.reference));

  const navigation=make("div","audiovisual-carousel-navigation");
  const previous=make("button","audiovisual-arrow","‹");
  previous.type="button";
  previous.setAttribute("aria-label","Produção anterior");
  previous.disabled=visibleRecords.length<2;
  previous.addEventListener("click",()=>{activeIndex=(activeIndex-1+visibleRecords.length)%visibleRecords.length;renderActive();});
  const position=make("span","audiovisual-position",String(activeIndex+1).padStart(2,"0")+" / "+String(visibleRecords.length).padStart(2,"0"));
  const next=make("button","audiovisual-arrow","›");
  next.type="button";
  next.setAttribute("aria-label","Próxima produção");
  next.disabled=visibleRecords.length<2;
  next.addEventListener("click",()=>{activeIndex=(activeIndex+1)%visibleRecords.length;renderActive();});
  navigation.append(previous,position,next);
  const footer=make("div","audiovisual-carousel-footer");
  footer.append(make("span","audiovisual-position-label","PRODUÇÕES E REGISTROS"));
  footer.append(navigation);
  results.append(mediaColumn,details,footer);
  if(history.replaceState) history.replaceState(null,"","#"+item.id);
}
function render() {
  const oldId=visibleRecords[activeIndex]?.id;
  visibleRecords=selectedRecords();
  if(!visibleRecords.length) {
    count.textContent="0 produções";
    renderEmpty();
    return;
  }
  const preserved=visibleRecords.findIndex(item=>item.id===oldId);
  const hashId=decodeURIComponent(window.location.hash.slice(1));
  const hashIndex=visibleRecords.findIndex(item=>item.id===hashId);
  activeIndex=hashIndex>=0?hashIndex:(preserved>=0?preserved:0);
  count.textContent=visibleRecords.length+" "+(visibleRecords.length===1?"produção":"produções");
  renderActive();
}
Object.values(filters).forEach(select=>select.addEventListener("change",render));
document.getElementById("clear-audiovisual-filters").addEventListener("click",()=>{
  Object.values(filters).forEach(select=>select.value="");
  render();
});
window.addEventListener("hashchange",()=>{
  const id=decodeURIComponent(window.location.hash.slice(1));
  const index=visibleRecords.findIndex(item=>item.id===id);
  if(index>=0){activeIndex=index;renderActive();}
});
render();
