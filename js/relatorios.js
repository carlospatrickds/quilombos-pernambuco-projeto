import { POPULATION_TOTAL_2022, POPULATION_SOURCE_2022 } from '../data/populacao-municipal-censo-2022.js';
import { QUILOMBOLA_2022, QUILOMBOLA_SOURCE_2022 } from '../data/populacao-quilombola-censo-2022.js';
import { QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY, QUILOMBOLA_LOCALITIES_SOURCE } from '../data/localidades-quilombolas-municipais-censo-2022.js';
import { FCP_MATCHES_BY_IBGE_COMMUNITY, FCP_MATCHES_SOURCE } from '../data/certificacoes-fcp-cruzamento-pernambuco-2025.js';
import { MUNICIPAL_ARCHIVES } from './data.js?v=v251';
import { AUDIOVISUAL_RECORDS } from '../data/biblioteca-audiovisual.js?v=v251';
import { COMMUNITY_HISTORIES } from '../data/historias-comunidades.js?v=v251';

const $ = selector => document.querySelector(selector);
const fmt = value => value === null || value === undefined ? 'Não disponível na base consultada' : Number(value).toLocaleString('pt-BR');
const pct = (a,b) => Number.isFinite(a) && Number.isFinite(b) && b > 0 ? (a/b*100).toLocaleString('pt-BR',{maximumFractionDigits:2})+'%' : 'Não calculável';
const params = new URLSearchParams(location.search);
const select = $('#municipality-select');
const report = $('#report-output');
const status = $('#report-status');
const communitySearch = $('#community-search');
const communityList = $('#community-list');
const selectedCommunities = new Set();
let reportMode = 'municipal';
let currentCSV = '';

Object.entries(POPULATION_TOTAL_2022).sort((a,b)=>a[1].name.localeCompare(b[1].name,'pt-BR')).forEach(([code,row])=>{
 const option=document.createElement('option');option.value=code;option.textContent=row.name+' · '+code;select.append(option);
});
if(params.get('codigo') && POPULATION_TOTAL_2022[params.get('codigo')]) select.value=params.get('codigo');

function esc(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function norm(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleUpperCase('pt-BR').replace(/[^A-Z0-9]+/g,' ').trim();}
function allCommunities(){
 const rows=[];
 Object.entries(QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY).forEach(([code,local])=>{
  const municipality=POPULATION_TOTAL_2022[code]?.name||local.municipality||'Município não identificado';
  (local.communities||[]).forEach(item=>rows.push({key:code+':'+item.id,code,municipality,...item,source:'IBGE Censo 2022'}));
 });
 AUDIOVISUAL_RECORDS.forEach(record=>{
  const key=norm(record.community);
  if(!rows.some(item=>norm(item.name)===key))rows.push({key:'AUDIO:'+key,code:record.municipalityCode||null,municipality:record.municipality,name:record.community,id:null,localities:null,territories:[],source:'Biblioteca Audiovisual do Atlas'});
 });
 return rows.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')||a.municipality.localeCompare(b.municipality,'pt-BR'));
}
const communityCatalog=allCommunities();
function renderCommunityPicker(){
 const query=norm(communitySearch.value);
 const visible=communityCatalog.filter(item=>!query||norm(item.name+' '+item.municipality).includes(query));
 communityList.innerHTML=visible.map(item=>'<label class="community-option"><input type="checkbox" data-community="'+esc(item.key)+'" '+(selectedCommunities.has(item.key)?'checked':'')+'><span><strong>'+esc(item.name)+'</strong><small>'+esc(item.municipality)+' · '+fmt(item.localities)+' localidade(s)</small></span></label>').join('')||'<p class="empty-community-list">Nenhuma comunidade encontrada na base nominal do IBGE consultada.</p>';
 communityList.querySelectorAll('input[data-community]').forEach(input=>input.addEventListener('change',()=>{
  if(input.checked)selectedCommunities.add(input.dataset.community);else selectedCommunities.delete(input.dataset.community);
  updateSelectionCount();
 }));
 updateSelectionCount();
}
function updateSelectionCount(){
 const n=selectedCommunities.size;
 $('#community-selection-count').textContent=n+' comunidade(s) selecionada(s).';
}
renderCommunityPicker();
communitySearch.addEventListener('input',renderCommunityPicker);
document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{
 reportMode=button.dataset.mode;
 document.querySelectorAll('[data-mode]').forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active));});
 $('#municipal-config').hidden=reportMode!=='municipal';
 $('#community-config').hidden=reportMode!=='communities';
 report.hidden=true;
 status.textContent=reportMode==='municipal'?'Selecione um município e gere o relatório.':'Selecione uma ou mais comunidades e gere o relatório.';
}));


