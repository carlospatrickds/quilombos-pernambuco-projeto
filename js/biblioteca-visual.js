// Catálogo da Biblioteca Visual: filtros e navegação no padrão da Biblioteca Audiovisual.
const records=[
{id:"fotos-comunidade-lambedor",municipality:"Lagoa Grande",community:"Lambedor",type:"Fotografia de comunidade",year:"2024",themes:["Território e paisagem","Memória comunitária","Vida comunitária"]},
{id:"foto-censo-quilombola",municipality:"Brasil",community:"População quilombola",type:"Registro institucional",year:"2023",themes:["Censo Demográfico","Identificação quilombola","Pesquisa de campo"]},
{id:"foto-casa-farinha-castainho",municipality:"Garanhuns",community:"Castainho",type:"Fotografia de comunidade",year:"2008",themes:["Cultura e modos de vida","Trabalho e saberes tradicionais","Território"]},
{id:"foto-fachada-museu-mae-biu",municipality:"Olinda",community:"Nação Xambá · Portão do Gelo",type:"Fotografia de comunidade",year:"2006–2026",themes:["Quilombo urbano","Memória e patrimônio","Cultura e religiosidade","Nação Xambá"]},
{id:"foto-quilombo-catuca",municipality:"Pernambuco",community:"Quilombo de Catucá",type:"Registro histórico e cartográfico",year:"2021",themes:["História dos quilombos","Resistência","Território e cartografia"]},
{id:"symbol-sankofa",municipality:"Referência Akan",community:"Sankofa",type:"Símbolo Adinkra",year:"2022",themes:["Filosofia Akan","Ancestralidade","Memória e aprendizagem"]},
{id:"symbol-nsaa",municipality:"Referência Akan",community:"Nsaa",type:"Símbolo Adinkra",year:"2022",themes:["Filosofia Akan","Tecelagem","Autenticidade"]},
{id:"symbol-nkyinkyim",municipality:"Referência Akan",community:"Nkyinkyim",type:"Símbolo Adinkra",year:"2022",themes:["Filosofia Akan","Resistência","Dinamismo"]}
];
const cards=records.map(record=>({record,card:document.getElementById(record.id)})).filter(x=>x.card);
const filters={municipality:document.getElementById("visual-filter-municipality"),community:document.getElementById("visual-filter-community"),type:document.getElementById("visual-filter-type"),year:document.getElementById("visual-filter-year"),theme:document.getElementById("visual-filter-theme")};
const count=document.getElementById("visual-count"),position=document.getElementById("visual-position"),navigation=document.getElementById("visual-navigation");
let visible=[...cards],active=0;
const sectionOf=card=>card.closest(".library-section");
cards.forEach(({card})=>{
 const body=card.querySelector(".library-card-body");
 if(!body||body.querySelector(".visual-technical"))return;
 const technicalNodes=[...body.children].filter(node=>node.matches("dl,.record-note,.source-link"));
 if(!technicalNodes.length)return;
 const details=document.createElement("details");details.className="visual-technical";
 const summary=document.createElement("summary");summary.textContent="Mostrar especificação técnica";
 const content=document.createElement("div");content.className="visual-technical-content";
 details.append(summary,content);
 technicalNodes.forEach(node=>content.append(node));
 body.append(details);
});
function populate(select,values){[...new Set(values)].sort((a,b)=>a.localeCompare(b,"pt-BR",{numeric:true})).forEach(value=>{const option=document.createElement("option");option.value=value;option.textContent=value;select.append(option);});}
populate(filters.municipality,records.map(x=>x.municipality));
populate(filters.community,records.map(x=>x.community));
populate(filters.type,records.map(x=>x.type));
populate(filters.year,records.map(x=>x.year));
populate(filters.theme,records.flatMap(x=>x.themes));
function setActiveCard(){
 const selected=visible[active]?.card;
 document.querySelectorAll(".library-section").forEach(section=>{
  if(section.classList.contains("visual-catalog"))return;
  const entries=cards.filter(item=>sectionOf(item.card)===section);
  if(!entries.length)return;
  section.hidden=!entries.some(item=>item.card===selected);
  entries.forEach(item=>item.card.hidden=item.card!==selected);
 });
}
function updatePosition(){
 position.textContent=String(active+1).padStart(2,"0")+" / "+String(visible.length).padStart(2,"0");
 document.getElementById("visual-prev").disabled=visible.length<2;
 document.getElementById("visual-next").disabled=visible.length<2;
}
function render(){
 const previousId=visible[active]?.record.id;
 const selected=Object.fromEntries(Object.entries(filters).map(([key,element])=>[key,element.value]));
 visible=cards.filter(({record})=>
  (!selected.municipality||record.municipality===selected.municipality)&&
  (!selected.community||record.community===selected.community)&&
  (!selected.type||record.type===selected.type)&&
  (!selected.year||record.year===selected.year)&&
  (!selected.theme||record.themes.includes(selected.theme))
 );
 const previousIndex=visible.findIndex(item=>item.record.id===previousId);
 active=previousIndex>=0?previousIndex:0;
 count.textContent=visible.length+" "+(visible.length===1?"registro":"registros");
 navigation.hidden=!visible.length;
 document.getElementById("visual-empty")?.remove();
 if(!visible.length){
  const note=document.createElement("p");note.id="visual-empty";note.className="visual-empty";note.textContent="Nenhum registro corresponde aos filtros selecionados.";
  document.querySelector(".visual-catalog").append(note);
  document.querySelectorAll(".library-section").forEach(section=>{if(!section.classList.contains("visual-catalog"))section.hidden=true;});
  position.textContent="00 / 00";
  return;
 }
 setActiveCard();updatePosition();
}
Object.values(filters).forEach(element=>element.addEventListener("change",render));
document.getElementById("clear-visual-filters").addEventListener("click",()=>{Object.values(filters).forEach(element=>element.value="");render();});
document.getElementById("visual-prev").addEventListener("click",()=>{if(!visible.length)return;active=(active-1+visible.length)%visible.length;setActiveCard();updatePosition();});
document.getElementById("visual-next").addEventListener("click",()=>{if(!visible.length)return;active=(active+1)%visible.length;setActiveCard();updatePosition();});
render();
