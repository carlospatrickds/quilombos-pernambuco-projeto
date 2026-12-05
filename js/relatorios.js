import { POPULATION_TOTAL_2022, POPULATION_SOURCE_2022 } from '../data/populacao-municipal-censo-2022.js';
import { QUILOMBOLA_2022, QUILOMBOLA_SOURCE_2022 } from '../data/populacao-quilombola-censo-2022.js';
import { QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY, QUILOMBOLA_LOCALITIES_SOURCE } from '../data/localidades-quilombolas-municipais-censo-2022.js';
import { FCP_MATCHES_BY_IBGE_COMMUNITY, FCP_MATCHES_SOURCE } from '../data/certificacoes-fcp-cruzamento-pernambuco-2025.js';
import { MUNICIPAL_ARCHIVES } from './data.js';

const $ = selector => document.querySelector(selector);
const fmt = value => value === null || value === undefined ? 'Não disponível na base consultada' : Number(value).toLocaleString('pt-BR');
const pct = (a,b) => Number.isFinite(a) && Number.isFinite(b) && b > 0 ? (a/b*100).toLocaleString('pt-BR',{maximumFractionDigits:2})+'%' : 'Não calculável';
const params = new URLSearchParams(location.search);
const select = $('#municipality-select');
const report = $('#report-output');
const status = $('#report-status');

Object.entries(POPULATION_TOTAL_2022).sort((a,b)=>a[1].name.localeCompare(b[1].name,'pt-BR')).forEach(([code,row])=>{
 const option=document.createElement('option');option.value=code;option.textContent=row.name+' · '+code;select.append(option);
});
if(params.get('codigo') && POPULATION_TOTAL_2022[params.get('codigo')]) select.value=params.get('codigo');

