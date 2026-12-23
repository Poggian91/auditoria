/* Agroquima Auditoria – Terceirização (leitura de 2 planilhas: turnover, meses trabalhados e custo por ERC e por filial) */
{
const A=window.APP;
if(A){
const {sb,msg}=A;
A.MODULOS.push({id:"erc_custos",i:"🤝",t:"Terceirização",d:"Lê a planilha de requisições de terceirização e a de custo ERC x venda: entradas, saídas, turnover por filial e quanto cada ERC custa em relação ao que vende.",h:"#erc"});

/* ---------- base ---------- */
const BASE={"1":["MTZ","Matriz","Sul"],"3":["ARG","Araguaína","Norte"],"4":["RVD","Rio Verde","Sul"],"5":["UBR","Uberlândia","Sul"],"10":["MAR","Marabá","Norte"],"11":["JAT","Jataí","Sul"],"12":["CRI","Cristalina","Sul"],"13":["FAG","UBS","Sul"],"14":["RED","Redenção","Norte"],"16":["IMP","Imperatriz","Norte"],"17":["BAR","Barra do Garças","Sul"],"19":["PAL","Palmas","Norte"],"21":["MOZ","Mozarlândia","Sul"],"22":["PGM","Paragominas","Norte"],"23":["SFX","São Félix do Xingu","Norte"],"24":["FAP","Fábrica Aparecida","Sul"],"25":["FCB","Cuiabá","Sul"],"27":["URU","Uruaçu","Sul"],"28":["MOR","Morrinhos","Sul"],"29":["CON","Confresa","Norte"],"30":["FOR","Formosa","Sul"],"31":["JUS","Jussara","Sul"],"32":["XRA","Xinguara","Norte"],"34":["POR","Porangatu","Sul"],"35":["PLA","Pontes e Lacerda","Sul"],"36":["GRA","Goianira","Sul"],"37":["CAN","Canarana","Sul"],"38":["GUR","Gurupi","Sul"],"40":["RIA","Rialma","Sul"],"41":["ALT","Altamira","Norte"]};
const RGN={MTZ:"Sergio Adriano",ARG:"Leandro Campos",RVD:"Wender Partata",UBR:"Nabio Barros",MAR:"Leandro Campos",JAT:"Wender Partata",CRI:"Nabio Barros",FAG:"Evandro Macedo",RED:"Leandro Campos",IMP:"Leandro Campos",BAR:"Mato Grosso",PAL:"Leandro Campos",MOZ:"Sergio Adriano",PGM:"Leandro Campos",SFX:"Leandro Campos",FAP:"Annapaulla Garcia",FCB:"Mato Grosso",URU:"Sergio Adriano",MOR:"Nabio Barros",CON:"Mato Grosso",FOR:"Nabio Barros",JUS:"Sergio Adriano",XRA:"Leandro Campos",POR:"Sergio Adriano",PLA:"Mato Grosso",CAN:"Mato Grosso",GUR:"Sergio Adriano",RIA:"Sergio Adriano",ALT:"Leandro Campos"};
const SIG={};for(const [n,[s,l,r]] of Object.entries(BASE))SIG[s]={n,l,r,g:RGN[s]||""};
const sigla=v=>{const s=String(v??"").trim().replace(/^F/i,"");return BASE[s]?BASE[s][0]:String(v??"").trim().toUpperCase()};
const nomeF=s=>SIG[s]?`${s} – ${SIG[s].l}`:s;
const E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const R$=v=>v==null?"—":v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const P=(v,d=1)=>v==null||!isFinite(v)?"—":v.toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d})+"%";
const N=(v,d=1)=>v==null?"—":v.toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d});
const DT=d=>d?new Date(d).toLocaleDateString("pt-BR",{timeZone:"UTC"}):"—";

/* ---------- leitura das planilhas ---------- */
let XL=null;
function carregaXLSX(){
 if(window.XLSX)return Promise.resolve(window.XLSX);
 if(XL)return XL;
 XL=new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
  s.integrity="sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw";s.crossOrigin="anonymous";
  s.onload=()=>ok(window.XLSX);s.onerror=()=>{XL=null;no(new Error("não foi possível carregar o leitor de planilhas; verifique a internet"))};document.head.appendChild(s)});
 return XL;
}
const sem=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9 ]+/g," ").replace(/\b(LTDA|LTD|ME|EPP|EIRELI|S A|SA|CIA|E|DE|DA|DO|DOS|DAS|COM|REP)\b/g," ").replace(/\s+/g," ").trim();
const chave=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const nBR=v=>{if(v==null||v==="")return 0;if(typeof v==="number")return v;const s=String(v).trim().replace(/\s/g,"").replace(/^R\$/,"");const n=Number(s.includes(",")?s.replace(/\./g,"").replace(",","."):s);if(!isFinite(n))throw new Error("número inválido: "+v);return n};
const dBR=v=>{if(v==null||v==="")return null;
 if(Object.prototype.toString.call(v)==="[object Date]"){if(isNaN(v))throw new Error("data inválida");return Date.UTC(v.getUTCFullYear(),v.getUTCMonth(),v.getUTCDate()+(v.getUTCHours()>=12?1:0))}
 if(typeof v==="number"){const d=XLSX.SSF.parse_date_code(v);return Date.UTC(d.y,d.m-1,d.d)}
 const t=String(v).trim();let m=t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);if(m)return Date.UTC(+m[3],+m[2]-1,+m[1]);
 m=t.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return Date.UTC(+m[1],+m[2]-1,+m[3]);
 m=t.match(/^(\d{1,2})\/(\d{4})$/);if(m)return Date.UTC(+m[2],+m[1]-1,1);
 throw new Error("data inválida: "+t)};
