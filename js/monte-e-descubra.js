// Monte e descubra: jogo de montar fotografias de comunidades quilombolas.
{
const Z={ap:"assets/zundara/zundara-aponta.png",fe:"assets/zundara/zundara-06-comemorando.png",ac:"assets/zundara/zundara-acena.png"};
const CC="https://creativecommons.org/licenses/",WM="https://commons.wikimedia.org/wiki/File:";
const PAL=["lista de quilombos certificados","https://www.ipatrimonio.org/wp-content/uploads/2021/01/ipatrimonio-Quilombos-certificados-2020-Fonte-Fundacao-Palmares.pdf"],INC=["títulos expedidos pelo Incra","https://www.gov.br/incra/pt-br/assuntos/governanca-fundiaria/titulos_expedidos_quilombolas.pdf"];
// Para incluir outra foto, acrescente um item aqui.
const SET=[
{id:"lambedor",name:"Lambedor",of:"do Lambedor",full:"Comunidade Quilombola Lambedor",place:"Lagoa Grande",where:"em Lagoa Grande, no Sertão de Pernambuco",img:"assets/jogos/lambedor.jpg",
story:[["Origem", "A comunidade descende de Isaac Pereira Borges, homem negro que fugiu da escravidão e se refugiou em uma ilha do rio São Francisco. Dois anos depois, ele se fixou na Fazenda Belmonte, onde formou família. Em 1911, seu descendente Félix Pereira Borges comprou a primeira propriedade no lugar onde a comunidade vive hoje."], ["Território e trabalho", "Cerca de vinte famílias vivem na Caatinga, a sete quilômetros da sede do município. A agricultura familiar depende hoje de poços artesianos. As ruínas da antiga casa de farinha lembram as farinhadas, feitas em grupo e ao som de cantigas."], ["Cultura", "O rezado e a dança de São Gonçalo são apresentados também em outras localidades. Os biscoitos de goma seguem uma receita centenária. O Lambedor foi o primeiro Ponto de Cultura reconhecido no município."], ["Reconhecimento", "Certificada em 2011. Não consta na lista de títulos do Incra de junho de 2026."]],
ask:["Que sinais da vida de hoje aparecem na foto?","Como as construções ajudam a entender o acesso à água nesse lugar?","O que uma foto feita do alto deixa de mostrar sobre quem vive ali?"],
credit:["Fotografia: Tiago Lubiana, 17 ago. 2024. ",["Wikimedia Commons",WM+"Comunidade_Quilombola_Lambedor_-_Vista_A%C3%A9rea_02.jpg"],", ",["CC BY-SA 4.0",CC+"by-sa/4.0/deed.pt_BR"],". Imagem reduzida e recortada em peças para o jogo, sob a mesma licença."],
src:[["documentário Comunidade Quilombola de Lambedor","https://www.youtube.com/watch?v=HaxCEBUkSns"],["Comissão Pró-Índio de São Paulo","https://cpisp.org.br/lambedor/"],PAL,INC]},
{id:"portao",name:"Portão do Gelo",of:"do Portão do Gelo",full:"Portão do Gelo, Nação Xambá",place:"Olinda",where:"em Olinda. Ela mostra o Museu Severina Paraíso da Silva (Mãe Biu)",img:"assets/jogos/portao.jpg",
story:[["Origem", "O território do Portão do Gelo fica na região de Peixinhos e São Benedito. Sua história está ligada à Nação Xambá, tradição religiosa de matriz africana que passou por Maceió, em Alagoas, antes de chegar a Pernambuco, por volta de 1930. A casa religiosa funcionou em outros lugares, como Campo Grande, e foi reaberta em 1950."], ["Território", "O Terreiro Santa Bárbara, Ilê Axé Oyá Meguê, é a referência central da comunidade. Ele é espaço religioso e também lugar de memória familiar, convivência e transmissão de conhecimentos."], ["Quem guarda a memória", "Severina Paraíso da Silva, a Mãe Biu; Mãe Maria de Lourdes, a Tia Lourdes; Mãe Rosinha; e Pai Ivo. Em diferentes momentos, essas lideranças mantiveram a casa e ensinaram os mais jovens."], ["Reconhecimento", "Certificada pela Fundação Cultural Palmares em 2006. Não consta na lista de títulos do Incra de junho de 2026."]],
ask:["Que objetos você reconhece na foto? O que eles contam sobre a vida da casa?","Por que uma comunidade cria o seu próprio museu?","Que objetos da sua família ajudariam a contar a sua história?"],
credit:["Fotografia: Passarinho/Prefeitura de Olinda, 20 abr. 2006. Museu Severina Paraíso da Silva (Mãe Biu), Terreiro de Xambá. ",["Flickr","https://www.flickr.com/photos/prefeituradeolinda/3617611884/"],", ",["CC BY 2.0",CC+"by/2.0/deed.pt_BR"],". Imagem sem as margens e recortada em peças para o jogo."],
src:[["entrevista com Pai Ivo de Xambá","https://www.youtube.com/watch?v=WphIGZYqQRM"],["site da Nação Xambá","https://www.xamba.com.br/his.html"],PAL,INC]},
{id:"castainho",name:"Castainho",of:"de Castainho",full:"Comunidade Quilombola Castainho",place:"Garanhuns",where:"em Garanhuns, no Agreste de Pernambuco. Ela mostra a Casa da Farinha",img:"assets/jogos/castainho.jpg",
story:[["Origem", "A memória da comunidade conta que os antepassados chegaram há mais de 300 anos, depois da destruição de Palmares. Eles seguiram caminhos próximos ao rio Mundaú e escolheram áreas altas, que lembravam a Serra da Barriga."], ["Território e trabalho", "O cultivo da mandioca atravessa gerações. Na casa de farinha, o trabalho das mulheres foi fundamental para alimentar as famílias e garantir renda nas feiras."], ["Organização e cultura", "Em 2015 surgiu o grupo Guerreiras Quilombolas do Castainho, que retomou a luta de mulheres como Marinete e Dalta. Elas defendem saúde, educação, infraestrutura e participação nas decisões. O samba e a memória das antigas parteiras também fazem parte dessa história."], ["Reconhecimento", "Certificada em 2005 e parcialmente titulada, com títulos do Incra e do governo do estado. O título estadual, entregue em 2020, foi o primeiro concedido por Pernambuco a um quilombo."]],
ask:["O que a foto mostra sobre o lugar onde fica a casa de farinha?","Que trabalhos e encontros acontecem numa casa de farinha e não aparecem na foto?","A foto é de 2008. O que pode ter mudado de lá para cá?"],
credit:["Fotografia: Alex Santos, 2008. Casa da Farinha do Quilombo Castainho. ",["Wikimedia Commons",WM+"Casa_da_Farinha.jpg"],", ",["CC BY 4.0",CC+"by/4.0/deed.pt_BR"],". Imagem com as bordas cortadas e recortada em peças para o jogo."],
src:[["documentário Guerreiras Quilombolas do Castainho","https://www.youtube.com/watch?v=MbYvdlrYGCc"],["Comissão Pró-Índio de São Paulo","https://cpisp.org.br/castainho/"],["notícia do Incra sobre o título de 2020","https://www.gov.br/incra/pt-br/assuntos/noticias/comunidade-quilombola-recebe-titulo-de-regularizacao-de-terras-em-pernambuco"],PAL,INC]},
{id:"riacho",name:"Riacho dos Porcos",of:"de Riacho dos Porcos",full:"Comunidade Quilombola Riacho dos Porcos",place:"Sertânia",where:"em Sertânia, no Sertão de Pernambuco",img:"assets/jogos/riacho-dos-porcos.jpg",
story:[["Onde fica", "A comunidade fica no distrito de Albuquerque Né, em Sertânia, no Sertão do Moxotó. Em Custódia, município vizinho, há outra comunidade com o mesmo nome. Esta história é a de Sertânia."], ["Água e resistência", "Em dezembro de 2026, a sede da associação recebeu um seminário organizado por um grupo de pesquisa da UFPE. Moradores de quilombos e assentamentos desenharam mapas dos seus territórios. Eles conversaram sobre a seca, o solo que fica salgado e a disputa pelo acesso à água, que continua mesmo com a Transposição do rio São Francisco."], ["Organização e trabalho", "Em 2023, a associação quilombola convidou o público para a primeira feira agrícola e cultural, com produtos, alimentos, animais e apresentações. Em 2026, os próprios moradores trabalhavam na construção de dez casas para famílias da comunidade."], ["Reconhecimento", "Certificada pela Fundação Cultural Palmares em 19 de setembro de 2013. Não consta na lista de títulos do Incra de junho de 2026. O Atlas ainda não encontrou uma fonte sobre a origem da comunidade. Quem pode contar essa parte são os seus moradores."]],
ask:["O que a carroça, a cerca e a vegetação contam sobre o lugar? O que a foto não mostra?","Por que conversar sobre a água é tão importante para quem vive no Sertão?","A origem desta comunidade ainda não está contada aqui. Que perguntas você faria aos moradores mais velhos?"],
credit:["Fotografia: Karine Coimbra, 26 maio 2011. ",["Wikimedia Commons",WM+"Patrim%C3%B4nio_Natural_e_Hist%C3%B3rico_de_Pernambuco.jpg"],", ",["CC BY-SA 4.0",CC+"by-sa/4.0/deed.pt_BR"],". Imagem com a borda direita cortada e recortada em peças para o jogo, sob a mesma licença."],
src:[["Blog do Nill Júnior, sobre o seminário de 2026","https://nilljunior.com.br/sertania-sedia-seminario-sobre-saberes-locais-territorio-e-resiliencia-climatica-em-comunidade-quilombola/"],["Tribuna do Moxotó, sobre a feira de 2023","https://tribunadomoxoto.com/novosite/1ofeira-agricola-quilombolas-do-riacho-dos-porcos-em-albuquerque-ne-sera-neste-domingodia-26-a-partir-das-8-horas/"],["Blog Ponto de Vista, sobre as casas","https://blogpontodevista.com/pollyanna-abreu-acompanha-obras-de-moradias-e-reforca-acoes-voltadas-a-comunidades-quilombolas-em-sertania/"],["iPatrimônio, sobre a certificação","https://www.ipatrimonio.org/sertania-quilombo-riacho-dos-porcos/"],INC]}];
let S=SET[0],STORY=S.story,by={},A=4/3;
const GRID={12:[4,3],24:[6,4],48:[8,6]},KEY="quebra-cabeca-quilombos-1";
const $=i=>document.getElementById(i),cv=$("cv"),g=cv.getContext("2d"),IM={};
let img,n=12,seed=1,P=[],guide=true,edges=false,all=false,hid=false,W=0,H=0,D=1,side=null,B={},T={},drag=null,sel=null,open=0,fade=0;
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const done=()=>P.filter(p=>p.ok).length;
const state=()=>({n,seed,guide,all,hid,side,p:P.map(p=>[+(p.x/W).toFixed(4),+(p.y/H).toFixed(4),p.ok?1:0]),z:P.map(p=>p.i)});
const whole=()=>{by[S.id]=state();return{cur:S.id,by}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(whole()))}catch{}};
// x,y = canto da célula da peça na tela
function layout(){
  const w=cv.clientWidth,s=w>=640,h=s?Math.max(430,Math.min(innerHeight-($("stage").getBoundingClientRect().top+scrollY)-$("talk").offsetHeight,w*.56)):0,m=s?22:14;
  const bw=s?Math.min(w*.56,(h-2*m)*A):w-2*m,bh=bw/A;
  H=Math.round(s?h:bh+m*3+Math.max(260,bh*1.02));W=w;D=Math.min(devicePixelRatio||1,2);
  cv.style.height=H+"px";cv.width=W*D;cv.height=H*D;
  B={x:m,y:s?(H-bh)/2:m,w:bw,h:bh};
  T=s?{x:B.x+bw+m,y:m,w:W-bw-3*m,h:H-2*m}:{x:m,y:bh+2*m,w:bw,h:H-bh-3*m};
  return s;
}
function curve(ax,ay,bx,by,sg,j,k){
  const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),nx=-dy/L*k*sg,ny=dx/L*k*sg,t=.1,q=(u,v)=>[ax+dx*u+nx*v,ay+dy*u+ny*v];
  if(!sg)return[q(0,0),q(.3,0),q(.7,0),q(1,0)];
  return[q(0,0),q(.2,0),q(.5+j,-t),q(.5-t+j,t),q(.5-2*t+j,3*t),q(.5+2*t+j,3*t),q(.5+t+j,t),q(.5+j,-t),q(.8,0),q(1,0)];
}
function cut(){
  const[c,r]=GRID[n],cw=B.w/c,ch=B.h/r,k=Math.min(cw,ch),R=rnd(seed),one=()=>[R()<.5?-1:1,(R()-.5)*.12],hz=[],vt=[];
  for(let y=0;y<=r;y++)for(let x=0;x<c;x++){const[s,j]=one();hz.push(curve(x*cw,y*ch,(x+1)*cw,y*ch,y&&y<r?s:0,j,k))}
  for(let x=0;x<=c;x++)for(let y=0;y<r;y++){const[s,j]=one();vt.push(curve(x*cw,y*ch,x*cw,(y+1)*ch,x&&x<c?s:0,j,k))}
  const pad=k*.3+3,rev=a=>[...a].reverse();
  for(const p of P){
    const x=p.i%c,y=p.i/c|0,ox=x*cw,oy=y*ch;p.cx=B.x+ox;p.cy=B.y+oy;p.w=cw;p.h=ch;p.edge=!x||!y||x==c-1||y==r-1;p.pad=pad;
    const path=new Path2D();let first=true;
    for(const e of[hz[y*c+x],vt[(x+1)*r+y],rev(hz[(y+1)*c+x]),rev(vt[x*r+y])]){
      const q=e.map(v=>[v[0]-ox,v[1]-oy]);if(first){path.moveTo(...q[0]);first=false}
      for(let a=1;a<q.length;a+=3)path.bezierCurveTo(...q[a],...q[a+1],...q[a+2]);
    }
    path.closePath();p.path=path;
    const o=p.im=document.createElement("canvas");o.width=Math.ceil((cw+2*pad)*D);o.height=Math.ceil((ch+2*pad)*D);
    const q=o.getContext("2d");q.scale(D,D);q.translate(pad,pad);q.save();q.clip(path);q.drawImage(img,-ox,-oy,B.w,B.h);
    q.lineWidth=3;q.strokeStyle="rgba(0,0,0,.34)";q.save();q.translate(-1,-1);q.stroke(path);q.restore();
    q.lineWidth=2;q.strokeStyle="rgba(255,255,255,.4)";q.translate(1,1);q.stroke(path);q.restore();
  }
}
function scatter(){
  const L=P.filter(p=>!p.ok);if(!L.length)return;
  const{w,h}=L[0],a=(T.w/w)/(T.h/h);let c=Math.max(1,Math.round(Math.sqrt(L.length*a)));
  const r=Math.ceil(L.length/c),o=L.map((_,i)=>i);
  for(let i=o.length-1;i;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}
  L.forEach((p,i)=>{const x=o[i]%c,y=o[i]/c|0,sx=T.w-w,sy=T.h-h;
    p.x=T.x+(c>1?sx*x/(c-1):sx/2)+(Math.random()-.5)*w*.12;p.y=T.y+(r>1?sy*y/(r-1):sy/2)+(Math.random()-.5)*h*.12;hold(p)});
}
const hold=p=>{p.x=Math.max(2,Math.min(W-p.w-2,p.x));p.y=Math.max(2,Math.min(H-p.h-2,p.y))};
function draw(){
  g.setTransform(D,0,0,D,0,0);g.fillStyle="#5a2b20";g.fillRect(0,0,W,H);
  g.fillStyle="#43190f";g.fillRect(B.x-6,B.y-6,B.w+12,B.h+12);g.fillStyle="#d9b78c";g.fillRect(B.x,B.y,B.w,B.h);
  if(guide){g.globalAlpha=.26;g.drawImage(img,B.x,B.y,B.w,B.h);g.globalAlpha=1}
  const put=(p,up)=>{
    if(up){g.save();g.translate(p.x,p.y);g.shadowColor="rgba(0,0,0,.6)";g.shadowBlur=16*D;g.shadowOffsetY=8*D;g.fillStyle="#000";g.fill(p.path);g.restore()}
    else if(!p.ok){g.save();g.translate(p.x+2,p.y+4);g.fillStyle="rgba(20,5,0,.42)";g.fill(p.path);g.restore()}
    g.drawImage(p.im,p.x-p.pad,p.y-p.pad,p.im.width/D,p.im.height/D);
    if(p==sel&&!drag){g.save();g.translate(p.x,p.y);g.strokeStyle="#ffd36b";g.lineWidth=3;g.stroke(p.path);g.restore()}};
  for(const p of P)if(p.ok)put(p);
  if(fade){g.globalAlpha=fade;g.drawImage(img,B.x,B.y,B.w,B.h);g.globalAlpha=1}
  for(const p of P)if(!p.ok&&p!=drag?.p&&show(p))put(p);
  if(drag)put(drag.p,true);
}
const show=p=>!edges||p.edge;
function finish(){
  const t0=performance.now(),still=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const f=t=>{if(done()<n)return;fade=still?1:Math.min(1,Math.max(0,(t-t0)/900));draw();if(fade<1)requestAnimationFrame(f)};requestAnimationFrame(f);
}
function say(z,t){$("zu").src=Z[z];$("msg").textContent=t}
const need=i=>Math.ceil(n*(i+1)/4);
function tell(){
  const d=done();$("count").textContent=`${d} / ${n}`;open=STORY.filter((_,i)=>d>=need(i)).length;
  $("story").replaceChildren(...STORY.map(([h,t],i)=>{const e=document.createElement("article"),a=document.createElement("h3"),b=document.createElement("p"),ok=all||i<open;
    a.textContent=h;b.textContent=ok?t:`Este trecho abre com ${need(i)} peças encaixadas.`;if(!ok)b.className="shut";e.append(a,b);return e}));
  $("all").hidden=hid||all||open==STORY.length;$("story").hidden=$("back").hidden=hid;
  $("hide").textContent=hid?"Mostrar história":"Ocultar história";$("hide").setAttribute("aria-expanded",!hid);
}
function lock(p){
  p.x=p.cx;p.y=p.cy;p.ok=true;if(sel==p)sel=null;const was=open;tell();
  // Um trecho novo ou a foto completa reabre a história que estava oculta.
  if(hid&&(done()==n||open>was&&!all)){hid=false;tell()}
  if(done()==n){edges=false;$("edges").setAttribute("aria-pressed",false);say("fe",`Foto completa! Você montou a foto ${S.of}, ${S.where}. A história está logo abaixo.`);finish()}
  else if(open>was&&!all)say("ac",`Novo trecho aberto: ${STORY[open-1][0]}. Leia logo abaixo do tabuleiro.`);
  else if(edges&&!P.some(p=>p.edge&&!p.ok)){edges=false;$("edges").setAttribute("aria-pressed",false);say("ac","Borda completa! Agora faltam as peças do meio.")}
}
const near=p=>Math.hypot(p.x-p.cx,p.y-p.cy)<Math.min(p.w,p.h)*.3;
const hello=()=>say("ap","Arraste as peças para o tabuleiro. A cada parte montada, abre um trecho da história da comunidade.");
function start(k){
  n=k;seed=Math.random()*1e9|0;P=Array.from({length:n},(_,i)=>({i,ok:false}));sel=drag=null;fade=0;edges=false;$("edges").setAttribute("aria-pressed",false);
  $("n"+n).checked=true;side=layout();cut();scatter();tell();hello();draw();save();
}
function load(s){
  if(!s||!GRID[s.n]||s.p?.length!=s.n||s.z?.length!=s.n||new Set(s.z).size!=s.n||!s.z.every(i=>i>=0&&i<s.n))return start(12);
  sel=drag=null;fade=0;edges=false;$("edges").setAttribute("aria-pressed",false);
  n=s.n;seed=s.seed|0;guide=s.guide!==false;all=!!s.all;hid=!!s.hid;P=s.z.map((i,k)=>({i,ok:!!s.p[k][2]}));
  $("n"+n).checked=true;$("guide").setAttribute("aria-pressed",guide);side=layout();cut();
  P.forEach((p,k)=>{if(p.ok){p.x=p.cx;p.y=p.cy}else{p.x=s.p[k][0]*W;p.y=s.p[k][1]*H;hold(p)}});
  if(side!=s.side)scatter();tell();hello();
  if(done()==n){fade=1;say("fe","Foto completa! Escolha outra foto ou outro número de peças.")}draw();
}
function hit(x,y,m=0){for(let k=P.length-1;k>=0;k--){const p=P[k];if(!p.ok&&show(p)&&(g.isPointInPath(p.path,(x-p.x),(y-p.y))||m&&Math.abs(x-p.x-p.w/2)<p.w/2+m&&Math.abs(y-p.y-p.h/2)<p.h/2+m))return p}}
const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const pick=(x,y,m)=>{g.setTransform(1,0,0,1,0,0);return hit(x,y)||(m?hit(x,y,m):undefined)};
cv.addEventListener("touchstart",e=>{const[x,y]=at(e.changedTouches[0]);if(drag||pick(x,y,6))e.preventDefault()},{passive:false});
cv.addEventListener("pointerdown",e=>{
  if(drag||e.button)return;const[x,y]=at(e),p=pick(x,y,e.pointerType=="touch"?6:0);sel=null;if(!p)return draw();
  P.push(P.splice(P.indexOf(p),1)[0]);drag={p,id:e.pointerId,dx:x-p.x,dy:y-p.y};try{cv.setPointerCapture(e.pointerId)}catch{}cv.style.cursor="grabbing";draw();
});
cv.addEventListener("pointermove",e=>{const[x,y]=at(e);
  if(!drag){if(e.pointerType=="mouse")cv.style.cursor=pick(x,y)?"grab":"default";return}
  if(e.pointerId!=drag.id)return;drag.p.x=x-drag.dx;drag.p.y=y-drag.dy;hold(drag.p);draw()});
