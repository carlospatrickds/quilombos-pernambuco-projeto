import { AUDIOVISUAL_RECORDS } from "../data/biblioteca-audiovisual.js?v=v251";

const results = document.querySelector("#audiovisual-results");
const count = document.querySelector("#audiovisual-count");
const filterIds = { municipality:"filter-municipality", community:"filter-community", type:"filter-type", year:"filter-year", theme:"filter-theme" };
const filters = Object.fromEntries(Object.entries(filterIds).map(([key,id])=>[key,document.getElementById(id)]));
let visibleRecords=[...AUDIOVISUAL_RECORDS], activeIndex=0, technicalOpen=false;

function uniqueSorted(values){return [...new Set(values.filter(v=>v!==null&&v!==undefined&&v!==""))].sort((a,b)=>String(a).localeCompare(String(b),"pt-BR",{numeric:true}));}
function populateFilter(select,values){uniqueSorted(values).forEach(value=>{const option=document.createElement("option");option.value=value;option.textContent=value;select.append(option);});}
populateFilter(filters.municipality,AUDIOVISUAL_RECORDS.map(x=>x.municipality));
populateFilter(filters.community,AUDIOVISUAL_RECORDS.map(x=>x.community));
populateFilter(filters.type,AUDIOVISUAL_RECORDS.map(x=>x.format));
populateFilter(filters.year,AUDIOVISUAL_RECORDS.map(x=>x.year));
populateFilter(filters.theme,AUDIOVISUAL_RECORDS.flatMap(x=>x.themes));
const initialParams = new URLSearchParams(location.search);
const requestedMunicipality = initialParams.get("municipio");
const requestedCommunity = initialParams.get("comunidade");
const requestedRecord = initialParams.get("registro");
if (requestedMunicipality && [...filters.municipality.options].some(o=>o.value===requestedMunicipality)) filters.municipality.value=requestedMunicipality;
if (requestedCommunity && [...filters.community.options].some(o=>o.value===requestedCommunity)) filters.community.value=requestedCommunity;
if (requestedRecord) location.hash=encodeURIComponent(requestedRecord);
function make(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined&&text!==null)n.textContent=text;return n;}
function addLink(parent,href,label,cls=""){const a=document.createElement("a");a.href=href;a.textContent=label;if(cls)a.className=cls;a.target="_blank";a.rel="noopener noreferrer";parent.append(a);return a;}
function addField(parent,label,value){if(value===null||value===undefined||value===""||(Array.isArray(value)&&!value.length))return;const row=make("div","audiovisual-detail-row");row.append(make("dt","",label),make("dd","",Array.isArray(value)?value.join(", "):String(value)));parent.append(row);}
function selectedRecords(){const s=Object.fromEntries(Object.entries(filters).map(([k,n])=>[k,n.value]));return AUDIOVISUAL_RECORDS.filter(x=>(!s.municipality||x.municipality===s.municipality)&&(!s.community||x.community===s.community)&&(!s.type||x.format===s.type)&&(!s.year||String(x.year)===s.year)&&(!s.theme||x.themes.includes(s.theme)));}
function renderTechnicalSpecification(item){
 const panel=make("section","audiovisual-technical-specification");panel.id="technical-"+item.id;panel.setAttribute("aria-label","Especificação técnica de "+item.title);
 const heading=make("div","audiovisual-technical-heading");heading.append(make("span","section-kicker","FICHA INDIVIDUAL"),make("h4","","Especificação técnica"));panel.append(heading);
 const metadata=make("dl","audiovisual-detail-list");
 [["Comunidade",item.community],["Município",item.municipality+" (PE)"],["Localidade",item.locality],["Ano do registro/produção",item.year],["Publicação no YouTube",item.publicationDate],["Formato",item.format],["Duração",item.duration],["Produção",item.production],["Canal",item.channel],["Reportagem, produção e direção",item.reportingProductionDirection],["Produção e registro escrito",item.writtenProduction],["Apoio",item.support],["Fonte/crédito informado",item.sourceCredit],["Direção",item.direction],["Produção executiva",item.executiveProduction],["Coordenação",item.coordination],["Direção de fotografia",item.photography],["Responsável pelas imagens e entrevistas",item.responsibleForImages],["Participantes identificados",item.participants],["Acervo",item.archive],["Financiamento",item.funding],["Créditos adicionais",item.individualCredits]].forEach(([label,value])=>addField(metadata,label,value));
 panel.append(metadata);
 if(item.pedagogy){const p=make("div","audiovisual-pedagogy");p.append(make("strong","","Conexão pedagógica"),make("p","",item.pedagogy));panel.append(p);}
 if(item.qrCode){const qrSection=make("div","audiovisual-qr-section");qrSection.append(make("h4","","QR Code para o e-book"),make("p","","Aponte a câmera do celular para acessar a reportagem original no YouTube."));const qr=document.createElement("img");qr.className="audiovisual-qr-code";qr.src="https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data="+encodeURIComponent(item.url);qr.alt="QR Code que direciona à reportagem original";qr.loading="lazy";qrSection.append(qr);addLink(qrSection,item.url,"Abrir reportagem original","audiovisual-qr-link");panel.append(qrSection);}
 const ref=make("p","audiovisual-reference");ref.append(make("strong","","Referência audiovisual: "),document.createTextNode(item.reference));panel.append(ref);return panel;
}
// Os vídeos ficam no YouTube. Sem internet, o espaço do vídeo explica essa limitação.
function fillPlayer(player,item){
 player.replaceChildren();player.dataset.videoId=item.videoId;
 if(window.atlasSemInternet?.()){
  const notice=make("div","video-sem-internet");
  notice.append(make("strong","","Este vídeo precisa de internet"),make("p","","Ele fica no YouTube e não é guardado no aparelho. A descrição e a ficha técnica continuam disponíveis aqui. Quando a conexão voltar, o vídeo aparece neste espaço."));
  player.append(notice);return;
 }
 const iframe=document.createElement("iframe");
 iframe.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(item.videoId)+"?rel=0";iframe.title="Player oficial do YouTube: "+item.title;iframe.loading="lazy";iframe.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";iframe.referrerPolicy="strict-origin-when-cross-origin";iframe.allowFullscreen=true;player.append(iframe);
}
function renderActive(){
 const item=visibleRecords[activeIndex];results.replaceChildren();
 if(!item){results.append(make("div","audiovisual-empty","Nenhuma produção corresponde aos filtros selecionados."));return;}
 const card=make("article","audiovisual-card");card.id="card-"+item.id;
 const media=make("div","audiovisual-media audiovisual-media-player"),player=make("div","audiovisual-player");
 fillPlayer(player,item);media.append(player);
 const body=make("div","audiovisual-card-body");body.append(make("span","record-status",item.status||"Registro catalogado"),make("h3","",item.title),make("p","audiovisual-community",item.community+" · "+item.municipality+" — "+item.state));
 const meta=make("div","audiovisual-meta");[item.format,"Registro: "+item.year,item.duration,item.publicationDate].filter(Boolean).forEach(v=>meta.append(make("span","",v)));body.append(meta,make("p","",item.description));
 const actions=make("div","audiovisual-actions audiovisual-card-actions"),toggle=make("button","audiovisual-button secondary",technicalOpen?"Ocultar especificação técnica":"Mostrar especificação técnica");toggle.type="button";toggle.setAttribute("aria-expanded",String(technicalOpen));toggle.setAttribute("aria-controls","technical-"+item.id);toggle.addEventListener("click",()=>{technicalOpen=!technicalOpen;toggle.textContent=technicalOpen?"Ocultar especificação técnica":"Mostrar especificação técnica";toggle.setAttribute("aria-expanded",String(technicalOpen));const existing=document.getElementById("technical-"+item.id);if(technicalOpen&&!existing){const spec=renderTechnicalSpecification(item);card.after(spec);spec.scrollIntoView({behavior:"smooth",block:"nearest"});}else if(!technicalOpen&&existing){existing.remove();}});actions.append(toggle);addLink(actions,item.url,"Abrir no YouTube ↗","audiovisual-button");body.append(actions);card.append(media,body);
 const nav=make("div","audiovisual-carousel-navigation"),prev=make("button","audiovisual-arrow","‹"),position=make("span","audiovisual-position",String(activeIndex+1).padStart(2,"0")+" / "+String(visibleRecords.length).padStart(2,"0")),next=make("button","audiovisual-arrow","›");
 prev.type=next.type="button";prev.setAttribute("aria-label","Produção anterior");next.setAttribute("aria-label","Próxima produção");prev.disabled=next.disabled=visibleRecords.length<2;
 prev.addEventListener("click",()=>{activeIndex=(activeIndex-1+visibleRecords.length)%visibleRecords.length;technicalOpen=false;renderActive();});next.addEventListener("click",()=>{activeIndex=(activeIndex+1)%visibleRecords.length;technicalOpen=false;renderActive();});nav.append(prev,position,next);
 results.append(card);if(technicalOpen)results.append(renderTechnicalSpecification(item));const footer=make("div","audiovisual-carousel-footer");footer.append(make("span","audiovisual-position-label","PRODUÇÕES E REGISTROS"),nav);results.append(footer);
 if(history.replaceState)history.replaceState(null,"","#"+item.id);
}
function render(){const previousId=visibleRecords[activeIndex]?.id;visibleRecords=selectedRecords();const hashId=decodeURIComponent(location.hash.slice(1));const hi=visibleRecords.findIndex(x=>x.id===hashId),pi=visibleRecords.findIndex(x=>x.id===previousId);activeIndex=hi>=0?hi:(pi>=0?pi:0);technicalOpen=false;count.textContent=visibleRecords.length+" "+(visibleRecords.length===1?"produção":"produções");renderActive();}
Object.values(filters).forEach(s=>s.addEventListener("change",render));
document.getElementById("clear-audiovisual-filters").addEventListener("click",()=>{Object.values(filters).forEach(s=>s.value="");render();});
document.addEventListener("atlas:conexao",()=>{const player=results.querySelector(".audiovisual-player"),item=visibleRecords[activeIndex];if(player&&item)fillPlayer(player,item);});
window.addEventListener("hashchange",()=>{const i=visibleRecords.findIndex(x=>x.id===decodeURIComponent(location.hash.slice(1)));if(i>=0){activeIndex=i;technicalOpen=false;renderActive();}});
render();