async function linhas(file){
 const X=await carregaXLSX();const buf=await file.arrayBuffer();
 let wb;if(/\.(csv|txt)$/i.test(file.name||"")){let t;try{t=new TextDecoder("utf-8",{fatal:true}).decode(buf)}catch(e){t=new TextDecoder("windows-1252").decode(buf)}wb=X.read(t.replace(/^\uFEFF/,""),{type:"string",raw:true})}
 else wb=X.read(buf,{cellDates:true});const ws=wb.Sheets[wb.SheetNames[0]];if(!ws)throw new Error("planilha vazia");
 return X.utils.sheet_to_json(ws,{defval:null,raw:true}).map(r=>{const o={};for(const k in r)o[chave(k)]=r[k];return o}).filter(r=>Object.values(r).some(v=>v!=null&&String(v).trim()!==""));
}
const REQ=["numero","filial","tipo","razaosocial","dtsolicitacao","status"];
const CV=["atcerc","codvendedor","filial","comissaor","custosadv","custosmanut","custoscombust","custototalr","totalvendasr"];
function tipoArquivo(rows){
 if(!rows.length)return {tipo:null,erro:"a planilha não tem linhas"};
 const k=new Set(rows.flatMap(r=>Object.keys(r)));const f=c=>c.filter(x=>!k.has(x));const a=f(REQ),b=f(CV);
 if(!a.length)return {tipo:"req"};if(!b.length)return {tipo:"cv"};
 const q=a.length<=b.length?["Requisição de terceirização",a]:["Custo ERC x Venda",b];
 return {tipo:null,erro:`parece a planilha "${q[0]}", mas faltam as colunas: ${q[1].join(", ")}`};
}
function processa(reqRows,cvRows){
 const erros=[],alertas=[],ev=[],ercs=[];
 reqRows.forEach((r,i)=>{try{
  const t=String(r.tipo||"").toLowerCase();
  const tipo=t.startsWith("solicita")&&t.includes("contrata")?"entrada":t.startsWith("deslig")?"saida":t.startsWith("acerto")?"novo_contrato":t.startsWith("altera")?"alteracao":t.startsWith("transf")?"transferencia":"outro";
  const nome=String(r.razaosocial||"").replace(/\s+/g," ").trim();
  ev.push({num:String(r.numero??"").trim(),filial:sigla(r.filial),tipo,tipoTxt:String(r.tipo||"").trim(),nome,k:sem(nome),cod:r.codigoerc??r.codigo??r.coderc??r.atc??null,data:dBR(r.dtsolicitacao),fin:/finaliz/i.test(r.status||""),status:String(r.status||"").trim()});
 }catch(e){erros.push(`Requisições, linha ${i+2}: ${e.message}`)}});
 cvRows.forEach((r,i)=>{try{
  if(!String(r.atcerc??"").trim())return;
  const [cod,...n]=String(r.atcerc||"").split(" - ");const nome=n.join(" - ").replace(/\s+/g," ").trim();if(!nome)return;
  const o={cod:cod.trim(),vend:String(r.codvendedor??""),filial:sigla(r.filial),nome,k:sem(nome),
   comissao:nBR(r.comissaor),adv:nBR(r.custosadv),manut:nBR(r.custosmanut),comb:nBR(r.custoscombust),total:nBR(r.custototalr),vendas:nBR(r.totalvendasr),
   qtd:r.qtdvendas!=null?nBR(r.qtdvendas):null,entrada:dBR(r.contratacao),saida:dBR(r.distrato),meses:r.mestrablhado??r.mestrabalhado??r.mesestrabalhados??null};
  const soma=o.comissao+o.adv+o.manut+o.comb;if(Math.abs(soma-o.total)>0.05)alertas.push(`${nome}: custo total ${R$(o.total)} é diferente da soma das parcelas (${R$(soma)}).`);
  if(o.entrada&&o.saida&&o.saida<o.entrada)alertas.push(`${nome}: distrato antes da contratação.`);
  ercs.push(o)}catch(e){erros.push(`Custo x venda, linha ${i+2}: ${e.message}`)}});
 return {ev,ercs,erros,alertas};
}

/* ---------- regras ---------- */
const ym=d=>{const x=new Date(d);return x.getUTCFullYear()*12+x.getUTCMonth()};
function analisa(R){
 const avisos=[];const fin=R.ev.filter(e=>e.fin);
 const semNome=fin.filter(e=>!e.k&&(e.tipo==="entrada"||e.tipo==="saida"));
 if(semNome.length)avisos.push(`Requisições finalizadas sem razão social (não ligam a nenhum ERC): ${semNome.map(e=>`${e.num} (${e.filial})`).join(", ")}.`);
 const transf=fin.filter(e=>e.tipo==="transferencia");
 if(transf.length)avisos.push(`Transferências de filial (não contam como contratação nem desligamento; o ERC passa a contar na filial de destino a partir da data): ${transf.map(e=>`${e.nome||e.num} (para ${e.filial}, ${DT(e.data)})`).join("; ")}.`);
 const desconhecidas=[...new Set(R.ev.filter(e=>!SIG[e.filial]).map(e=>e.filial))];
 if(desconhecidas.length)avisos.push(`Filiais que não estão na Base Regionais: ${desconhecidas.join(", ")}.`);
 const filiais=[...new Set(fin.map(e=>e.filial).concat(R.ercs.map(c=>c.filial)))].filter(Boolean).sort();
 const pessoas={};const dupl=[];
 for(const f of filiais){
  const mp=new Map();
  const evs=fin.filter(e=>e.filial===f&&e.k).sort((a,b)=>a.data-b.data);
  for(const e of evs){const p=mp.get(e.k)||{nome:e.nome,ev:[],renov:false};if(e.tipo==="novo_contrato")p.renov=true;if(e.tipo==="entrada"||e.tipo==="saida")p.ev.push({t:e.tipo,d:e.data});if(e.tipo==="transferencia"&&!p.ev.length)p.ev.push({t:"entrada",d:e.data,tr:1});mp.set(e.k,p)}
  for(const c of R.ercs.filter(x=>x.filial===f&&x.k)){const p=mp.get(c.k)||{nome:c.nome,ev:[],renov:false};
   if(!p.ev.some(x=>x.t==="entrada")&&c.entrada&&!p.renov)p.ev.unshift({t:"entrada",d:c.entrada,cv:1});
   if(!p.ev.some(x=>x.t==="saida")&&c.saida)p.ev.push({t:"saida",d:c.saida,cv:1});
   p.ev.sort((a,b)=>a.d-b.d);mp.set(c.k,p)}
  for(const p of mp.values()){const per=[];let ab=null;
   for(const x of p.ev){
    if(x.t==="entrada"){if(ab){dupl.push(`${p.nome} (${f}): entrada repetida em ${DT(x.d)}`);continue}ab={e:x.d,s:null,tr:x.tr};per.push(ab)}
    else{if(ab){ab.s=x.d;ab=null}else if(!per.length)per.push({e:null,s:x.d});else dupl.push(`${p.nome} (${f}): desligamento repetido em ${DT(x.d)}`)}}
   if(!per.length)per.push({e:null,s:null,so:1});
   p.per=per}
  pessoas[f]=mp;
 }
 if(dupl.length)avisos.push(`Movimentos repetidos, contados uma vez só: ${dupl.join("; ")}.`);
 return {filiais,pessoas,avisos};
}
function turnover(mp,ano){
 const meses=[];let semInicio=0;
 let soMov=0;for(const p of mp.values()){if(p.per[0].so)soMov++;else if(p.per[0].e==null)semInicio++}
 for(let m=ano*12;m<ano*12+12;m++){
  let hi=0,hf=0,adm=0,des=0;
  for(const p of mp.values())for(const q of p.per){
   const e=q.e==null?-Infinity:ym(q.e),s=q.s==null?Infinity:ym(q.s);
   if(e<m&&s>=m)hi++;if(e<=m&&s>m)hf++;if(e===m&&!q.tr)adm++;if(s===m)des++;}
  const med=(hi+hf)/2;meses.push({m:`${String(m%12+1).padStart(2,"0")}/${ano}`,hi,hf,adm,des,t:med?((adm+des)/2)/med*100:null});
 }
 const adm=meses.reduce((a,x)=>a+x.adm,0),des=meses.reduce((a,x)=>a+x.des,0),med=meses.reduce((a,x)=>a+(x.hi+x.hf)/2,0)/12;
 return {meses,adm,des,med,t:med?((adm+des)/2)/med*100:null,ts:med?des/med*100:null,semInicio,soMov};
}