function esc(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function generate(){
 const code=select.value;
 const row=POPULATION_TOTAL_2022[code];
 if(!row){status.textContent='Selecione um município para gerar o relatório.';report.hidden=true;return;}
 const quil=QUILOMBOLA_2022[code]||null;
 const total=quil?.[0]??null, inside=quil?.[1]??null, outside=quil?.[2]??null;
 const local=QUILOMBOLA_LOCALITIES_BY_MUNICIPALITY[code]||null;
 const fcpRows=local?.communities?.map(item=>({community:item,...(FCP_MATCHES_BY_IBGE_COMMUNITY[code+':'+item.id]||{})}))||[];
 const archives=MUNICIPAL_ARCHIVES[code]||[];
 const communityRows=fcpRows.map(item=>{
   const status=item.status==='CERTIFICADA'?'Certificada na correspondência da base FCP':item.linkType==='MISTO'?'Vínculo misto — requer leitura individual':item.linkType==='NOMINAL_MANUAL'?'Vínculo nominal manual — não equivale à correspondência exata':item.linkType==='VINCULO_NOMINAL_MANUAL'?'Vínculo nominal manual — situação não inferida':item.linkType==='EXATA_PROCESSO'?'Correspondência exata por processo — situação não identificada':'Sem correspondência localizada nesta base de cruzamento';
   return '<tr><td>'+esc(item.community.name)+'</td><td>'+fmt(item.community.localities)+'</td><td>'+esc(status)+'</td><td>'+esc(item.processes||'—')+'</td></tr>';
 }).join('');
 const archiveRows=archives.map(item=>'<li><strong>'+esc(item.title)+'</strong> — '+esc(item.author||'Autoria não informada')+'. '+esc(item.date||'Data não informada')+'. <a href="'+esc(item.sourceUrl||item.url||'#')+'">Fonte/registro</a>. '+esc(item.license||'Condição de uso não informada')+'.</li>').join('');
 const caveats=[];
 if(!quil)caveats.push('A base municipal da tabela 9578 não apresenta registro para este município. Isso não permite concluir ausência de população ou comunidades quilombolas.');
 if(quil && (inside===null||outside===null))caveats.push('A tabela do IBGE contém dado inibido (X) para pelo menos um dos recortes de localização; o relatório preserva essa indisponibilidade.');
 if(!local)caveats.push('A Tabela de Resultado 2 de Localidades Quilombolas não apresenta registro nominal para este município. A ausência de registro não comprova inexistência de comunidade.');
 caveats.push('As denominações reproduzem os registros censitários de 2022; não constituem cadastro administrativo atualizado nem substituem a autodeclaração e a identificação comunitária.');
 caveats.push('A correspondência com a Fundação Cultural Palmares é um cruzamento cadastral com posição em 14/04/2025. Ausência de vínculo não significa ausência de certificação; vínculo nominal/manual ou misto não deve ser tratado como correspondência exata por processo.');
 report.dataset.csv= [
  ['Indicador','Valor','Fonte/observação'],
  ['Município',row.name,'Código IBGE '+code],
  ['População residente',row.populationTotal,'Censo 2022 · SIDRA 4709'],
  ['População quilombola',total??'Não disponível','Censo 2022 · SIDRA 9578'],
  ['Em territórios oficialmente delimitados',inside??'Não disponível','Censo 2022 · SIDRA 9578'],
  ['Fora de territórios oficialmente delimitados',outside??'Não disponível','Censo 2022 · SIDRA 9578'],
  ['Participação quilombola',pct(total,row.populationTotal),'Cálculo: população quilombola/população residente'],
  ['Comunidades declaradas',local?.communitiesDeclared??'Sem registro na tabela','IBGE · Localidades Quilombolas 2022'],
  ['Localidades quilombolas',local?.localities??'Sem registro na tabela','IBGE · Localidades Quilombolas 2022']
 ].map(line=>line.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\n');
 report.innerHTML='<div class="report-paper"><header class="paper-header"><span>ATLAS TERRITORIAL DE QUILOMBOS DE PERNAMBUCO</span><small>RELATÓRIO MUNICIPAL · CENSO 2022</small></header><h1>Panorama municipal</h1><h2>'+esc(row.name)+' (PE)</h2><p class="paper-meta">Código IBGE: '+code+' · Gerado em '+new Date().toLocaleDateString('pt-BR')+'</p><section><h3>1. Indicadores demográficos</h3><div class="paper-kpis"><div><small>População residente</small><strong>'+fmt(row.populationTotal)+'</strong><span>Censo 2022</span></div><div><small>População quilombola</small><strong>'+fmt(total)+'</strong><span>'+pct(total,row.populationTotal)+' da população municipal</span></div><div><small>Em territórios oficialmente delimitados</small><strong>'+fmt(inside)+'</strong><span>Localização do domicílio</span></div><div><small>Fora de territórios oficialmente delimitados</small><strong>'+fmt(outside)+'</strong><span>Localização do domicílio</span></div></div></section><section><h3>2. Localidades e comunidades declaradas</h3><p>O Censo Demográfico 2022 registrou '+(local?fmt(local.communitiesDeclared)+' comunidades declaradas associadas a '+fmt(local.localities)+' localidades quilombolas neste município.':'nenhum registro nominal na Tabela de Resultado 2 para este município.')+'</p>'+(local?'<table><thead><tr><th>Denominação declarada</th><th>Localidades</th><th>Vínculo territorial informado</th></tr></thead><tbody>'+local.communities.map(item=>'<tr><td>'+esc(item.name)+'</td><td>'+fmt(item.localities)+'</td><td>'+(item.territories?.length?esc(item.territories.join(', ')):'Não informado no registro consultado')+'</td></tr>').join('')+'</tbody></table>':'')+'</section><section><h3>3. Cruzamento cadastral com a Fundação Cultural Palmares</h3><p>O quadro abaixo apresenta o resultado do cruzamento disponível para os identificadores das comunidades listadas. A classificação do vínculo é preservada para evitar equivalências indevidas.</p>'+(communityRows?'<table><thead><tr><th>Denominação IBGE</th><th>Localidades</th><th>Resultado do cruzamento</th><th>Processo FCP</th></tr></thead><tbody>'+communityRows+'</tbody></table>':'<p>Não há comunidades nominais nesta tabela para apresentar o cruzamento neste relatório.</p>')+'</section><section><h3>4. Registros documentais disponíveis no Atlas</h3>'+(archiveRows?'<ul>'+archiveRows+'</ul>':'<p>Não há registros documentais cadastrados na camada municipal do Atlas para este município. Consulte também as bibliotecas visual, documental e audiovisual.</p>')+'</section><section><h3>5. Leitura dos dados e limites</h3><ul>'+caveats.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul></section><section><h3>6. Fontes e referências</h3><ul><li>'+esc(POPULATION_SOURCE_2022.institution)+'. '+esc(POPULATION_SOURCE_2022.survey)+', tabela '+esc(POPULATION_SOURCE_2022.table)+', variável '+esc(POPULATION_SOURCE_2022.variable)+'. Consulta: 24/11/2026. <a href="'+POPULATION_SOURCE_2022.url+'">Fonte</a>.</li><li>IBGE. Censo Demográfico 2022, SIDRA, tabela 9578. '+esc(QUILOMBOLA_SOURCE_2022)+'</li><li>'+esc(QUILOMBOLA_LOCALITIES_SOURCE.title)+'. '+esc(QUILOMBOLA_LOCALITIES_SOURCE.table)+'. <a href="'+QUILOMBOLA_LOCALITIES_SOURCE.url+'">Fonte</a>.</li><li>Fundação Cultural Palmares. Relações de certificações e situações processuais; posição de '+esc(FCP_MATCHES_SOURCE.snapshot)+'. <a href="'+FCP_MATCHES_SOURCE.url+'">Dados abertos</a>.</li></ul></section><footer class="paper-footer">Documento de apoio à análise territorial. Produto educacional acadêmico, não oficial. Os dados e as classificações devem ser interpretados conforme as fontes e ressalvas indicadas.</footer></div>';
 report.hidden=false;status.textContent='Relatório municipal gerado com os dados disponíveis no Atlas. Revise as fontes e ressalvas antes de utilizar ou divulgar.';
}
$('#generate-report').addEventListener('click',generate);
$('#print-report').addEventListener('click',()=>{if(report.hidden)generate();if(!report.hidden)window.print();});
$('#export-report').addEventListener('click',()=>{if(report.hidden)generate();if(report.hidden)return;const blob=new Blob(['\ufeff'+report.dataset.csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='relatorio-municipal-'+select.value+'.csv';a.click();URL.revokeObjectURL(url);});
if(select.value)generate();
