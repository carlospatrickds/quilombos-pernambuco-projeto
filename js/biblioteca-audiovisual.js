import { AUDIOVISUAL_RECORDS } from "../data/biblioteca-audiovisual.js";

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

function uniqueSorted(values) {
  return [...new Set(values)].sort((a,b) => String(a).localeCompare(String(b),"pt-BR",{numeric:true}));
}
function populateFilter(select, values, allLabel) {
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
  if(text!==undefined) node.textContent=text;
  return node;
}
function renderCard(item) {
  const card=make("article","audiovisual-card");
  card.dataset.recordId=item.id;
  card.id=item.id;
  const media=make("div","audiovisual-media");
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
  [item.format,item.year,item.duration,item.platform].forEach(value=>meta.append(make("span","",String(value))));
  body.append(meta,make("p","",item.description));
  const themes=make("div","audiovisual-themes");
  item.themes.forEach(theme=>themes.append(make("span","audiovisual-theme",theme)));
  body.append(themes);
  const actions=make("div","audiovisual-actions");
  const watch=document.createElement("a");
  watch.className="audiovisual-button";
  watch.href=item.url;
  watch.target="_blank";
  watch.rel="noopener noreferrer";
  watch.textContent="Assistir ao documentário ↗";
  const embed=make("button","audiovisual-button secondary","Reproduzir aqui");
  embed.type="button";
  embed.addEventListener("click",()=>{
    const existing=card.querySelector(".audiovisual-player");
    if(existing){existing.remove();embed.textContent="Reproduzir aqui";embed.setAttribute("aria-expanded","false");return;}
    const player=make("div","audiovisual-player");
    const iframe=document.createElement("iframe");
    iframe.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(item.videoId)+"?autoplay=1&rel=0";
    iframe.title="Reprodução do documentário "+item.title;
    iframe.loading="lazy";
    iframe.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.referrerPolicy="strict-origin-when-cross-origin";
    iframe.allowFullscreen=true;
    player.append(iframe);
    card.append(player);
    embed.textContent="Fechar reprodução";
    embed.setAttribute("aria-expanded","true");
  });
  embed.setAttribute("aria-expanded","false");
  actions.append(watch,embed);
  body.append(actions);
  const credit=make("div","audiovisual-credit");
  credit.append(document.createTextNode("Autoria/produção: "+item.production+". Créditos individuais: "+item.individualCredits+" "));
  credit.append(document.createTextNode("Fonte do vídeo: "));
  const source=document.createElement("a");source.href=item.sourceUrl;source.target="_blank";source.rel="noopener noreferrer";source.textContent=item.source;
  credit.append(source);
  const reference=make("p","audiovisual-reference",item.reference);
  body.append(credit,reference);
  if(item.ebook?.pedagogicalConnection){
    const pedagogy=make("div","audiovisual-pedagogy");
    pedagogy.append(make("strong","","Conexão pedagógica para o e-book"),make("p","",item.ebook.pedagogicalConnection));
    body.append(pedagogy);
  }
  card.append(media,body);
  return card;
}
function render() {
  const selected=Object.fromEntries(Object.entries(filters).map(([key,node])=>[key,node.value]));
  const matches=AUDIOVISUAL_RECORDS.filter(item=>
    (!selected.municipality||item.municipality===selected.municipality)&&
    (!selected.community||item.community===selected.community)&&
    (!selected.type||item.format===selected.type)&&
    (!selected.year||String(item.year)===selected.year)&&
    (!selected.theme||item.themes.includes(selected.theme))
  );
  results.replaceChildren();
  if(!matches.length) results.append(make("div","audiovisual-empty","Nenhuma produção corresponde aos filtros selecionados."));
  else matches.forEach(item=>results.append(renderCard(item)));
  count.textContent=matches.length+" "+(matches.length===1?"produção":"produções");
  const targetId=decodeURIComponent(window.location.hash.slice(1));
  if(targetId){
    const target=matches.find(item=>item.id===targetId);
    if(target){
      const card=results.querySelector('[data-record-id="'+CSS.escape(targetId)+'"]');
      if(card) requestAnimationFrame(()=>card.scrollIntoView({behavior:"smooth",block:"start"}));
    }
  }
}
Object.values(filters).forEach(select=>select.addEventListener("change",render));
document.getElementById("clear-audiovisual-filters").addEventListener("click",()=>{
  Object.values(filters).forEach(select=>select.value="");
  render();
});
render();
