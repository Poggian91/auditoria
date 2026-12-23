/* Agroquima Auditoria – Montagem de carga (planilha Controle de Entrega Futura) */
{
const A=window.APP;
if(A){
const {msg}=A;
A.MODULOS.push({id:"montagem_carga",i:"🚛",t:"Montagem de carga",d:"Lê a planilha de entrega futura e monta os caminhões por região: mais antigos primeiro, 15 a 15,5 t, sem misturar pastagem com nutrição animal.",h:"#carga"});
const MIN=15000,MAX=15500;
const E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const T=v=>(v/1000).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+" t";
const R$=v=>(v||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const N0=v=>(v||0).toLocaleString("pt-BR",{maximumFractionDigits:2});
const chave=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const tx=s=>String(s??"").replace(/\s+/g," ").trim();
const $=s=>document.getElementById(s);
const hoje=()=>new Date().toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"});

function lerXLSX(){return window.XLSX?Promise.resolve(window.XLSX):new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";s.integrity="sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw";s.crossOrigin="anonymous";s.onload=()=>ok(window.XLSX);s.onerror=()=>no(new Error("não foi possível carregar o leitor de planilhas; verifique a internet"));document.head.appendChild(s)})}
const num=v=>{if(v==null||v==="")return 0;if(typeof v==="number")return v;const s=String(v).trim();const n=Number(s.includes(",")?s.replace(/\./g,"").replace(",","."):s);if(!isFinite(n))throw new Error("número inválido: "+v);return n};
const COLS={dias:"diaspendentes",lim:"diaslimitexlinha",filial:"filialnf",ped:"npedido",cli:"cliente",nome:"nomecliente",cid:"cidade",prod:"produto",desc:"descricaoproduto",saldo:"saldo",pu:"pesounit",tipo:"tipoentrega",linha:"linha",sub:"sublinha"};
const OPC={pt:"pesototal",emissao:"emissaonf",vend:"nomevendedor",vcod:"vendedor",titulo:"vlrsaldotitulo",frete:"valorfrete",desd:"desd"};

/* ---------- leitura ---------- */
async function ler(file){
 const X=await lerXLSX();const wb=X.read(await file.arrayBuffer(),{cellDates:true});const ws=wb.Sheets[wb.SheetNames[0]];
 const rows=X.utils.sheet_to_json(ws,{header:1,defval:null,raw:true});
 const hi=rows.findIndex(r=>r&&r.some(c=>chave(c)==="diaspendentes"));if(hi<0)throw new Error("não encontrei a linha de cabeçalho (coluna \"Dias Pendentes\")");
 const cab=rows[hi].map(chave),pos=k=>cab.indexOf(k);
 const falta=Object.entries(COLS).filter(([,k])=>pos(k)<0).map(([,k])=>k);if(falta.length)throw new Error("faltam as colunas: "+falta.join(", "));
 const P={};for(const [n,k] of Object.entries({...COLS,...OPC}))P[n]=pos(k);
 // a primeira "Sigla" depois de Filial NF
 P.sigla=cab.indexOf("sigla",P.filial);
 const itens=[],erros=[];
 rows.slice(hi+1).forEach((r,i)=>{if(!r||r[P.ped]==null||String(r[P.ped]).trim()==="")return;try{
  const it={id:itens.length,dias:num(r[P.dias]),lim:num(r[P.lim]),filial:tx(P.sigla>=0?r[P.sigla]:r[P.filial]),ped:tx(r[P.ped])+(P.desd>=0&&num(r[P.desd])?"/"+num(r[P.desd]):""),
   cli:tx(r[P.cli]),nome:tx(r[P.nome]),cid:tx(r[P.cid]),prod:tx(r[P.prod]),desc:tx(r[P.desc]),saldo:num(r[P.saldo]),pu:num(r[P.pu]),kg:P.pt>=0?num(r[P.pt]):0,tipo:tx(r[P.tipo]),
   linha:tx(r[P.linha]),sub:tx(r[P.sub]),vend:P.vend>=0?tx(r[P.vend]):"",vcod:P.vcod>=0?tx(r[P.vcod]):"",titulo:P.titulo>=0?num(r[P.titulo]):0};
  if(it.saldo&&it.pu)it.kg=it.saldo*it.pu;
  if(!it.pu&&it.saldo)it.pu=it.kg/it.saldo;
  it.venc=it.lim>0&&it.dias>it.lim;it.retira=/retira/i.test(it.tipo);it.vk=[it.vcod,it.vend].filter(Boolean).join(" – ")||"(sem vendedor)";it.tipo=it.tipo||"(sem tipo)";
  itens.push(it)}catch(e){erros.push(`linha ${hi+i+2}: ${e.message}`)}});
 if(!itens.length)throw new Error("a planilha não tem itens pendentes");
 return {itens,erros};
}

/* ---------- estado ---------- */
let ARQ=null,IT=[],ERR=[],GRP={},CID=new Set(),NCAM=0,PARADAS=8,CARGAS=null,SOBRA=[],XV=new Set(),XF=new Set();
const grupoPadrao=l=>/^\s*1\s*-/.test(l)||/nutric/i.test(l)?"nut":/^\s*2\s*-/.test(l)?"past":"livre";
const NOMEG={nut:"Nutrição animal",past:"Pastagem",livre:"Vai com tudo"};
const todos=()=>IT.filter(i=>!i.retira);
const eleg=()=>todos().filter(i=>!XV.has(i.vk)&&!XF.has(i.tipo));
const txtFiltro=()=>{const v=[...new Set(todos().map(i=>i.vk))],f=[...new Set(todos().map(i=>i.tipo))];const a=[];
 if(XF.size)a.push("Frete: "+f.filter(x=>!XF.has(x)).join(", "));if(XV.size)a.push("Vendedor: "+(v.length-XV.size>4?`${v.length-XV.size} de ${v.length}`:v.filter(x=>!XV.has(x)).join(", ")));return a.join(" · ")};

/* ---------- montagem ---------- */
function montar(){
 const lista=eleg().filter(i=>CID.has(i.cid)).map(i=>({...i,g:GRP[i.linha]||"livre",rest:i.kg}))
  .sort((a,b)=>(b.venc-a.venc)||(b.dias-a.dias));
 const cams=[];const lim=NCAM>0?NCAM:Infinity;
 const cabe=(c,x)=>(x.g==="livre"||c.g==="livre"||c.g===x.g)&&(c.cli.has(x.cli)||c.cli.size<PARADAS)&&c.kg+Math.min(x.pu||x.rest,x.rest)<=MAX+0.001;
 for(const x of lista){
  while(x.rest>0.001){
   let c=cams.find(c=>c.cli.has(x.cli)&&cabe(c,x))||cams.find(c=>cabe(c,x));
   if(!c){if(cams.length>=lim)break;c={n:cams.length+1,g:"livre",kg:0,cli:new Set(),it:[]};cams.push(c)}
   let q=x.pu>0?Math.min(Math.floor((MAX-c.kg+0.001)/x.pu)*x.pu,x.rest):x.rest;
   if(q<=0.001){if(!x.pu||x.pu>MAX){q=Math.min(x.rest,MAX-c.kg)}else{c.cheio=true;continue}}
   c.it.push({...x,kgC:q,qtdC:x.pu>0?Math.round(q/x.pu*100)/100:null});c.kg+=q;x.rest-=q;c.cli.add(x.cli);if(x.g!=="livre")c.g=x.g;
  }
 }
 // ordem de entrega: por cidade (a de mais toneladas primeiro) e cliente mais antigo; descarga = ordem de entrega, carregamento = inverso
 for(const c of cams){
  const pc={};for(const i of c.it)pc[i.cid]=(pc[i.cid]||0)+i.kgC;
  const cliOrd=[...new Set(c.it.slice().sort((a,b)=>(pc[b.cid]-pc[a.cid])||a.cid.localeCompare(b.cid)||(b.dias-a.dias)).map(i=>i.cli))];
  c.paradas=cliOrd.map((k,j)=>{const its=c.it.filter(i=>i.cli===k);return {ord:j+1,cli:k,nome:its[0].nome,cid:its[0].cid,kg:its.reduce((s,i)=>s+i.kgC,0),its,titulo:Math.max(...its.map(i=>i.titulo||0))}});
  c.venc=c.it.filter(i=>i.venc).length;c.maisAntigo=Math.max(...c.it.map(i=>i.dias));c.parcial=c.kg<MIN;
 }
 CARGAS=cams;SOBRA=lista.filter(x=>x.rest>0.001);
}

/* ---------- telas ---------- */
function estrutura(){return`<div id="mc">
<h2>Montagem de carga</h2>
<p class="dica">Envie a planilha <b>Controle de Entrega Futura</b> (.xls). "Cliente Retira" é descartado sempre. As cargas seguem: vencidos e mais antigos primeiro, peso entre 15 t e 15,5 t, e sem misturar os grupos que não podem ir juntos.</p>
<div class="mup"><div class="mdrop" id="mDrop" tabindex="0" role="button">📂 <b>Escolher ou arrastar a planilha</b></div><input type="file" id="mFile" class="hide" accept=".xls,.xlsx">
<div id="mArq" class="dica"></div></div>
<div id="mOpc"></div><div id="mRes"></div></div>`}
function opcoes(){
 const el=eleg(),ret=IT.filter(i=>i.retira);
 const cids={};for(const i of el){const c=cids[i.cid]=cids[i.cid]||{kg:0,n:0,venc:0};c.kg+=i.kg;c.n++;c.venc+=i.venc}
 const lins={};for(const i of el)lins[i.linha]=(lins[i.linha]||0)+i.kg;
 const vel=el.filter(i=>i.dias>365);
 $("mArq").innerHTML=`<b>${E(ARQ)}</b> · ${IT.length} itens · <b>${el.length}</b> entram (${T(el.reduce((s,i)=>s+i.kg,0))}) · ${ret.length} de cliente retira descartados (${T(ret.reduce((s,i)=>s+i.kg,0))})${ERR.length?` · <span class="no">${ERR.length} linhas com erro</span>`:""}`;
 const tf={},tv={};for(const i of todos()){const f=tf[i.tipo]=tf[i.tipo]||{kg:0,n:0};f.kg+=i.kg;f.n++;const v=tv[i.vk]=tv[i.vk]||{kg:0,n:0,venc:0};v.kg+=i.kg;v.n++;v.venc+=i.venc}
 $("mOpc").innerHTML=`
<section class="mbox mfil"><h3>Filtros: tipo de frete e vendedor</h3>
 <p class="dica">Desmarque o que não deve entrar. As cidades, os pesos e as cargas passam a considerar só o que ficou marcado. "Cliente Retira" fica sempre fora.${txtFiltro()?` <b>Filtro aplicado: ${E(txtFiltro())}</b>`:""}</p>
 <div class="mfg"><div><b>Tipo de frete</b><div class="mck">${Object.entries(tf).sort((a,b)=>b[1].kg-a[1].kg).map(([k,v])=>`<label><input type="checkbox" data-frt="${E(k)}"${XF.has(k)?"":" checked"}> ${E(k)} <small>${T(v.kg)} · ${v.n} itens</small></label>`).join("")}</div></div>
 <div><b>Vendedor</b> <input class="f mbus" id="mVb" placeholder="Procurar vendedor" aria-label="Procurar vendedor"><div class="mck mvl">${Object.entries(tv).sort((a,b)=>b[1].kg-a[1].kg).map(([k,v])=>`<label data-vn="${E(k.toLowerCase())}"><input type="checkbox" data-vend="${E(k)}"${XV.has(k)?"":" checked"}> ${E(k)} <small>${T(v.kg)} · ${v.n} itens${v.venc?` · ${v.venc} vencidos`:""}</small></label>`).join("")}</div>
 <div class="mbt"><button type="button" id="mVt">Todos os vendedores</button><button type="button" id="mVn">Nenhum</button></div></div></div></section>
<div class="mgrid">
 <section class="mbox"><h3>1. Região: cidades de destino</h3>
  <div class="mck">${Object.entries(cids).sort((a,b)=>b[1].kg-a[1].kg).map(([c,v])=>`<label><input type="checkbox" data-cid="${E(c)}"${CID.has(c)?" checked":""}> ${E(c)} <small>${T(v.kg)} · ${v.n} itens${v.venc?` · ${v.venc} vencidos`:""}</small></label>`).join("")}</div>
  <div class="mbt"><button type="button" id="mTodas">Marcar todas</button><button type="button" id="mNenh">Desmarcar</button></div></section>
 <section class="mbox"><h3>2. Linhas que vão juntas</h3>
  <p class="dica">Nutrição animal e Pastagem nunca vão no mesmo caminhão. "Vai com tudo" acompanha qualquer grupo.</p>
  <table class="mt"><tbody>${Object.entries(lins).sort((a,b)=>b[1]-a[1]).map(([l])=>`<tr><td>${E(l)}</td><td><select class="f" data-lin="${E(l)}">${["nut","past","livre"].map(g=>`<option value="${g}"${(GRP[l]||"livre")===g?" selected":""}>${NOMEG[g]}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table></section>
 <section class="mbox"><h3>3. Caminhões</h3>
  <label>Quantos caminhões<select class="f" id="mN"><option value="0">Todos os necessários</option>${[1,2,3,4,5,6,8,10].map(n=>`<option${n===NCAM?" selected":""}>${n}</option>`).join("")}</select></label>
  <label>Máximo de clientes por caminhão<select class="f" id="mP">${[3,5,6,8,10,12,15,99].map(n=>`<option value="${n}"${n===PARADAS?" selected":""}>${n===99?"Sem limite":n}</option>`).join("")}</select></label>
  <p class="dica">Peso de cada caminhão: entre 15 t e 15,5 t. Peso de cada item = Saldo × Peso Unit. (kg).</p>
  <button type="button" class="p mgo" id="mGo">🚛 Montar carga</button></section>
</div>
${vel.length?`<details class="mav"><summary>${vel.length} itens pendentes há mais de 1 ano (${T(vel.reduce((s,i)=>s+i.kg,0))}): confirmar com o cliente ou cancelar</summary><div class="mtw"><table class="mt"><thead><tr><th class="n">Dias</th><th>Pedido</th><th>Cliente</th><th>Cidade</th><th>Produto</th><th class="n">Peso</th></tr></thead><tbody>${vel.sort((a,b)=>b.dias-a.dias).map(i=>`<tr><td class="n">${i.dias}</td><td>${E(i.ped)}</td><td>${E(i.nome)}</td><td>${E(i.cid)}</td><td>${E(i.desc)}</td><td class="n">${T(i.kg)}</td></tr>`).join("")}</tbody></table></div></details>`:""}`;
 for(const c of document.querySelectorAll("#mOpc [data-frt]"))c.onchange=()=>{c.checked?XF.delete(c.dataset.frt):XF.add(c.dataset.frt);opcoes()};
 for(const c of document.querySelectorAll("#mOpc [data-vend]"))c.onchange=()=>{c.checked?XV.delete(c.dataset.vend):XV.add(c.dataset.vend);opcoes()};
 $("mVt").onclick=()=>{XV.clear();opcoes()};$("mVn").onclick=()=>{for(const i of todos())XV.add(i.vk);opcoes()};
 $("mVb").oninput=e=>{const q=e.target.value.toLowerCase().trim();for(const l of document.querySelectorAll("#mOpc [data-vn]"))l.style.display=!q||l.dataset.vn.includes(q)?"":"none"};
 for(const c of document.querySelectorAll("#mOpc [data-cid]"))c.onchange=()=>{c.checked?CID.add(c.dataset.cid):CID.delete(c.dataset.cid)};
 $("mTodas").onclick=()=>{for(const c of document.querySelectorAll("#mOpc [data-cid]")){c.checked=true;CID.add(c.dataset.cid)}};
 $("mNenh").onclick=()=>{for(const c of document.querySelectorAll("#mOpc [data-cid]")){c.checked=false}CID.clear()};
 for(const s of document.querySelectorAll("#mOpc [data-lin]"))s.onchange=()=>{GRP[s.dataset.lin]=s.value};
 $("mN").onchange=e=>NCAM=+e.target.value;$("mP").onchange=e=>PARADAS=+e.target.value;
 $("mGo").onclick=()=>{if(!eleg().length)return msg("Nenhum item com os filtros escolhidos: marque pelo menos um tipo de frete e um vendedor.");const vis=new Set(eleg().map(i=>i.cid));for(const c of [...CID])if(!vis.has(c))CID.delete(c);if(!CID.size)return msg("Marque pelo menos uma cidade de destino.");montar();resultado();$("mRes").scrollIntoView?.({behavior:"smooth",block:"start"})};
}
function resultado(){
 const C=CARGAS,tot=C.reduce((s,c)=>s+c.kg,0);
 const tm={};for(const p of C.flatMap(c=>c.paradas))if(p.titulo>0)tm[p.cli]=Math.max(tm[p.cli]||0,p.titulo);const tit=Object.values(tm);
 $("mRes").innerHTML=`
<div class="mhd"><h3>Cargas montadas: ${C.length} caminhão(ões) · ${T(tot)}</h3><div class="mbt"><button type="button" id="mXl">⬇ Baixar Excel</button><button type="button" id="mPdf">⬇ Baixar PDF (romaneio)</button></div></div>
<p class="dica">${txtFiltro()?`<b>${E(txtFiltro())}</b> · `:""}Cidades: ${E([...CID].join(", "))} · máximo de ${PARADAS===99?"clientes sem limite":PARADAS+" clientes"} por caminhão.${SOBRA.length?` <b>Ficaram fora ${SOBRA.length} itens (${T(SOBRA.reduce((s,x)=>s+x.rest,0))})</b>${NCAM?" por causa do número de caminhões escolhido":""}.`:" Todos os itens das cidades escolhidas entraram."}</p>
${tit.length?`<p class="mal">⚠ ${tit.length} cliente(s) nestas cargas têm título em aberto (${R$(tit.reduce((s,v)=>s+v,0))}). Confira com o crédito antes de carregar: estão marcados com ⚠.</p>`:""}
${C.length?C.map(card).join(""):`<div class="vz">Não há itens para montar nas cidades escolhidas.</div>`}`;
 $("mXl").onclick=excel;$("mPdf").onclick=pdf;
}
function card(c){
 return`<section class="mcard${c.parcial?" parc":""}"><div class="mch"><h4>Caminhão ${c.n}</h4><b class="mkg">${T(c.kg)}</b>
<span class="tag ${c.g}">${c.g==="livre"?"Carga livre":NOMEG[c.g]}</span>${c.parcial?`<span class="tag wa">Parcial: abaixo de 15 t</span>`:""}${c.venc?`<span class="tag no">${c.venc} itens vencidos</span>`:""}<span class="dica">${c.paradas.length} paradas · pedido mais antigo: ${c.maisAntigo} dias</span></div>
<div class="mtw"><table class="mt"><thead><tr><th>Ordem</th><th>Cliente</th><th>Cidade</th><th>Pedido</th><th>Produto</th><th>Linha</th><th class="n">Qtde</th><th class="n">Peso</th><th class="n">Dias</th></tr></thead><tbody>
${c.paradas.map(p=>p.its.map((i,j)=>`<tr${i.venc?' class="ven"':""}>${j?`<td></td><td></td><td></td>`:`<td rowspan="1"><b>${p.ord}</b></td><td><b>${E(p.nome)}</b>${p.titulo>0?` <span title="Título em aberto: ${R$(p.titulo)}">⚠</span>`:""}</td><td>${E(p.cid)}</td>`}<td>${E(i.ped)}</td><td>${E(i.desc)}<br><small>${E(i.vend||i.vcod||"")}${i.vend||i.vcod?" · ":""}${E(i.tipo)}</small></td><td><small>${E(i.linha)}</small></td><td class="n">${i.qtdC!=null?N0(i.qtdC):"—"}</td><td class="n">${T(i.kgC)}</td><td class="n">${i.dias}${i.venc?" ⏰":""}</td></tr>`).join("")).join("")}
</tbody></table></div><p class="dica">Ordem de carregamento: comece pelo cliente ${c.paradas.length}, para a descarga sair na ordem 1, 2, 3…</p></section>`;
}

/* ---------- saídas ---------- */
async function excel(){
 const X=await lerXLSX().catch(()=>null);if(!X)return msg("Não foi possível carregar o gerador de Excel.");
 const wb=X.utils.book_new();
 const res=[["Caminhão","Peso (t)","Grupo","Paradas","Itens vencidos","Pedido mais antigo (dias)","Situação"],...CARGAS.map(c=>[c.n,Math.round(c.kg)/1000,c.g==="livre"?"Carga livre":NOMEG[c.g],c.paradas.length,c.venc,c.maisAntigo,c.parcial?"Parcial":"Completa"])];
 const ws1=X.utils.aoa_to_sheet(res);ws1["!cols"]=[10,10,18,9,14,22,11].map(w=>({wch:w}));X.utils.book_append_sheet(wb,ws1,"Resumo");
 const det=[["Caminhão","Ordem de entrega","Cliente","Cidade","Pedido","Produto","Linha","Quantidade","Peso (kg)","Dias pendentes","Vencido","Título em aberto (R$)","Vendedor","Tipo de frete"]];
 for(const c of CARGAS)for(const p of c.paradas)for(const i of p.its)det.push([c.n,p.ord,p.nome,p.cid,i.ped,i.desc,i.linha,i.qtdC,Math.round(i.kgC*100)/100,i.dias,i.venc?"Sim":"",p.titulo||null,i.vk,i.tipo]);
 const ws2=X.utils.aoa_to_sheet(det);ws2["!cols"]=[10,9,40,18,13,40,30,11,11,9,8,16,28,20].map(w=>({wch:w}));X.utils.book_append_sheet(wb,ws2,"Cargas");
 if(SOBRA.length){const s=[["Cliente","Cidade","Pedido","Produto","Peso que ficou (kg)","Dias"],...SOBRA.map(x=>[x.nome,x.cid,x.ped,x.desc,Math.round(x.rest),x.dias])];const ws3=X.utils.aoa_to_sheet(s);ws3["!cols"]=[40,18,13,40,16,8].map(w=>({wch:w}));X.utils.book_append_sheet(wb,ws3,"Ficaram fora")}
 X.writeFile(wb,`Montagem de carga ${new Date().toLocaleDateString("pt-BR").replace(/\//g,"-")}.xlsx`,{compression:true});
}
function pdf(){
 const logo=(document.querySelector("img[data-logo]")||{}).src||"";
 const h=CARGAS.map(c=>`<section class="pg"><header><div class="lg">${logo?`<img src="${E(logo)}" alt="Agroquima">`:"<b>AGROQUIMA</b>"}</div><div><h1>Romaneio – Caminhão ${c.n} · ${T(c.kg)}</h1><p>Gerado em ${hoje()} · ${E(ARQ)}${txtFiltro()?" · "+E(txtFiltro()):""} · ${c.paradas.length} paradas · ${c.g==="livre"?"Carga livre":NOMEG[c.g]}${c.parcial?" · PARCIAL":""}</p></div></header>
<table><thead><tr><th>Ordem</th><th>Cliente</th><th>Cidade</th><th>Pedido</th><th>Produto</th><th class="n">Qtde</th><th class="n">Peso</th><th class="n">Dias</th></tr></thead><tbody>
${c.paradas.map(p=>p.its.map((i,j)=>`<tr><td>${j?"":p.ord}</td><td>${j?"":E(p.nome)+(p.titulo>0?" ⚠":"")}</td><td>${j?"":E(p.cid)}</td><td>${E(i.ped)}</td><td>${E(i.desc)}</td><td class="n">${i.qtdC!=null?N0(i.qtdC):"—"}</td><td class="n">${T(i.kgC)}</td><td class="n">${i.dias}${i.venc?" (vencido)":""}</td></tr>`).join("")).join("")}
</tbody><tfoot><tr><td colspan="6">Total</td><td class="n">${T(c.kg)}</td><td></td></tr></tfoot></table>
<p class="nt">Carregar começando pelo cliente ${c.paradas.length}, para a descarga sair na ordem 1, 2, 3… ⚠ = cliente com título em aberto, conferir com o crédito.</p>
<div class="ass"><span>Motorista</span><span>Placa</span><span>Conferente</span></div></section>`).join("");
 let box=$("mcPrt");if(!box){box=document.createElement("div");box.id="mcPrt";document.body.appendChild(box)}
 box.innerHTML=h;document.body.classList.add("mcimp");
 const fim=()=>{document.body.classList.remove("mcimp");box.innerHTML="";window.removeEventListener("afterprint",fim)};window.addEventListener("afterprint",fim);
 const t0=document.title;document.title="Romaneio montagem de carga";setTimeout(()=>{window.print();document.title=t0},300);
}

/* ---------- arquivo ---------- */
async function recebe(file){
 if(!file)return;if(file.size>20e6)return msg("Arquivo maior que 20 MB.");
 $("mArq").textContent="Lendo "+file.name+"…";
 try{const r=await ler(file);ARQ=file.name;IT=r.itens;ERR=r.erros;GRP={};for(const i of IT)if(!(i.linha in GRP))GRP[i.linha]=grupoPadrao(i.linha);
  CID=new Set();XV=new Set();XF=new Set();NCAM=0;CARGAS=null;$("mRes").innerHTML="";opcoes();
 }catch(e){$("mArq").textContent="";msg(file.name+": "+e.message)}
}
function liga(){
 const fi=$("mFile"),dr=$("mDrop");dr.onclick=()=>fi.click();dr.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fi.click()}};
 fi.onchange=()=>{recebe(fi.files[0]);fi.value=""};
 dr.ondragover=e=>{e.preventDefault();dr.classList.add("on")};dr.ondragleave=()=>dr.classList.remove("on");dr.ondrop=e=>{e.preventDefault();dr.classList.remove("on");recebe(e.dataTransfer.files[0])};
}

/* ---------- estilo ---------- */
const st=document.createElement("style");st.textContent=`
#mc h2{margin:6px 0 4px}#mc h3{margin:0 0 8px;font-size:17px}#mc h4{margin:0;font-size:18px}
#mc .mup{background:var(--card);border:1px solid var(--ln);border-radius:14px;padding:14px;margin:12px 0;display:grid;gap:8px}
#mc .mdrop{border:2px dashed var(--ln);border-radius:12px;padding:20px;text-align:center;cursor:pointer}#mc .mdrop.on,#mc .mdrop:hover{border-color:var(--az);background:rgba(61,155,224,.08)}
#mc .mgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin:12px 0}
#mc .mbox{background:var(--card);border:1px solid var(--ln);border-radius:14px;padding:14px;display:grid;gap:8px;align-content:start}
#mc .mfil{margin:12px 0}#mc .mfg{display:grid;grid-template-columns:minmax(220px,1fr) 2fr;gap:16px}@media(max-width:700px){#mc .mfg{grid-template-columns:1fr}}#mc .mvl{max-height:260px;overflow:auto;padding-right:4px;margin:6px 0}#mc .mbus{margin:6px 0 0;max-width:280px}
#mc .mck{display:grid;gap:6px}#mc .mck label{display:flex;gap:8px;align-items:baseline;margin:0;cursor:pointer}#mc .mck small{color:var(--mut)}
#mc .mbt{display:flex;gap:8px;flex-wrap:wrap}#mc .mgo{font-size:17px;padding:12px}
#mc .mtw{overflow-x:auto;border:1px solid var(--ln);border-radius:10px}
#mc .mt{width:100%;border-collapse:collapse;font-size:14px}#mc .mt th,#mc .mt td{padding:7px 9px;border-bottom:1px solid var(--ln);text-align:left;vertical-align:top}#mc .mt th{color:var(--mut);white-space:nowrap}
#mc .mt .n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}#mc .mt small{color:var(--mut)}#mc .mt select{min-width:150px}
#mc tr.ven td{background:rgba(224,90,79,.1)}#mc .no{color:#ff9b93}
#mc .mav,#mc .mal{background:rgba(224,163,33,.12);border:1px solid rgba(224,163,33,.4);border-radius:12px;padding:10px 14px;margin:10px 0;text-align:justify}#mc .mav summary{cursor:pointer;font-weight:600}#mc .mav .mtw{margin-top:8px}
#mc .mhd{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:18px}
#mc .mcard{background:var(--card);border:1px solid var(--ln);border-left:5px solid var(--az);border-radius:14px;padding:14px;margin:12px 0;display:grid;gap:10px}#mc .mcard.parc{border-left-color:#e0a321}
#mc .mch{display:flex;gap:10px;align-items:center;flex-wrap:wrap}#mc .mkg{font-size:22px}
#mc .tag{display:inline-block;padding:2px 9px;border-radius:999px;font-weight:600;font-size:13px}#mc .tag.nut{background:rgba(47,179,106,.2);color:#7fe0a7}#mc .tag.past{background:rgba(61,155,224,.22);color:#9fd0ff}#mc .tag.livre{background:rgba(255,255,255,.1)}
#mc .tag.wa{background:rgba(224,163,33,.2);color:#ffd27a}#mc .tag.no{background:rgba(224,90,79,.22);color:#ff9b93}
#mcPrt{display:none}
@media print{@page{size:A4 landscape;margin:12mm}
 body.mcimp>*:not(#mcPrt){display:none!important}body.mcimp{background:#fff!important}
 body.mcimp #mcPrt{display:block!important;font:10.5pt/1.4 Tahoma,"Segoe UI",sans-serif;color:#231F20}
 #mcPrt .pg{break-after:page}#mcPrt .pg:last-child{break-after:auto}
 #mcPrt header{display:flex;align-items:center;gap:16px;border-bottom:1px solid #A8A8A8;padding-bottom:8px;margin-bottom:10px}
 #mcPrt .lg{background:#006AB8;border-radius:8px;padding:8px 12px;-webkit-print-color-adjust:exact;print-color-adjust:exact}#mcPrt .lg img{height:32px;display:block}#mcPrt .lg b{color:#fff}
 #mcPrt h1{font-size:16pt;margin:0;color:#006AB8}#mcPrt header p{margin:2px 0 0;font-size:9pt;color:#555}
 #mcPrt table{width:100%;border-collapse:collapse;font-size:9.5pt}#mcPrt th,#mcPrt td{border-bottom:1px solid #d6d6d6;padding:4px 6px;text-align:left;vertical-align:top}
 #mcPrt thead th{background:#006AB8;color:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}#mcPrt tr{break-inside:avoid}
 #mcPrt tfoot td{font-weight:bold;background:#eef4fa;-webkit-print-color-adjust:exact;print-color-adjust:exact}#mcPrt .n{text-align:right;white-space:nowrap}
 #mcPrt .nt{font-size:9pt;text-align:justify}#mcPrt .ass{display:flex;gap:30px;margin-top:40px}#mcPrt .ass span{flex:1;border-top:1px solid #231F20;padding-top:4px;text-align:center;font-size:9pt}
}`;document.head.appendChild(st);

/* ---------- rota ---------- */
const sec=document.createElement("section");sec.id="vCarga";sec.className="w pg hide";
sec.innerHTML=`<a href="#inicio" class="vt">← Início</a><div id="mcBox"></div>`;
document.querySelector("#app").insertBefore(sec,document.querySelector("#vSenha"));
A.VIEWS.push("vCarga");
let pronto=false;
A.MCARGA={estado:()=>({IT,CARGAS,SOBRA,CID,GRP}),recebe,montar,set:(o)=>{if(o.cid)CID=new Set(o.cid);if(o.n!=null)NCAM=o.n;if(o.p!=null)PARADAS=o.p}};
const ant=window.APP_ROTA;
window.APP_ROTA=h=>{
 if(h==="carga"){
  if(!A.temMod("montagem_carga")){location.hash="#inicio";msg("Você não tem acesso a este painel.");return true}
  A.mostra("vCarga");if(!pronto){$("mcBox").innerHTML=estrutura();liga();pronto=true}return true;
 }
 return ant?ant(h):false;
};
}
}