/* ---------- estado e telas ---------- */
let FIL={r:"",g:"",f:""};
const passa=f=>(!FIL.r||SIG[f]?.r===FIL.r)&&(!FIL.g||SIG[f]?.g===FIL.g)&&(!FIL.f||f===FIL.f);
const txtFiltro=()=>[FIL.r&&`Região ${FIL.r}`,FIL.g&&`Regional ${FIL.g}`,FIL.f&&`Filial ${nomeF(FIL.f)}`].filter(Boolean).join(" · ");
let ARQ={req:null,cv:null},ROWS={req:[],cv:[]},RES=null,AN=null,ANO=null,FSEL=null,HIST=[],ATUAL=null;
const $=s=>document.getElementById(s);
function estrutura(){return`<div id="erc">
<div class="ehd"><h2>Terceirização</h2><p class="dica">Envie a planilha de <b>requisições de terceirização</b> e, se tiver, a de <b>custo ERC x venda</b>. O site reconhece cada uma sozinho, em .xls, .xlsx ou .csv. Nada é gravado até você clicar em "Salvar importação".</p></div>
<div class="eup">
 <div class="edrop" id="eDrop" tabindex="0" role="button" aria-label="Escolher planilhas"><b>📂 Escolher ou arrastar as planilhas</b><small>Pode mandar as duas de uma vez</small></div>
 <input type="file" id="eFile" class="hide" accept=".xls,.xlsx,.csv" multiple>
 <div class="earq"><div id="eReq" class="eq">Requisições: <em>não enviada</em></div><div id="eCv" class="eq">Custo x venda: <em>não enviada</em></div></div>
 <div class="ebt"><button type="button" class="p" id="eProc" disabled>Processar</button><button type="button" id="eSalva" disabled>Salvar importação</button><button type="button" id="eLimpa">Limpar</button></div>
</div>
<div class="ehist"><label for="eHist">Importações salvas</label><select class="f" id="eHist"><option value="">Carregando…</option></select></div>
<p class="dica" id="eSt" role="status"></p>
<div id="eRes"></div></div>`}
function status(t){const e=$("eSt");if(e)e.textContent=t||""}
function mostraArq(){
 const f=(k,r)=>ARQ[k]?`<b>${E(ARQ[k])}</b> · ${ROWS[k].length} linhas ✓`:"<em>não enviada</em>";
 $("eReq").innerHTML="Requisições: "+f("req");$("eCv").innerHTML="Custo x venda: "+f("cv");
 $("eProc").disabled=!ROWS.req.length&&!ROWS.cv.length;
}
async function recebe(files){
 for(const file of files){
  if(file.size>15e6){msg(`${file.name}: arquivo maior que 15 MB.`);continue}
  status(`Lendo ${file.name}…`);
  try{const rows=await linhas(file);const t=tipoArquivo(rows);
   if(!t.tipo){msg(`${file.name}: ${t.erro}.`);continue}
   ARQ[t.tipo]=file.name;ROWS[t.tipo]=rows;
  }catch(e){msg(`${file.name}: ${e.message}`)}
 }
 status("");mostraArq();
}
function processar(){
 try{RES=processa(ROWS.req,ROWS.cv);}catch(e){msg("Erro ao processar: "+e.message);return}
 ATUAL={titulo:`${ARQ.req||"—"} + ${ARQ.cv||"—"}`,arquivos:{...ARQ},criado_em:new Date().toISOString()};
 abreRes();$("eSalva").disabled=!A.podeEditar()||!!RES.erros.length;
 if(!A.podeEditar())status("Modo de consulta: só administradores e auditores salvam importações.");
}
/* liga nomes escritos de forma diferente nas duas planilhas (abreviações), sempre dentro da mesma filial */
const tokOk=(a,b)=>a===b||(a.length>=3&&b.length>=3&&(a.startsWith(b)||b.startsWith(a)))||(a.length>=5&&b.length>=5&&a.slice(0,5)===b.slice(0,5))||((a.length===1||b.length===1)&&a[0]===b[0]);
function nota(x,y){const A=x.split(" "),B=y.split(" ");if(!A[0]||!B[0]||!tokOk(A[0],B[0]))return 0;
 const usa=new Set();let ok=0;for(const a of A){const j=B.findIndex((b,i)=>!usa.has(i)&&tokOk(a,b));if(j>=0){usa.add(j);ok++}}return ok/Math.max(A.length,B.length)}