const VISUAL_COMMUNITY_CATALOG = [
 {name:"Castainho",municipality:"Garanhuns",photos:1,href:"biblioteca.html#foto-casa-farinha-castainho"},
 {name:"Lambedor",municipality:"Lagoa Grande",photos:3,href:"biblioteca.html#fotos-comunidade-lambedor"},
 {name:"Nação Xambá",municipality:"Olinda",photos:6,href:"biblioteca.html#foto-fachada-museu-mae-biu"},
 {name:"Riacho dos Porcos",municipality:"Sertânia",photos:1,href:"biblioteca.html#foto-riacho-dos-porcos"}
];
// Há comunidades com o mesmo nome em municípios diferentes: a chave usa os dois.
const placeKey=(name,municipality)=>norm(name)+'|'+norm(municipality);
const visualByCommunity=new Map(VISUAL_COMMUNITY_CATALOG.map(x=>[placeKey(x.name,x.municipality),x]));
const audiovisualByCommunity=new Map();
AUDIOVISUAL_RECORDS.forEach(record=>{const key=placeKey(record.community,record.municipality);if(!audiovisualByCommunity.has(key))audiovisualByCommunity.set(key,[]);audiovisualByCommunity.get(key).push(record);});
const availabilitySearch=$('#availability-search');
const availabilityContainer=$('#community-availability');
function availabilityCatalog(){
 const names=new Map();
 communityCatalog.forEach(item=>{const key=placeKey(item.name,item.municipality);if(!names.has(key))names.set(key,{name:item.name,municipality:item.municipality,code:item.code,id:item.id});});
 VISUAL_COMMUNITY_CATALOG.forEach(item=>{const key=placeKey(item.name,item.municipality);if(!names.has(key))names.set(key,{name:item.name,municipality:item.municipality});});
 AUDIOVISUAL_RECORDS.forEach(item=>{const key=placeKey(item.community,item.municipality);if(!names.has(key))names.set(key,{name:item.community,municipality:item.municipality});});
 return [...names.values()].sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
}
const availabilityRows=availabilityCatalog();
function renderAvailability(){
 const query=norm(availabilitySearch.value);
 const rows=availabilityRows.filter(item=>!query||norm(item.name+' '+item.municipality).includes(query));
 $('#availability-total').textContent=availabilityRows.length+' denominações catalogadas';
 availabilityContainer.innerHTML=rows.map(item=>{
  const key=norm(item.name),place=placeKey(item.name,item.municipality),visual=visualByCommunity.get(place),videos=audiovisualByCommunity.get(place)||[];
  const municipal=(item.code&&MUNICIPAL_ARCHIVES[item.code])||[];
  const docs=municipal.filter(x=>x.type!=='photograph'&&(x.communityName||x.communityGroup)).filter(x=>{const label=norm(x.communityName||x.communityGroup);return label===key||label.includes(key)||key.includes(label);});
  const ebookHistory=COMMUNITY_HISTORIES[item.code];
  const historical=Boolean(ebookHistory&&norm(ebookHistory.community).includes(key))||videos.length>0||docs.some(x=>x.description||x.panelReference);
  const visualLabel=visual?'Fotografias: '+visual.photos:'Fotografias: sem registro cadastrado';
  const videoLabel='Audiovisual: '+(videos.length?videos.length+' registro(s)':'sem registro cadastrado');
  const docLabel='Documentos: '+(docs.length?docs.length+' registro(s)':'sem registro específico cadastrado');
  const histLabel='Informações históricas/contextuais: '+(historical?'descrição ou registro associado':'sem registro específico cadastrado');
  const links=[visual?'<a href="'+visual.href+'">Abrir biblioteca visual</a>':'',videos.length?'<a href="biblioteca-audiovisual.html">Abrir biblioteca audiovisual</a>':'',docs.length?'<a href="biblioteca-documental.html">Consultar biblioteca documental</a>':''].filter(Boolean).join(' · ');
  return '<article class="availability-item"><div><h4>'+esc(item.name)+'</h4><p>'+esc(item.municipality)+' · Pernambuco</p></div><div class="availability-badges"><span class="availability-badge '+(visual?'available':'none')+'">'+esc(visualLabel)+'</span><span class="availability-badge '+(videos.length?'available':'none')+'">'+esc(videoLabel)+'</span><span class="availability-badge '+(docs.length?'available':'none')+'">'+esc(docLabel)+'</span><span class="availability-badge '+(historical?'available':'none')+'">'+esc(histLabel)+'</span>'+(links?'<div>'+links+'</div>':'')+'</div></article>';
 }).join('')||'<p class="empty-community-list">Nenhuma comunidade encontrada no catálogo de disponibilidade.</p>';
}
renderAvailability();
availabilitySearch.addEventListener('input',renderAvailability);
document.querySelectorAll('[data-community-search]').forEach(button=>button.addEventListener('click',()=>{$('#community-search').value=button.dataset.communitySearch;renderCommunityPicker();communitySearch.focus();}));