const drop=e=>{if(!drag||e.pointerId!=drag.id)return;const p=drag.p;drag=null;cv.style.cursor="default";if(near(p))lock(p);draw();save()};
cv.addEventListener("pointerup",drop);cv.addEventListener("pointercancel",drop);
cv.addEventListener("keydown",e=>{
  const M={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(e.key==" "){e.preventDefault();const L=P.filter(p=>!p.ok&&show(p)).sort((a,b)=>a.i-b.i);sel=L[(L.indexOf(sel)+1)%L.length]||null;draw()}
  else if(M&&sel){e.preventDefault();const s=Math.min(sel.w,sel.h)*(e.shiftKey?.1:.35);sel.x+=M[0]*s;sel.y+=M[1]*s;hold(sel);if(near(sel))lock(sel);draw();save()}
});
$("lv").addEventListener("change",e=>start(+e.target.value));
$("again").addEventListener("click",()=>start(n));
$("tidy").addEventListener("click",()=>{scatter();draw();save()});
$("guide").addEventListener("click",()=>{guide=!guide;$("guide").setAttribute("aria-pressed",guide);draw();save()});
$("edges").addEventListener("click",()=>{edges=!edges;sel=null;$("edges").setAttribute("aria-pressed",edges);draw()});
$("all").addEventListener("click",()=>{all=true;tell();save()});
// Ocultar a história leva de volta ao tabuleiro. As peças continuam onde estavam.
function hide(){
  hid=true;tell();save();
  $("stage").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"start"});cv.focus({preventScroll:true});
}
$("hide").addEventListener("click",()=>{if(!hid)return hide();hid=false;tell();save()});
$("back").addEventListener("click",hide);
let lw=0,lh=0;
const ro=new ResizeObserver(()=>{if(!P.length||cv.clientWidth==lw)return;fit()});
function fit(){lw=cv.clientWidth;lh=innerHeight;const w=W,h=H,was=side;drag=null;side=layout();cut();
  for(const p of P)if(p.ok){p.x=p.cx;p.y=p.cy}else{p.x*=W/w;p.y*=H/h;hold(p)}
  if(side!=was)scatter();draw()}