function ligaNomes(){
 const ks=new Set(RES.ercs.map(c=>c.k));RES.ligados=[];RES.soltos=[];const feitos={};
 for(const e of RES.ev){if(!e.fin||!e.k||ks.has(e.k))continue;
  const ck=e.filial+"|"+e.k;
  if(!(ck in feitos)){let best=null,bn=0,emp=false;
   for(const c of RES.ercs){if(c.filial!==e.filial)continue;const n=nota(e.k,c.k);if(n>bn){bn=n;best=c;emp=false}else if(n===bn&&n>0&&best&&best.k!==c.k)emp=true}
   feitos[ck]=bn>=0.75&&!emp?best:null;
   if(feitos[ck])RES.ligados.push(`${e.nome} → ${feitos[ck].nome} (${e.filial})`)}
  const c=feitos[ck];if(c){e.k=c.k;e.ligado=c.nome}
  else if(e.tipo==="entrada"||e.tipo==="saida"||e.tipo==="transferencia")RES.soltos.push(e)}
}
function abreRes(){
 ligaNomes();AN=analisa(RES);mesesTrab();
 const anos=[...new Set(RES.ev.filter(e=>e.data).map(e=>new Date(e.data).getUTCFullYear()))].sort();
 if(!anos.length)anos.push(new Date().getFullYear());
 if(!anos.includes(ANO))ANO=anos[anos.length-1];FSEL=null;CF=null;FIL={r:"",g:"",f:""};desenha(anos);
}
const MESN=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"],mesTxt=r=>MESN[r%12]+"/"+Math.floor(r/12);
let REF=null,INI0=null,CF=null;
function mesesTrab(){
 const d=new Date(ATUAL?.criado_em||Date.now());REF=d.getUTCFullYear()*12+d.getUTCMonth()-1;
 const ds=RES.ev.filter(e=>e.data).map(e=>ym(e.data));
 INI0=ds.length?Math.floor(Math.min(...ds)/12)*12:REF-REF%12;
 if(ds.length)REF=Math.max(REF,Math.min(Math.max(...ds),REF+1));
 for(const c of RES.ercs){
  const todos=RES.ev.filter(e=>e.fin&&e.k&&e.k===c.k&&e.data).sort((a,b)=>a.data-b.data);
  const tr=todos.filter(e=>e.tipo==="transferencia");
  const ev=tr.length?todos:todos.filter(e=>e.filial===c.filial);
  let ini=c.entrada,fim=c.saida,fi=ini?"planilha de custo":null;
  if(!ini){const e=ev.find(e=>e.tipo==="entrada");if(e){ini=e.data;fi="contratação"}}
  if(!fim){const s=ev.filter(e=>e.tipo==="saida"&&(!ini||e.data>=ini)).pop();if(s)fim=s.data}
  const a=ini?Math.max(ym(ini),INI0):INI0,b=fim?Math.min(ym(fim),REF):REF;
  c.ini=ini||null;c.fim=fim||null;c.mesesFonte=fi;c.mesesCalc=Math.max(0,b-a+1);
  c.seg=[{f:c.filial,m:c.mesesCalc}];c.transf=null;
  if(tr.length){
   const t0=tr[0];const antes=todos.find(e=>e.tipo!=="transferencia"&&e.filial!==t0.filial&&e.data<t0.data);
   let orig=antes?antes.filial:(c.filial!==t0.filial?c.filial:null);
   const seg=[];let cur=a,f=orig;
   for(const t of tr){const m=Math.max(a,Math.min(ym(t.data),b+1));if(m>cur)seg.push({f,m:m-cur});cur=m;f=t.filial}
   if(b>=cur)seg.push({f,m:b-cur+1});
   c.transf={para:tr.at(-1).filial,data:tr.at(-1).data,orig};
   c.seg=seg.map(x=>({f:x.f||c.filial,m:x.m,semOrig:!x.f}));
  }
 }
}
/* custo e venda de cada ERC divididos pelos meses em cada filial (transferência) */
function porFilial(lista){
 const M={};
 for(const c of lista){const tm=c.seg.reduce((a,x)=>a+x.m,0);
  const vis=new Set();
  for(const x of c.seg){if(!passa(x.f))continue;const q=tm?x.m/tm:1/c.seg.length;
   const o=M[x.f]||(M[x.f]={f:x.f,n:0,m:0,custo:0,vendas:0});if(!vis.has(x.f)){o.n++;vis.add(x.f)}o.m+=x.m;o.custo+=c.total*q;o.vendas+=c.vendas*q}}
 return Object.values(M).sort((a,b)=>(b.vendas?b.custo/b.vendas:9e9)-(a.vendas?a.custo/a.vendas:9e9));
}
function ercsDaFilial(f,lista){
 const L=[];
 for(const c of lista){const tm=c.seg.reduce((a,x)=>a+x.m,0);const m=c.seg.filter(x=>x.f===f).reduce((a,x)=>a+x.m,0);
  if(!c.seg.some(x=>x.f===f))continue;const q=tm?m/tm:1;L.push({c,m,custo:c.total*q,vendas:c.vendas*q,parte:c.seg.length>1&&new Set(c.seg.map(x=>x.f)).size>1})}
 L.sort((a,b)=>(b.vendas?b.custo/b.vendas:9e9)-(a.vendas?a.custo/a.vendas:9e9));
 const tc=L.reduce((a,x)=>a+x.custo,0),tv=L.reduce((a,x)=>a+x.vendas,0),tm=L.reduce((a,x)=>a+x.m,0);
 return`<div class="ecxb"><b>${E(nomeF(f))}: ${L.length} ERC(s)</b> <small>· do maior para o menor custo sobre a venda</small>
<table class="et"><thead><tr><th>ERC</th><th>Entrada</th><th>Saída</th><th class="n">Meses</th><th class="n">Vendas</th><th class="n">Custo</th><th class="n">Custo / venda</th><th class="n">Venda por mês</th><th class="n">Custo por mês</th></tr></thead><tbody>
${L.map(({c,m,custo,vendas,parte})=>{const r=vendas?custo/vendas*100:null;return`<tr><td><b>${E(c.nome)}</b><br><small>Cód. ERC ${E(c.cod)}${c.vend?` · vendedor ${E(c.vend)}`:""}${parte?" · parte do período nesta filial (transferência)":""}</small></td><td>${c.ini?DT(c.ini):`<small>antes de ${INI0!=null?mesTxt(INI0):""}</small>`}</td><td>${c.fim?DT(c.fim):"<small>ativo</small>"}</td><td class="n">${m}</td><td class="n">${R$(vendas)}</td><td class="n">${R$(custo)}</td><td class="n"><span class="tag ${cor(r)}">${r==null?"sem venda":P(r)}</span></td><td class="n">${m?R$(vendas/m):"—"}</td><td class="n">${m?R$(custo/m):"—"}</td></tr>`}).join("")}
</tbody><tfoot><tr><td><b>Total da filial</b></td><td colspan="2"></td><td class="n">${tm}</td><td class="n">${R$(tv)}</td><td class="n">${R$(tc)}</td><td class="n"><b>${P(tv?tc/tv*100:null)}</b></td><td class="n">${tm?R$(tv/tm):"—"}</td><td class="n">${tm?R$(tc/tm):"—"}</td></tr></tfoot></table>
<button type="button" class="ecxf">Fechar ${E(f)}</button></div>`;
}
function custoFilial(lista){
 const L=porFilial(lista);if(!L.length)return"";
 const t=L.reduce((a,x)=>({n:a.n+x.n,m:a.m+x.m,custo:a.custo+x.custo,vendas:a.vendas+x.vendas}),{n:0,m:0,custo:0,vendas:0});
 return`<h3>Custo da terceirização por filial</h3><p class="dica"><b>Clique numa filial para abrir os ERCs dela com o custo x venda de cada um.</b> Soma dos ERCs de cada filial. Meses = soma dos meses trabalhados dos ERCs. Quando um ERC é transferido, o custo e a venda dele são divididos entre as filiais pelos meses em cada uma.</p>
<div class="etw"><table class="et"><thead><tr><th>Filial</th><th class="n">ERCs</th><th class="n">Meses trabalhados</th><th class="n">Vendas</th><th class="n">Custo</th><th class="n">Custo / venda</th><th class="n">Custo por ERC por mês</th><th class="n">Venda por ERC por mês</th></tr></thead><tbody>
${L.map(x=>{const r=x.vendas?x.custo/x.vendas*100:null;return`<tr data-cf="${E(x.f)}" tabindex="0" title="Clique para ver os ERCs da filial"${x.f===CF?' class="sel"':""}><td><b>${x.f===CF?"▾":"▸"} ${E(nomeF(x.f))}</b></td><td class="n">${x.n}</td><td class="n">${x.m}</td><td class="n">${R$(x.vendas)}</td><td class="n">${R$(x.custo)}</td><td class="n"><span class="tag ${cor(r)}">${r==null?"sem venda":P(r)}</span></td><td class="n">${x.m?R$(x.custo/x.m):"—"}</td><td class="n">${x.m?R$(x.vendas/x.m):"—"}</td></tr>${x.f===CF?`<tr class="ecx"><td colspan="8">${ercsDaFilial(x.f,lista)}</td></tr>`:""}`}).join("")}
</tbody><tfoot><tr><td><b>Total</b></td><td class="n">${t.n}</td><td class="n">${t.m}</td><td class="n">${R$(t.vendas)}</td><td class="n">${R$(t.custo)}</td><td class="n"><b>${P(t.vendas?t.custo/t.vendas*100:null)}</b></td><td class="n">${t.m?R$(t.custo/t.m):"—"}</td><td class="n">${t.m?R$(t.vendas/t.m):"—"}</td></tr></tfoot></table></div>`;
}
const mesesDe=c=>c.mesesCalc>0?c.mesesCalc:(c.meses!=null&&+c.meses>0?+c.meses:null);
const cor=v=>v==null?"":v>30?"no":v>15?"wa":"ok";
function desenha(anos){
 anos=anos||[...new Set(RES.ev.filter(e=>e.data).map(e=>new Date(e.data).getUTCFullYear()))].sort();
 const T=AN.filiais.filter(passa).map(f=>({f,...turnover(AN.pessoas[f],ANO)})).sort((a,b)=>(b.t??-1)-(a.t??-1));
 const tot={adm:T.reduce((a,x)=>a+x.adm,0),des:T.reduce((a,x)=>a+x.des,0),med:T.reduce((a,x)=>a+x.med,0)};tot.t=tot.med?((tot.adm+tot.des)/2)/tot.med*100:null;tot.ts=tot.med?tot.des/tot.med*100:null;
 const max=Math.max(1,...T.map(x=>x.t||0));
 const nfin=RES.ev.filter(e=>!e.fin);
 const avisos=[...RES.erros.map(x=>["no",x]),...RES.alertas.map(x=>["wa",x]),...AN.avisos.map(x=>["wa",x])];
 if(RES.ligados?.length)avisos.push(["in",`Nomes escritos de forma diferente nas duas planilhas, ligados por semelhança na mesma filial (confira): ${RES.ligados.join("; ")}.`]);
 const sol=(RES.soltos||[]).filter(e=>passa(e.filial));
 if(sol.length&&RES.ercs.length)avisos.push(["wa",`Movimentos que não encontraram o ERC na planilha de custo (nome muito diferente ou ERC sem custo no período): ${sol.map(e=>`${e.nome} (${e.filial}, ${e.tipoTxt.split(" ")[0].toLowerCase()} ${DT(e.data)})`).join("; ")}.`]);
 if(nfin.length)avisos.push(["in",`${nfin.length} requisições não finalizadas ficaram fora das contas (${[...new Set(nfin.map(e=>e.status))].join(", ")}).`]);
 const sc=T.reduce((a,x)=>a+x.semInicio,0);
 if(sc)avisos.push(["in",`${sc} ERCs têm desligamento sem a contratação na planilha: foram considerados ativos desde o início do período.`]);
 const dv=RES.ercs.filter(c=>passa(c.filial)&&c.meses!=null&&c.mesesCalc!=null&&+c.meses!==c.mesesCalc);
 if(dv.length)avisos.push(["in",`${dv.length} ERC(s) com meses trabalhados diferentes da coluna da planilha (${dv.map(c=>c.nome.split(" ").slice(0,2).join(" ")).join(", ")}): o painel usa o cálculo pelas datas.`]);
 const semC=RES.ercs.filter(c=>passa(c.filial)&&!c.ini).length;
 if(semC)avisos.push(["in",`${semC} ERC(s) sem contratação no período: contados como ativos desde ${mesTxt(INI0)}.`]);
 for(const c of RES.ercs.filter(c=>c.transf&&c.seg.some(x=>x.semOrig)&&passa(c.filial)))avisos.push(["wa",`${c.nome}: transferido para ${c.transf.para} em ${DT(c.transf.data)}, mas a filial de origem não aparece nas planilhas; os meses antes da transferência ficaram em ${c.filial}.`]);
 const so=T.reduce((a,x)=>a+x.soMov,0);
 if(so)avisos.push(["in",`${so} ERCs só aparecem em renovação, alteração cadastral ou transferência: foram considerados ativos o período todo.`]);
 const EF=RES.ercs.filter(c=>passa(c.filial));
 const custo=EF.reduce((a,c)=>a+c.total,0),vend=EF.reduce((a,c)=>a+c.vendas,0);
 const op=(l,v)=>l.map(x=>`<option value="${E(x[0])}"${x[0]===v?" selected":""}>${E(x[1])}</option>`).join("");
 const fz=AN.filiais.filter(f=>(!FIL.r||SIG[f]?.r===FIL.r)&&(!FIL.g||SIG[f]?.g===FIL.g));
 const gs=[...new Set(AN.filiais.filter(f=>!FIL.r||SIG[f]?.r===FIL.r).map(f=>SIG[f]?.g).filter(Boolean))].sort();
 $("eRes").innerHTML=`
<div class="ebar"><label>Ano<select class="f" id="eAno">${anos.map(a=>`<option${a===ANO?" selected":""}>${a}</option>`).join("")}</select></label>
<label>Região<select class="f" id="eFr">${op([["","Todas"],["Norte","Norte"],["Sul","Sul"]],FIL.r)}</select></label>
<label>Regional<select class="f" id="eFg">${op([["","Todas"],...gs.map(g=>[g,g])],FIL.g)}</select></label>
<label>Filial<select class="f" id="eFf">${op([["","Todas"],...fz.map(f=>[f,nomeF(f)])],FIL.f)}</select></label>
${FIL.r||FIL.g||FIL.f?`<button type="button" id="eFx">Limpar filtro</button>`:""}</div>
<p class="dica">${E(ATUAL?.titulo||"")}${txtFiltro()?` · <b>Filtro: ${E(txtFiltro())}</b>`:""}</p>
<div class="ekp">
 <div><small>Entradas ${ANO}</small><b>${tot.adm}</b></div><div><small>Saídas ${ANO}</small><b>${tot.des}</b></div>
 <div><small>ERCs ativos em média</small><b>${N(tot.med)}</b></div><div><small>Turnover ${ANO}</small><b>${P(tot.t)}</b></div>
 ${RES.ercs.length?`<div><small>Custo dos ERCs / vendas</small><b>${P(vend?custo/vend*100:null)}</b></div>`:""}
</div>
${avisos.length?`<details class="eav" open><summary>Avisos da leitura (${avisos.length})</summary><ul>${avisos.map(([c,t])=>`<li class="${c}">${E(t)}</li>`).join("")}</ul></details>`:`<p class="ok">Leitura sem avisos.</p>`}
<h3>Turnover por filial – ${ANO}</h3>
<p class="dica">Turnover = (entradas + saídas) ÷ 2 ÷ ERCs ativos em média × 100. Clique numa filial para ver o mês a mês e os custos.</p>
<div class="etw"><table class="et"><thead><tr><th>Filial</th><th>Região / regional</th><th class="n">Entradas</th><th class="n">Saídas</th><th class="n">Ativos (média)</th><th>Turnover</th><th class="n">Turnover de saída</th></tr></thead><tbody>
${T.map(x=>`<tr data-f="${E(x.f)}" tabindex="0"${x.f===FSEL?' class="sel"':""}><td><b>${E(nomeF(x.f))}</b></td><td>${E(SIG[x.f]?.r||"")}<br><small>${E(SIG[x.f]?.g||"")}</small></td><td class="n">${x.adm}</td><td class="n">${x.des}</td><td class="n">${N(x.med)}</td><td><div class="eb"><span style="width:${(x.t||0)/max*100}%"></span><em>${P(x.t)}</em></div></td><td class="n">${P(x.ts)}</td></tr>`).join("")}
</tbody><tfoot><tr><td><b>Total</b></td><td></td><td class="n">${tot.adm}</td><td class="n">${tot.des}</td><td class="n">${N(tot.med)}</td><td><b>${P(tot.t)}</b></td><td class="n">${P(tot.ts)}</td></tr></tfoot></table></div>
<div id="eDet"></div>
${FIL.f?"":EF.length?custoFilial(RES.ercs)+custos(EF,txtFiltro()?"Custo individual por vendedor (filtro aplicado)":"Custo individual por vendedor (todas as filiais)"):RES.ercs.length?`<p class="dica">A planilha de custo x venda não tem ERCs no filtro escolhido.</p>`:""}`;
 const muda=()=>{FIL={r:$("eFr").value,g:$("eFg").value,f:$("eFf").value};if(FIL.g&&!AN.filiais.some(f=>(!FIL.r||SIG[f]?.r===FIL.r)&&SIG[f]?.g===FIL.g))FIL.g="";if(FIL.f&&!passa(FIL.f))FIL.f="";FSEL=FIL.f||null;desenha(anos)};
 $("eFr").onchange=muda;$("eFg").onchange=muda;$("eFf").onchange=muda;if($("eFx"))$("eFx").onclick=()=>{FIL={r:"",g:"",f:""};FSEL=null;desenha(anos)};
 $("eAno").onchange=e=>{ANO=+e.target.value;desenha(anos)};
 for(const tr of document.querySelectorAll("#eRes tr[data-f]")){const go=()=>{FSEL=tr.dataset.f;desenha(anos);$("eDet").scrollIntoView?.({behavior:"smooth",block:"start"})};tr.onclick=go;tr.onkeydown=e=>{if(e.key==="Enter")go()}}
 for(const tr of document.querySelectorAll("#eRes tr[data-cf]")){const go=()=>{CF=CF===tr.dataset.cf?null:tr.dataset.cf;desenha(anos);const n=CF&&document.querySelector(`#eRes tr[data-cf="${CF}"]`);n?.scrollIntoView?.({behavior:"smooth",block:"start"})};tr.onclick=go;tr.onkeydown=e=>{if(e.key==="Enter")go()}}
 for(const b of document.querySelectorAll("#eRes .ecxf"))b.onclick=()=>{CF=null;desenha(anos)};
 if(FSEL)detalhe(FSEL);
}
function custos(lista,tit){
 const ms=mesesDe;
 const L=[...lista].sort((a,b)=>(b.vendas?b.total/b.vendas:9e9)-(a.vendas?a.total/a.vendas:9e9));
 const tc=L.reduce((a,c)=>a+c.total,0),tv=L.reduce((a,c)=>a+c.vendas,0);
 return`<h3>${E(tit)}</h3><p class="dica">A planilha de custo traz o total de cada ERC no período. Os meses trabalhados vêm da planilha de requisições: da contratação (ou de ${INI0!=null?mesTxt(INI0):"janeiro"}, para quem já trabalhava antes) até o desligamento, ou até ${REF!=null?mesTxt(REF):"o último mês"} para quem continua ativo. Acerto de contrato e alteração cadastral não mudam a conta. Faixas: até 15% verde, de 15% a 30% amarelo, acima de 30% vermelho.</p>
<div class="etw"><table class="et"><thead><tr><th>ERC</th><th>Filial</th><th>Entrada</th><th>Saída</th><th class="n">Meses</th><th class="n">Vendas</th><th class="n">Custo</th><th class="n">Custo / venda</th><th class="n">Venda por mês</th><th class="n">Custo por mês</th></tr></thead><tbody>
${L.map(c=>{const r=c.vendas?c.total/c.vendas*100:null,m=ms(c);return`<tr><td><b>${E(c.nome)}</b><br><small>Cód. ERC ${E(c.cod)}${c.vend?` · vendedor ${E(c.vend)}`:""}</small>${c.transf?`<br><small>Transferido para ${E(c.transf.para)} em ${DT(c.transf.data)}</small>`:""}</td><td>${E(c.filial)}</td><td>${c.ini?DT(c.ini):`<small>ativo antes de ${INI0!=null?mesTxt(INI0):""}</small>`}</td><td>${c.fim?DT(c.fim):"<small>ativo</small>"}</td><td class="n">${m??"—"}${c.meses!=null&&c.mesesCalc!=null&&+c.meses!==c.mesesCalc?`<br><small title="Valor da coluna Mês trabalhado">planilha: ${E(c.meses)}</small>`:""}</td><td class="n">${R$(c.vendas)}</td><td class="n">${R$(c.total)}</td><td class="n"><span class="tag ${cor(r)}">${r==null?"sem venda":P(r)}</span></td><td class="n">${m?R$(c.vendas/m):"—"}</td><td class="n">${m?R$(c.total/m):"—"}</td></tr>`}).join("")}
</tbody><tfoot><tr><td><b>Total</b></td><td colspan="4"></td><td class="n">${R$(tv)}</td><td class="n">${R$(tc)}</td><td class="n"><b>${P(tv?tc/tv*100:null)}</b></td><td colspan="2"></td></tr></tfoot></table></div>`;
}
function detalhe(f){
 const t=turnover(AN.pessoas[f],ANO);const mov=RES.ev.filter(e=>e.filial===f&&e.data&&new Date(e.data).getUTCFullYear()===ANO).sort((a,b)=>a.data-b.data);
 const cs=RES.ercs.filter(c=>c.filial===f);
 const TX={entrada:"Contratação",saida:"Desligamento",novo_contrato:"Renovação de contrato",alteracao:"Alteração cadastral",transferencia:"Transferência de filial",outro:"Outro"};
 $("eDet").innerHTML=`<div class="edt"><div class="edh"><h3>${E(nomeF(f))} – ${ANO}</h3><button type="button" id="eFecha">Fechar</button></div>
<div class="etw"><table class="et"><thead><tr><th>Mês</th><th class="n">Ativos no início</th><th class="n">Entradas</th><th class="n">Saídas</th><th class="n">Ativos no fim</th><th class="n">Turnover do mês</th></tr></thead><tbody>
${t.meses.map(m=>`<tr><td>${m.m}</td><td class="n">${m.hi}</td><td class="n">${m.adm}</td><td class="n">${m.des}</td><td class="n">${m.hf}</td><td class="n">${P(m.t)}</td></tr>`).join("")}</tbody>
<tfoot><tr><td><b>Ano</b></td><td></td><td class="n">${t.adm}</td><td class="n">${t.des}</td><td class="n">média ${N(t.med)}</td><td class="n"><b>${P(t.t)}</b></td></tr></tfoot></table></div>
<h4>Movimentos de ${ANO}</h4>
${mov.length?`<div class="etw"><table class="et"><thead><tr><th>Data</th><th>Requisição</th><th>Tipo</th><th>ERC</th><th>Situação</th></tr></thead><tbody>${mov.map(e=>`<tr${e.fin?"":' class="mu"'}><td>${DT(e.data)}</td><td>${E(e.num)}</td><td>${E(TX[e.tipo]||e.tipoTxt)}</td><td>${E(e.nome||"(sem nome)")}</td><td>${E(e.status)}</td></tr>`).join("")}</tbody></table></div>`:`<div class="vz">Nenhum movimento neste ano.</div>`}
${cs.length?custos(cs,"Custo individual por vendedor da filial"):`<p class="dica">A planilha de custo x venda enviada não tem ERCs desta filial.</p>`}</div>`;
 $("eFecha").onclick=()=>{FSEL=null;desenha()};
}