function sourceList(){
 return '<section><h3>Fontes e referências</h3><ul><li>'+esc(POPULATION_SOURCE_2022.institution)+'. '+esc(POPULATION_SOURCE_2022.survey)+', tabela '+esc(POPULATION_SOURCE_2022.table)+', variável '+esc(POPULATION_SOURCE_2022.variable)+'. <a href="'+esc(POPULATION_SOURCE_2022.url)+'">Fonte</a>.</li><li>IBGE. Censo Demográfico 2022, SIDRA, tabela 9578. '+esc(QUILOMBOLA_SOURCE_2022)+'</li><li>'+esc(QUILOMBOLA_LOCALITIES_SOURCE.title)+'. '+esc(QUILOMBOLA_LOCALITIES_SOURCE.table)+'. <a href="'+esc(QUILOMBOLA_LOCALITIES_SOURCE.url)+'">Fonte</a>.</li><li>Fundação Cultural Palmares. Base de cruzamento; posição de '+esc(FCP_MATCHES_SOURCE.snapshot)+'. <a href="'+esc(FCP_MATCHES_SOURCE.url)+'">Dados abertos</a>.</li></ul></section>';
}
function municipalMetrics(code){
 const row=POPULATION_TOTAL_2022[code], quil=QUILOMBOLA_2022[code]||null, local=QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY[code]||null;
 return {row,quil,total:quil?.[0]??null,inside:quil?.[1]??null,outside:quil?.[2]??null,local};
}
function archivesForCommunity(item){
 const archives=MUNICIPAL_ARCHIVES[item.code]||[];
 const target=norm(item.name);
 return archives.filter(entry=>{
  const labels=[entry.communityName,entry.communityGroup].filter(Boolean).map(norm);
  return labels.some(label=>label===target||label.includes(target)||target.includes(label));
 });
}
function fcpStatus(match){
 if(!match||!match.linkType)return 'Sem correspondência localizada nesta base de cruzamento';
 if(match.linkType==='MISTO')return 'Vínculo misto — requer leitura individual';
 if(match.linkType==='NOMINAL_MANUAL'||match.linkType==='VINCULO_NOMINAL_MANUAL')return 'Vínculo nominal manual — não equivale à correspondência exata';
 if(match.linkType==='EXATA_PROCESSO')return match.status==='CERTIFICADA'?'Correspondência exata por processo — certificada na base consultada':'Correspondência exata por processo — situação não identificada';
 return 'Vínculo registrado: '+match.linkType;
}
function generateMunicipal(){
 const code=select.value, m=municipalMetrics(code);
 if(!m.row){status.textContent='Selecione um município para gerar o relatório.';report.hidden=true;return;}
 const {row,total,inside,outside,local}=m;
 const fcpRows=(local?.communities||[]).map(item=>({community:item,match:FCP_MATCHES_BY_IBGE_COMMUNITY[code+':'+item.id]||null}));
 const archives=MUNICIPAL_ARCHIVES[code]||[];
 const caveats=[];
 if(!m.quil)caveats.push('A base municipal da tabela 9578 não apresenta registro para este município. Isso não permite concluir ausência de população ou comunidades quilombolas.');
 if(m.quil&&(inside===null||outside===null))caveats.push('A tabela do IBGE contém dado inibido (X) para pelo menos um dos recortes de localização; a indisponibilidade foi preservada.');
 if(!local)caveats.push('A Tabela de Resultado 2 de Localidades Quilombolas não apresenta registro nominal para este município. A ausência de registro não comprova inexistência de comunidade.');
 caveats.push('As denominações reproduzem registros censitários de 2022; não constituem cadastro administrativo atualizado.');
 caveats.push('O cruzamento FCP tem posição de '+FCP_MATCHES_SOURCE.snapshot+'. Ausência de vínculo não significa ausência de certificação; vínculos nominais/manuais ou mistos não equivalem a correspondência exata por processo.');
 const csv=[['Tipo','Município','Código IBGE','Comunidade','Indicador','Valor','Fonte/observação'],
 ['Municipal',row.name,code,'','População residente',row.populationTotal,'IBGE Censo 2022 · SIDRA 4709'],
 ['Municipal',row.name,code,'','População quilombola',total??'Não disponível','IBGE Censo 2022 · SIDRA 9578'],
 ['Municipal',row.name,code,'','Em territórios oficialmente delimitados',inside??'Não disponível','IBGE Censo 2022 · SIDRA 9578'],
 ['Municipal',row.name,code,'','Fora de territórios oficialmente delimitados',outside??'Não disponível','IBGE Censo 2022 · SIDRA 9578']];
 (local?.communities||[]).forEach(item=>csv.push(['Comunidade',row.name,code,item.name,'Localidades',item.localities,'IBGE Censo 2022 · Tabela de Resultado 2']));
 currentCSV=csv.map(line=>line.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');
 const communityRows=fcpRows.map(({community,match})=>'<tr><td>'+esc(community.name)+'</td><td>'+fmt(community.localities)+'</td><td>'+esc(fcpStatus(match))+'</td><td>'+esc(match?.processes||'—')+'</td></tr>').join('');
 const archiveRows=archives.map(item=>'<li><strong>'+esc(item.title)+'</strong> — '+esc(item.author||'Autoria não informada')+'. '+esc(item.date||'Data não informada')+'. <a href="'+esc(item.sourceUrl||item.url||'#')+'">Fonte/registro</a>. '+esc(item.license||'Condição de uso não informada')+'.</li>').join('');
 report.innerHTML='<article class="report-paper"><header class="paper-header"><span>ATLAS TERRITORIAL DE QUILOMBOLAS EM PERNAMBUCO</span><small>RELATÓRIO MUNICIPAL · CENSO 2022</small></header><h1>Panorama municipal</h1><h2>'+esc(row.name)+' (PE)</h2><p class="paper-meta">Código IBGE: '+code+' · Gerado em '+new Date().toLocaleDateString('pt-BR')+'</p><section><h3>1. Indicadores demográficos</h3><div class="paper-kpis"><div><small>População residente</small><strong>'+fmt(row.populationTotal)+'</strong><span>Censo 2022</span></div><div><small>População quilombola</small><strong>'+fmt(total)+'</strong><span>'+pct(total,row.populationTotal)+' da população municipal</span></div><div><small>Em territórios oficialmente delimitados</small><strong>'+fmt(inside)+'</strong><span>Localização do domicílio</span></div><div><small>Fora de territórios oficialmente delimitados</small><strong>'+fmt(outside)+'</strong><span>Localização do domicílio</span></div></div></section><section><h3>2. Localidades e comunidades declaradas</h3><p>O Censo Demográfico 2022 registrou '+(local?fmt(local.communitiesDeclared)+' comunidades declaradas associadas a '+fmt(local.localities)+' localidades quilombolas neste município.':'nenhum registro nominal na Tabela de Resultado 2 para este município.')+'</p>'+(local?'<table><thead><tr><th>Denominação declarada</th><th>Localidades</th><th>Vínculo territorial informado</th></tr></thead><tbody>'+local.communities.map(item=>'<tr><td>'+esc(item.name)+'</td><td>'+fmt(item.localities)+'</td><td>'+(item.territories?.length?esc(item.territories.join(', ')):'Não informado no registro consultado')+'</td></tr>').join('')+'</tbody></table>':'')+'</section><section><h3>3. Cruzamento cadastral com a Fundação Cultural Palmares</h3><table><thead><tr><th>Denominação IBGE</th><th>Localidades</th><th>Resultado do cruzamento</th><th>Processo FCP</th></tr></thead><tbody>'+communityRows+'</tbody></table></section><section><h3>4. Registros documentais disponíveis no Atlas</h3>'+(archiveRows?'<ul>'+archiveRows+'</ul>':'<p>Não há registros documentais cadastrados na camada municipal do Atlas para este município.</p>')+'</section><section><h3>5. Leitura dos dados e limites</h3><ul>'+caveats.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>'+sourceList()+'<footer class="paper-footer">Documento de apoio à análise territorial. Produto educacional acadêmico, não oficial. Indicadores municipais não devem ser atribuídos individualmente às comunidades.</footer></article>';
 report.hidden=false;status.textContent='Relatório municipal gerado. Revise as fontes e ressalvas antes de utilizar ou divulgar.';
}
function generateCommunities(){
 const selected=communityCatalog.filter(item=>selectedCommunities.has(item.key));
 if(!selected.length){status.textContent='Selecione ao menos uma comunidade na lista.';report.hidden=true;return;}
 const codes=[...new Set(selected.map(item=>item.code))];
 const municipalityRows=codes.map(code=>{
  const m=municipalMetrics(code),row=m.row;
  if(!row)return '';
  const [total,inside,outside]=[m.total,m.inside,m.outside];
  return '<tr><td>'+esc(row.name)+'</td><td>'+fmt(row.populationTotal)+'</td><td>'+fmt(total)+'</td><td>'+fmt(inside)+'</td><td>'+fmt(outside)+'</td></tr>';
 }).join('');
 const detailRows=selected.map(item=>{
  const match=item.id?FCP_MATCHES_BY_IBGE_COMMUNITY[item.code+':'+item.id]||null:null;
  const archives=archivesForCommunity(item);
  const municipality=POPULATION_TOTAL_2022[item.code]?.name||item.municipality;
  const territorial=item.territories?.length?item.territories.join(', '):'Não informado no registro consultado';
  return '<tr><td>'+esc(item.name)+'</td><td>'+esc(municipality)+'</td><td>'+fmt(item.localities)+'</td><td>'+esc(territorial)+'</td><td>'+esc(item.id?fcpStatus(match):'Não aplicável: denominação incluída pelo acervo audiovisual, sem identificador de comunidade na Tabela de Resultado 2 consultada')+'</td><td>'+esc(match?.processes||'—')+'</td></tr>';
 }).join('');
 const archiveItems=selected.flatMap(item=>archivesForCommunity(item).map(entry=>({item,entry})));
 const archiveHTML=archiveItems.length?'<ul>'+archiveItems.map(({item,entry})=>'<li><strong>'+esc(item.name)+' — '+esc(entry.title)+'</strong>. '+esc(entry.description||'')+' Autoria: '+esc(entry.author||'não informada')+'. Data: '+esc(entry.date||'não informada')+'. Licença/condição: '+esc(entry.license||'não informada')+'. <a href="'+esc(entry.sourceUrl||entry.url||'#')+'">Consultar registro original</a>.</li>').join('')+'</ul>':'<p>Não foram localizados registros do acervo municipal vinculados nominalmente às comunidades selecionadas. Consulte as bibliotecas do Atlas.</p>';
 const csv=[['Tipo','Município','Código IBGE','Comunidade','Indicador','Valor','Fonte/observação']];
 selected.forEach(item=>{
  const m=municipalMetrics(item.code),match=FCP_MATCHES_BY_IBGE_COMMUNITY[item.code+':'+item.id]||null;
  csv.push(['Comunidade',item.municipality,item.code,item.name,'Localidades',item.localities,'IBGE Censo 2022 · Tabela de Resultado 2']);
  csv.push(['Comunidade',item.municipality,item.code||'',item.name,'Vínculo FCP',item.id?fcpStatus(match):'Não aplicável: sem identificador IBGE de comunidade nesta seleção','Cruzamento FCP · '+FCP_MATCHES_SOURCE.snapshot]);
  csv.push(['Municipal',item.municipality,item.code,item.name,'População residente',m.row?.populationTotal??'Não disponível','IBGE Censo 2022 · SIDRA 4709']);
  csv.push(['Municipal',item.municipality,item.code,item.name,'População quilombola',m.total??'Não disponível','IBGE Censo 2022 · SIDRA 9578']);
 });
 currentCSV=csv.map(line=>line.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');
 const caveats='<ul><li>Os nomes e quantitativos de localidades reproduzem a Tabela de Resultado 2 do Censo 2022; não constituem cadastro administrativo atualizado.</li><li>Os indicadores demográficos são apresentados no nível municipal. As bases consultadas não fornecem, neste relatório, população individual para cada comunidade selecionada.</li><li>O resultado FCP é um cruzamento cadastral por identificador IBGE de comunidade, com posição em '+esc(FCP_MATCHES_SOURCE.snapshot)+'. Vínculos nominais/manuais ou mistos não equivalem a correspondência exata por processo.</li><li>Ausência de correspondência ou de registro documental não comprova inexistência de comunidade, certificação ou memória local.</li><li>Vínculos territoriais são apresentados somente quando preenchidos na fonte consultada; não se infere regularização ou titulação.</li></ul>';
 report.innerHTML='<article class="report-paper"><header class="paper-header"><span>ATLAS TERRITORIAL DE QUILOMBOLAS EM PERNAMBUCO</span><small>RELATÓRIO DE COMUNIDADES · CENSO 2022</small></header><h1>Comunidades selecionadas</h1><h2>'+selected.length+' comunidade(s) · '+codes.length+' município(s)</h2><p class="paper-meta">Gerado em '+new Date().toLocaleDateString('pt-BR')+' · Seleção baseada na relação nominal do IBGE</p><section><h3>1. Comunidades incluídas</h3><table><thead><tr><th>Denominação declarada</th><th>Município</th><th>Localidades</th><th>Vínculo territorial informado</th><th>Resultado do cruzamento FCP</th><th>Processo</th></tr></thead><tbody>'+detailRows+'</tbody></table></section><section><h3>2. Indicadores dos municípios relacionados</h3><p>Os dados abaixo contextualizam os municípios onde as comunidades selecionadas estão localizadas. Não representam contagens individuais de moradores das comunidades.</p><table><thead><tr><th>Município</th><th>População residente</th><th>População quilombola</th><th>Em territórios oficialmente delimitados</th><th>Fora de territórios oficialmente delimitados</th></tr></thead><tbody>'+municipalityRows+'</tbody></table></section><section><h3>3. Registros documentais vinculados</h3>'+archiveHTML+'</section><section><h3>4. Limites e critérios de interpretação</h3>'+caveats+'</section>'+sourceList()+'<footer class="paper-footer">Relatório produzido a partir das bases estruturadas do Atlas. Os indicadores demográficos são municipais; não devem ser atribuídos individualmente às comunidades.</footer></article>';
 report.hidden=false;status.textContent='Relatório de '+selected.length+' comunidade(s) gerado com dados disponíveis. Confira as fontes e os limites metodológicos.';
}
function generate(){if(reportMode==='municipal')generateMunicipal();else generateCommunities();}
async function generateRecognitionGuidePDF(){
 const popup=window.open('about:blank','_blank');
 if(!popup){status.textContent='O navegador bloqueou a janela do PDF. Permita pop-ups para este site e tente novamente.';return;}
 popup.document.open();popup.document.write('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Guia de reconhecimentos quilombolas</title><style>body{font-family:Arial,sans-serif;padding:30px;color:#292B28}p{line-height:1.65}</style></head><body><p>Preparando o guia para impressão…</p></body></html>');popup.document.close();
 try{
  const response=await fetch('reconhecimentos.html',{cache:'no-store'});
  if(!response.ok)throw new Error('Não foi possível carregar a página de reconhecimentos.');
  const source=await response.text();
  const parsed=new DOMParser().parseFromString(source,'text/html');
  const main=parsed.querySelector('.recognition-main');
  if(!main)throw new Error('O conteúdo principal da página de reconhecimentos não foi encontrado.');
  main.querySelector('.recognition-back')?.remove();
  const content=main.innerHTML;
  const base=new URL('.',location.href).href;
  popup.document.open();
  popup.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guia de reconhecimentos quilombolas — Atlas de Pernambuco</title><base href="${base}"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&display=swap" rel="stylesheet"><link rel="stylesheet" href="css/style.css"><link rel="stylesheet" href="css/reconhecimentos.css"><style>
html,body{width:100%;min-width:0;margin:0!important;padding:0!important;background:#fff!important;color:#292B28;overflow:visible!important}
*{box-sizing:border-box}
.app-shell{width:100%!important;max-width:none!important;min-height:0!important;margin:0!important;padding:0!important;background:#fff!important;background-image:none!important}
.recognition-main{display:block;width:100%!important;max-width:1000px!important;min-width:0!important;margin:0 auto!important;padding:24px!important;overflow:visible!important}
.recognition-back{display:none!important}.site-footer{margin-top:28px}
@page{size:A4 portrait;margin:14mm 13mm 16mm}
@media print{
 html,body{width:auto!important;min-width:0!important;height:auto!important;margin:0!important;padding:0!important;overflow:visible!important;background:#fff!important}
 body::before,body::after,.app-shell::before,.app-shell::after{display:none!important;content:none!important;visibility:hidden!important}
 .app-shell{display:block!important;width:auto!important;max-width:none!important;min-height:0!important;margin:0!important;padding:0!important;overflow:visible!important;background:#fff!important;background-image:none!important}
 .topbar,.site-footer,.atlas-guide,.atlas-guide *,.atlas-guide__panel,.atlas-guide__launcher,.atlas-guide__controlbar,[id*="zundara"],[class*="zundara"]{display:none!important;visibility:hidden!important}
 .recognition-main{display:block!important;width:100%!important;max-width:none!important;min-width:0!important;margin:0!important;padding:0!important;overflow:visible!important;transform:none!important;left:auto!important;right:auto!important}
 .recognition-hero{max-width:none!important;width:100%!important;margin:0 0 8mm!important}
 .recognition-cards{width:100%!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:3mm!important}
 .recognition-card{min-width:0!important;padding:5mm!important;overflow-wrap:anywhere;break-inside:avoid;page-break-inside:avoid}
 .recognition-section{width:100%!important;max-width:none!important;margin:0 0 7mm!important;padding:6mm!important;overflow:visible!important;break-inside:auto;page-break-inside:auto}
 .recognition-section-heading,h2,h3{break-after:avoid;page-break-after:avoid}
 .recognition-callout,.recognition-steps,.reading-table>div{break-inside:avoid;page-break-inside:avoid}
 .reading-table{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 .official-links{display:flex!important;flex-wrap:wrap!important}
 .official-links a{overflow-wrap:anywhere;word-break:break-word;color:#292B28}
 .recognition-sources{break-inside:auto;page-break-inside:auto}
}
</style></head><body><div class="app-shell">${content}</div><script>window.addEventListener('load',()=>setTimeout(()=>window.print(),450));</script></body></html>`);
  popup.document.close();
  status.textContent='Guia de reconhecimentos preparado. Na janela aberta, escolha “Salvar como PDF” na impressão.';
 }catch(error){popup.close();status.textContent=error.message||'Não foi possível preparar o PDF do guia.';}
}
$('#generate-recognition-pdf').addEventListener('click',generateRecognitionGuidePDF);
$('#generate-report').addEventListener('click',generate);
$('#print-report').addEventListener('click',()=>{if(report.hidden)generate();if(!report.hidden)window.print();});
$('#export-report').addEventListener('click',()=>{if(report.hidden)generate();if(report.hidden||!currentCSV)return;const blob=new Blob(['\ufeff'+currentCSV],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=(reportMode==='municipal'?'relatorio-municipal-'+select.value:'relatorio-comunidades-selecionadas')+'.csv';a.click();URL.revokeObjectURL(url);});
if(select.value)generateMunicipal();