addEventListener("resize",()=>{if(P.length&&side&&Math.abs(innerHeight-lh)>40)fit()});
const link=a=>a.map(x=>{if(typeof x=="string")return x;const e=document.createElement("a");e.textContent=x[0];e.href=x[1];e.target="_blank";e.rel="noopener";return e});
function choose(id){
  S=SET.find(x=>x.id==id)||SET[0];STORY=S.story;img=IM[S.id];A=img.width/img.height;
  for(const b of $("pics").children)b.setAttribute("aria-pressed",b.id=="pic-"+S.id);
  $("name").textContent=S.full;$("ask").replaceChildren(...S.ask.map(t=>{const e=document.createElement("li");e.textContent=t;return e}));
  $("credit").replaceChildren(...link(S.credit));$("src").replaceChildren("Fontes da história: ",...link(S.src.flatMap((x,i)=>i?[", ",x]:[x])),".");
  all=hid=false;load(by[S.id]);save();
}
$("pics").append(...SET.map(x=>{const b=document.createElement("button"),i=IM[x.id]=new Image(),t=document.createElement("span"),m=document.createElement("small");
  b.id="pic-"+x.id;i.src=x.img;i.alt="";t.textContent=x.name;m.textContent=x.place;t.append(m);b.append(i,t);b.addEventListener("click",()=>{if(S!=x){save();choose(x.id)}});return b}));
// Outra cópia das imagens, porque as miniaturas ficam na página.
Promise.all(SET.map(x=>{const i=new Image();i.src=x.img;IM[x.id]=i;return i.decode()})).then(()=>{
  const go=d=>{if(!d?.by&&!d?.n)try{d=JSON.parse(localStorage.getItem(KEY))}catch{}
    if(d?.n)d={cur:"lambedor",by:{lambedor:d}};by=d?.by||{};choose(new URLSearchParams(location.search).get("foto")||d?.cur);lw=cv.clientWidth;lh=innerHeight;ro.observe(cv);document.fonts?.ready.then(()=>side&&fit())};
  go()});
}