/* ---------- salvar e reabrir ---------- */
const enxuga=R=>({ev:R.ev.map(({num,filial,tipo,tipoTxt,nome,data,fin,status,cod})=>({num,filial,tipo,tipoTxt,nome,data,fin,status,cod})),ercs:R.ercs,erros:R.erros,alertas:R.alertas});
async function salvar(){
 if(!RES)return;$("eSalva").disabled=true;status("Salvando…");
 const {data:u}=await sb.auth.getUser();
 const {data,error}=await sb.from("erc_importacoes").insert({titulo:ATUAL.titulo.slice(0,200),arquivos:ATUAL.arquivos,dados:enxuga(RES),criado_por:u?.user?.id}).select("id,criado_em,titulo").single();
 if(error){status("");msg("Não foi possível salvar: "+error.message);$("eSalva").disabled=false;return}
 status("");msg("Importação salva.",true);await historico(data.id);
}
async function historico(sel){
 const {data,error}=await sb.from("erc_importacoes").select("id,criado_em,titulo").order("criado_em",{ascending:false}).limit(30);
 const s=$("eHist");if(!s)return;
 if(error){s.innerHTML=`<option value="">Não foi possível carregar</option>`;return}
 HIST=data||[];s.innerHTML=`<option value="">${HIST.length?"Escolha para reabrir…":"Nenhuma importação salva ainda"}</option>`+HIST.map(h=>`<option value="${h.id}"${h.id===sel?" selected":""}>${new Date(h.criado_em).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"})} – ${E(h.titulo)}</option>`).join("");
}
async function reabre(id){
 if(!id)return;status("Abrindo…");
 const {data,error}=await sb.from("erc_importacoes").select("*").eq("id",id).single();status("");
 if(error){msg("Não foi possível abrir: "+error.message);return}
 const d=data.dados||{};RES={ev:(d.ev||[]).map(e=>({...e,k:sem(e.nome)})),ercs:(d.ercs||[]).map(c=>({...c,k:sem(c.nome)})),erros:d.erros||[],alertas:d.alertas||[]};
 ATUAL={titulo:data.titulo,arquivos:data.arquivos,criado_em:data.criado_em};$("eSalva").disabled=true;abreRes();
}
function liga(){
 const fi=$("eFile"),dr=$("eDrop");
 dr.onclick=()=>fi.click();dr.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fi.click()}};
 fi.onchange=()=>{recebe([...fi.files]);fi.value=""};
 dr.ondragover=e=>{e.preventDefault();dr.classList.add("on")};dr.ondragleave=()=>dr.classList.remove("on");
 dr.ondrop=e=>{e.preventDefault();dr.classList.remove("on");recebe([...e.dataTransfer.files])};
 $("eProc").onclick=processar;$("eSalva").onclick=salvar;
 $("eLimpa").onclick=()=>{ARQ={req:null,cv:null};ROWS={req:[],cv:[]};RES=null;$("eRes").innerHTML="";$("eSalva").disabled=true;$("eHist").value="";mostraArq();status("")};
 $("eHist").onchange=e=>reabre(+e.target.value);
}

/* ---------- estilo ---------- */
const st=document.createElement("style");st.textContent=`
#erc h2{margin:6px 0 4px}#erc h3{margin:22px 0 4px}#erc h4{margin:16px 0 6px}
#erc .eup{display:grid;gap:12px;background:var(--card);border:1px solid var(--ln);border-radius:14px;padding:16px;margin:12px 0}
#erc .edrop{border:2px dashed var(--ln);border-radius:12px;padding:22px;text-align:center;cursor:pointer;display:grid;gap:4px}
#erc .edrop.on,#erc .edrop:hover{border-color:var(--az);background:rgba(61,155,224,.08)}#erc .edrop small{color:var(--mut)}
#erc .earq{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px}#erc .eq{font-size:14px;color:var(--mut)}#erc .eq b{color:#fff}
#erc .ebt{display:flex;flex-wrap:wrap;gap:8px}#erc .ehist{max-width:560px}
#erc .ebar{display:flex;align-items:end;gap:12px;flex-wrap:wrap;margin-top:8px}#erc .ebar label{max-width:240px;margin:0}#erc .ebar label:first-child{max-width:110px}
#erc .ekp{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:14px 0}
#erc .ekp div{background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:12px 14px}#erc .ekp small{display:block;color:var(--mut);font-size:13px}#erc .ekp b{font-size:28px;font-variant-numeric:tabular-nums}
#erc .eav{background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:10px 14px}#erc .eav summary{cursor:pointer;font-weight:600}
#erc .eav ul{margin:8px 0 0;padding-left:20px;display:grid;gap:6px}#erc .eav li{text-align:justify;font-size:14px}#erc li.no{color:#ff9b93}#erc li.wa{color:#ffd27a}#erc li.in{color:var(--mut)}#erc p.ok{color:#7fe0a7}
#erc .etw{overflow-x:auto;border:1px solid var(--ln);border-radius:12px;background:var(--card)}
#erc .et{width:100%;border-collapse:collapse;font-size:14px}#erc .et th,#erc .et td{padding:8px 10px;border-bottom:1px solid var(--ln);text-align:left;vertical-align:top}
#erc .et th{color:var(--mut);font-weight:600;white-space:nowrap}#erc .et .n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
#erc .et tfoot td{border-bottom:0;background:rgba(61,155,224,.08)}#erc .et tr[data-f],#erc .et tr[data-cf]{cursor:pointer}#erc .et tr[data-cf]:hover{background:rgba(61,155,224,.14)}#erc tr.ecx>td{background:rgba(61,155,224,.06);padding:10px}#erc .ecxb .et{margin:8px 0}#erc .ecxb .et td,#erc .ecxb .et th{font-size:.92em}#erc .et tr[data-f]:hover,#erc .et tr.sel{background:rgba(61,155,224,.14)}#erc .et tr.mu{color:var(--mut)}
#erc .et small{color:var(--mut)}#erc .eb{display:flex;align-items:center;gap:8px;min-width:170px}#erc .eb span{display:block;height:10px;border-radius:0 4px 4px 0;background:var(--az);min-width:2px}#erc .eb em{font-style:normal;font-variant-numeric:tabular-nums;white-space:nowrap}
#erc .tag{display:inline-block;padding:2px 8px;border-radius:999px;font-weight:600}#erc .tag.ok{background:rgba(47,179,106,.2);color:#7fe0a7}#erc .tag.wa{background:rgba(224,163,33,.2);color:#ffd27a}#erc .tag.no{background:rgba(224,90,79,.22);color:#ff9b93}
#erc .edt{margin-top:18px;padding:14px;border:1px solid var(--az);border-radius:14px;background:rgba(10,20,36,.5)}#erc .edh{display:flex;justify-content:space-between;align-items:center;gap:10px}#erc .edh h3{margin:0}
#erc .eb{display:grid;grid-template-columns:minmax(60px,1fr) auto;min-width:150px}
`;document.head.appendChild(st);

A.ERC={estado:()=>({RES,AN,ANO,FSEL,ATUAL,FIL}),turnover,nomeF,SIG,passa,txtFiltro,mesesDe,porFilial,INI:()=>INI0};
/* ---------- rota ---------- */
const sec=document.createElement("section");sec.id="vErc";sec.className="w pg hide";
sec.innerHTML=`<a href="#inicio" class="vt">← Início</a><div id="ercBox"></div>`;
document.querySelector("#app").insertBefore(sec,document.querySelector("#vSenha"));
A.VIEWS.push("vErc");
let pronto=false;
function abre(){if(!pronto){$("ercBox").innerHTML=estrutura();liga();pronto=true;mostraArq()}historico(ATUAL&&ATUAL.id)}
const ant=window.APP_ROTA;
window.APP_ROTA=h=>{
 if(h==="erc"){
  if(!A.temMod("erc_custos")){location.hash="#inicio";msg("Você não tem acesso a este painel.");return true}
  A.mostra("vErc");abre();return true;
 }
 return ant?ant(h):false;
};
}
}
