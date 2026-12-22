/* Agroquima Auditoria – Custo de empilhadeiras (cadastro, orçamentos pelo menor valor, horímetro mensal) */
{
const A=window.APP;
if(A){
const {sb,msg}=A;
A.MODULOS.push({id:"empilhadeiras",i:"🏗️",t:"Custo de empilhadeiras",d:"Custo mensal de cada empilhadeira pela Tabela de Orçamento (menor valor), horas trabalhadas, custo por hora e se compensa manter.",h:"#empilhadeiras"});
const E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const R$=v=>v==null||!isFinite(v)?"—":v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const H=v=>v==null?"—":v.toLocaleString("pt-BR",{maximumFractionDigits:1})+" h";
const tx=s=>String(s??"").replace(/\s+/g," ").trim();
const chave=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const $=s=>document.getElementById(s);
const brl=v=>{if(typeof v==="number")return v;const s=String(v??"").replace(/R\$|\s/g,"");if(!s)return 0;const n=Number(s.includes(",")?s.replace(/\./g,"").replace(",","."):s);return isFinite(n)?n:0};
const dt=v=>{if(v instanceof Date||Object.prototype.toString.call(v)==="[object Date]")return new Date(Date.UTC(v.getFullYear(),v.getMonth(),v.getDate()));const m=String(v??"").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);return m?new Date(Date.UTC(+m[3],+m[2]-1,+m[1])):null};
const iso=d=>d?d.toISOString().slice(0,10):null;
const mesDe=d=>d?iso(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1))):null;
const NOMEMES=m=>{const [y,mm]=m.split("-");return ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"][+mm-1]+"/"+y.slice(2)};
const mesMenos=(m,n)=>{const [y,mm]=m.split("-").map(Number);const d=new Date(Date.UTC(y,mm-1-n,1));return iso(d)};
const MARCA=m=>{const u=tx(m).toUpperCase();return /^STH?I?L+$/.test(u)?"Stihl":u?u[0]+u.slice(1).toLowerCase():""};
const SIG=()=>(A.ERC&&A.ERC.SIG)||{};
function lerXLSX(){return window.XLSX?Promise.resolve(window.XLSX):new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";s.integrity="sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw";s.crossOrigin="anonymous";s.onload=()=>ok(window.XLSX);s.onerror=()=>no(new Error("não foi possível carregar o leitor de planilhas"));document.head.appendChild(s)})}
async function linhas(file){const X=await lerXLSX();const wb=X.read(await file.arrayBuffer(),{cellDates:true});const ws=wb.Sheets[wb.SheetNames[0]];return X.utils.sheet_to_json(ws,{defval:"",raw:true}).map(r=>{const o={};for(const k in r)o[chave(k)]=r[k];return o})}

/* ---------- estado ---------- */
let MAQ=[],HOR=[],ORC=[],ABA="painel",MES=iso(new Date()).slice(0,8)+"01",FIL={r:"",f:""},PREV=null,carregado=false;
async function carrega(){
 const [a,b,c]=await Promise.all([sb.from("emp_maquinas").select("*").order("filial").order("placa"),sb.from("emp_horas").select("*"),sb.from("emp_orcamentos").select("*")]);
 const e=a.error||b.error||c.error;if(e){msg("Não foi possível carregar: "+e.message);return false}
 MAQ=a.data;HOR=b.data;ORC=c.data;carregado=true;return true;
}
const porPlaca=()=>new Map(MAQ.map(m=>[m.placa.toUpperCase(),m]));
const passa=m=>(!FIL.r||SIG()[m.filial]?.r===FIL.r)&&(!FIL.f||m.filial===FIL.f);
const horasDe=(cod,mes)=>{const h=HOR.find(x=>x.cod===cod&&x.mes===mes);return h?+h.fim-+h.ini:null};
const custoDe=(cod,mes)=>ORC.filter(o=>o.cod===cod&&o.mes===mes&&o.conta).reduce((s,o)=>s+ +o.menor,0);
function numeros(mes){
 const meses=[...Array(12)].map((_,i)=>mesMenos(mes,i));
 const L=MAQ.filter(m=>m.ativo&&passa(m)).map(m=>{
  const c=custoDe(m.cod,mes),h=horasDe(m.cod,mes);
  let c12=0,h12=0;for(const k of meses){const hh=horasDe(m.cod,k);c12+=custoDe(m.cod,k);if(hh!=null)h12+=hh}
  return {m,c,h,ch:h>0?c/h:null,c12,h12,ch12:h12>0?c12/h12:null};
 });
 const T=MAQ.filter(m=>m.ativo).map(m=>{let c=0,h=0;for(const k of meses){c+=custoDe(m.cod,k);const hh=horasDe(m.cod,k);if(hh!=null)h+=hh}return [c,h]});
 const med=T.reduce((s,x)=>s+x[1],0)?T.reduce((s,x)=>s+x[0],0)/T.reduce((s,x)=>s+x[1],0):null;
 for(const x of L){x.sinal=x.ch12==null?"sem":med==null?"sem":x.ch12<=med?"ok":x.ch12<=med*1.3?"wa":"no";x.sub=x.h!=null&&x.h<20}
 return {L,med};
}

/* ---------- telas ---------- */
function moldura(){return`<div id="emp"><h2>Custo de empilhadeiras</h2>
<nav class="etabs">${[["painel","📊 Painel"],["horas","⏱️ Horímetro do mês"],["orc","📥 Importar orçamentos"],["cad","🗂️ Cadastro"]].map(([k,t])=>`<button type="button" data-aba="${k}" class="${ABA===k?"on":""}">${t}</button>`).join("")}</nav>
<div id="empC"></div></div>`}
function desenha(){
 $("empBox").innerHTML=moldura();
 for(const b of document.querySelectorAll("#emp [data-aba]"))b.onclick=()=>{ABA=b.dataset.aba;desenha()};
 if(!MAQ.length&&ABA!=="cad"){$("empC").innerHTML=`<div class="vz">Nenhuma empilhadeira cadastrada ainda. Comece pela aba <b>Cadastro</b>, enviando a Tabela de Veículos.</div>`;return}
 ({painel,horas,orc,cad}[ABA])();
}
function filtros(extra=""){
 const fs=[...new Set(MAQ.filter(m=>!FIL.r||SIG()[m.filial]?.r===FIL.r).map(m=>m.filial))].sort();
 const meses=[...new Set([...ORC.map(o=>o.mes),...HOR.map(h=>h.mes),MES])].sort().reverse();
 return`<div class="ebar2"><label>Mês<select class="f" id="pMes">${meses.map(m=>`<option value="${m}"${m===MES?" selected":""}>${NOMEMES(m)}</option>`).join("")}</select></label>
<label>Região<select class="f" id="pReg"><option value="">Todas</option>${["Norte","Sul"].map(r=>`<option${FIL.r===r?" selected":""}>${r}</option>`).join("")}</select></label>
<label>Filial<select class="f" id="pFil"><option value="">Todas</option>${fs.map(f=>`<option${FIL.f===f?" selected":""}>${E(f)}</option>`).join("")}</select></label>${extra}</div>`;
}
function ligaFiltros(){
 $("pMes").onchange=e=>{MES=e.target.value;desenha()};
 $("pReg").onchange=e=>{FIL.r=e.target.value;if(FIL.f&&FIL.r&&SIG()[FIL.f]?.r!==FIL.r)FIL.f="";desenha()};
 $("pFil").onchange=e=>{FIL.f=e.target.value;desenha()};
}
const SINAL={ok:["Compensa","ok"],wa:["Atenção","wa"],no:["Avaliar troca","no"],sem:["Sem horas","mu"]};
function painel(){
 const {L,med}=numeros(MES);
 const cM=L.reduce((s,x)=>s+x.c,0),hM=L.reduce((s,x)=>s+(x.h||0),0),lanc=L.filter(x=>x.h!=null).length;
 const prev=ORC.filter(o=>o.mes===MES&&o.previsto&&MAQ.some(m=>m.cod===o.cod&&passa(m)));
 const meses=[...Array(12)].map((_,i)=>mesMenos(MES,11-i));
 const serie=meses.map(k=>MAQ.filter(m=>passa(m)).reduce((s,m)=>s+custoDe(m.cod,k),0));
 const fils={};for(const x of L){const f=x.m.filial;fils[f]=fils[f]||{c:0,h:0};fils[f].c+=x.c;fils[f].h+=x.h||0}
 const FL=Object.entries(fils).sort((a,b)=>b[1].c-a[1].c),mxF=Math.max(1,...FL.map(x=>x[1].c)),mxS=Math.max(1,...serie);
 $("empC").innerHTML=filtros(`<div class="ebt2"><button type="button" id="pXl">⬇ Baixar Excel</button><button type="button" id="pPdf">⬇ Baixar PDF</button></div>`)+`
<div class="ekp2"><div><small>Custo de ${NOMEMES(MES)}</small><b>${R$(cM)}</b></div><div><small>Horas trabalhadas</small><b>${H(hM)}</b></div>
<div><small>Custo por hora no mês</small><b>${hM?R$(cM/hM):"—"}</b></div><div><small>Média da empresa (12 meses)</small><b>${med?R$(med)+"/h":"—"}</b></div>
<div><small>Horímetros lançados</small><b>${lanc} de ${L.length}</b></div>${prev.length?`<div><small>Previsto (pendentes)</small><b>${R$(prev.reduce((s,o)=>s+ +o.menor,0))}</b></div>`:""}</div>
${lanc<L.length?`<p class="eal">⏱️ Faltam ${L.length-lanc} horímetros de ${NOMEMES(MES)}: sem eles, o custo por hora dessas máquinas não sai. Lance na aba <b>Horímetro do mês</b>.</p>`:""}
<div class="egr"><section class="ecard"><h3>Custo dos últimos 12 meses</h3><div class="ecol">${serie.map((v,i)=>`<div title="${NOMEMES(meses[i])}: ${R$(v)}"><span style="height:${v/mxS*100}%"></span><em>${NOMEMES(meses[i])}</em></div>`).join("")}</div></section>
<section class="ecard"><h3>Custo por filial em ${NOMEMES(MES)}</h3>${FL.length?FL.map(([f,v])=>`<div class="ebar3"><b>${E(f)}</b><div><span style="width:${v.c/mxF*100}%"></span></div><em>${R$(v.c)}${v.h?` · ${R$(v.c/v.h)}/h`:""}</em></div>`).join(""):`<p class="dica">Sem custos no mês.</p>`}</section></div>
<h3>Empilhadeiras em ${NOMEMES(MES)}</h3>
<p class="dica">Sinal pelo custo por hora dos últimos 12 meses comparado à média da empresa: até a média, compensa; até 30% acima, atenção; mais de 30% acima, avaliar troca. Menos de 20 h no mês = subutilizada.</p>
<div class="etw2"><table class="et2"><thead><tr><th>Empilhadeira</th><th>Filial</th><th class="n">Custo do mês</th><th class="n">Horas</th><th class="n">Custo/h mês</th><th class="n">Custo 12 meses</th><th class="n">Custo/h 12 meses</th><th>Sinal</th></tr></thead><tbody>
${L.sort((a,b)=>(b.ch12??-1)-(a.ch12??-1)||b.c-a.c).map(x=>`<tr data-cod="${E(x.m.cod)}"><td><b>${E(x.m.placa)}</b><br><small>${E(x.m.marca)} · cód. ${E(x.m.cod)}</small></td><td>${E(x.m.filial)}</td><td class="n">${R$(x.c)}</td><td class="n">${H(x.h)}${x.sub?' <span class="tg2 wa">subutilizada</span>':""}</td><td class="n">${R$(x.ch)}</td><td class="n">${R$(x.c12)}</td><td class="n">${R$(x.ch12)}</td><td><span class="tg2 ${SINAL[x.sinal][1]}">${SINAL[x.sinal][0]}</span></td></tr>`).join("")}
</tbody></table></div><div id="pFicha"></div>`;
 ligaFiltros();$("pXl").onclick=()=>excel(L);$("pPdf").onclick=()=>{document.body.classList.add("empimp");const f=()=>{document.body.classList.remove("empimp");removeEventListener("afterprint",f)};addEventListener("afterprint",f);setTimeout(()=>print(),200)};
 for(const tr of document.querySelectorAll("#empC tr[data-cod]"))tr.onclick=()=>ficha(tr.dataset.cod);
}
function ficha(cod){
 const m=MAQ.find(x=>x.cod===cod);const meses=[...Array(12)].map((_,i)=>mesMenos(MES,11-i));
 const os=ORC.filter(o=>o.cod===cod).sort((a,b)=>String(b.data_sol).localeCompare(String(a.data_sol)));
 $("pFicha").innerHTML=`<section class="ecard efi"><div class="efh"><h3>${E(m.placa)} · ${E(m.filial)}</h3><button type="button" id="fX">Fechar</button></div>
<div class="etw2"><table class="et2"><thead><tr><th>Mês</th><th class="n">Custo</th><th class="n">Horas</th><th class="n">Custo/h</th></tr></thead><tbody>${meses.map(k=>{const c=custoDe(cod,k),h=horasDe(cod,k);return`<tr><td>${NOMEMES(k)}</td><td class="n">${R$(c)}</td><td class="n">${H(h)}</td><td class="n">${h>0?R$(c/h):"—"}</td></tr>`}).join("")}</tbody></table></div>
<h4>Orçamentos</h4>${os.length?`<div class="etw2"><table class="et2"><thead><tr><th>Número</th><th>Data</th><th>Origem</th><th>Status</th><th class="n">Cotações</th><th class="n">Valor usado</th></tr></thead><tbody>${os.map(o=>`<tr class="${o.conta?"":"mu"}"><td>${E(o.numero)}</td><td>${o.data_sol?new Date(o.data_sol+"T12:00").toLocaleDateString("pt-BR"):""}</td><td>${E(o.origem)}</td><td>${E(o.status)}</td><td class="n">${[o.v1,o.v2,o.v3].filter(v=>+v>0).map(v=>R$(+v)).join(" / ")}</td><td class="n"><b>${o.conta?R$(+o.menor):"fora"}</b></td></tr>`).join("")}</tbody></table></div>`:`<p class="dica">Nenhum orçamento.</p>`}</section>`;
 $("fX").onclick=()=>$("pFicha").innerHTML="";$("pFicha").scrollIntoView?.({behavior:"smooth"});
}

/* ---------- horímetro ---------- */
function horas(){
 const ant=mesMenos(MES,1);const ms=MAQ.filter(m=>m.ativo&&passa(m));
 $("empC").innerHTML=filtros()+`<p class="dica">Informe o horímetro de <b>início</b> e de <b>fim</b> de ${NOMEMES(MES)}. O início já vem com o fim do mês anterior. Horas trabalhadas = fim − início.</p>
<div class="etw2"><table class="et2"><thead><tr><th>Empilhadeira</th><th>Filial</th><th class="n">Início (h)</th><th class="n">Fim (h)</th><th class="n">Horas no mês</th><th>Conferência</th></tr></thead><tbody>
${ms.map(m=>{const h=HOR.find(x=>x.cod===m.cod&&x.mes===MES),pa=HOR.find(x=>x.cod===m.cod&&x.mes===ant);const ini=h?h.ini:pa?pa.fim:(+m.hod_inicial||"");return`<tr data-cod="${E(m.cod)}" data-pa="${pa?pa.fim:""}"><td><b>${E(m.placa)}</b></td><td>${E(m.filial)}</td><td class="n"><input class="f hi" type="number" min="0" step="0.1" value="${ini}"></td><td class="n"><input class="f hf" type="number" min="0" step="0.1" value="${h?h.fim:""}"></td><td class="n hq">—</td><td class="hc"></td></tr>`}).join("")}
</tbody></table></div><div class="ebt2"><button type="button" class="p" id="hSalva"${A.podeEditar()?"":" disabled"}>Gravar horímetros</button></div>`;
 ligaFiltros();
 const conf=tr=>{const i=parseFloat(tr.querySelector(".hi").value),f=parseFloat(tr.querySelector(".hf").value),pa=parseFloat(tr.dataset.pa);let t="",c="";
  if(isNaN(f)){tr.querySelector(".hq").textContent="—";tr.querySelector(".hc").innerHTML="";return null}
  const q=f-i;tr.querySelector(".hq").textContent=isNaN(q)?"—":H(q);
  if(isNaN(i)){t="falta o início";c="no"}else if(q<0){t="fim menor que o início";c="no"}else if(q>744){t="mais de 744 h no mês: impossível";c="no"}else if(q>300){t="mais de 300 h: confira";c="wa"}else if(!isNaN(pa)&&Math.abs(i-pa)>0.5){t=`início diferente do fim do mês anterior (${pa})`;c="wa"}else{t="ok";c="ok"}
  tr.querySelector(".hc").innerHTML=`<span class="tg2 ${c}">${t}</span>`;return c==="no"?false:{cod:tr.dataset.cod,mes:MES,ini:i,fim:f}};
 for(const tr of document.querySelectorAll("#empC tr[data-cod]")){conf(tr);for(const inp of tr.querySelectorAll("input"))inp.oninput=()=>conf(tr)}
 $("hSalva").onclick=async()=>{const rows=[];let erro=0;for(const tr of document.querySelectorAll("#empC tr[data-cod]")){const r=conf(tr);if(r===false)erro++;else if(r)rows.push(r)}
  if(erro)return msg(`${erro} linha(s) com erro em vermelho. Corrija antes de gravar.`);if(!rows.length)return msg("Nenhum horímetro preenchido.");
  $("hSalva").disabled=true;const {error}=await sb.from("emp_horas").upsert(rows,{onConflict:"cod,mes"});$("hSalva").disabled=false;
  if(error)return msg("Não foi possível gravar: "+error.message);msg(`${rows.length} horímetros gravados.`,true);await carrega();desenha()};
}

/* ---------- orçamentos ---------- */
function orc(){
 $("empC").innerHTML=`<p class="dica">Envie a <b>Tabela de Orçamento</b> (.xls). O site lê só a placa: se for de uma empilhadeira cadastrada, o orçamento entra; caminhões e carros são ignorados. Vale sempre o <b>menor valor</b> entre as cotações. Entra no custo "Autorizado Compras" e "Aprovado Frota"; pendentes e em aberto ficam como previsto; reprovados e rejeitados ficam fora.</p>
<div class="edrop2" id="oDrop" tabindex="0" role="button">📥 <b>Escolher ou arrastar a Tabela de Orçamento</b></div><input type="file" id="oFile" class="hide" accept=".xls,.xlsx"><div id="oRes"></div>`;
 const fi=$("oFile"),dr=$("oDrop");dr.onclick=()=>fi.click();fi.onchange=()=>{lerOrc(fi.files[0]);fi.value=""};
 dr.ondragover=e=>{e.preventDefault()};dr.ondrop=e=>{e.preventDefault();lerOrc(e.dataTransfer.files[0])};
}
function processaOrc(rows){
 const pp=porPlaca(),out=[],ign=new Set();let semValor=0;
 const need=["numero","veiculo","status","datasolicitacao"];const falta=need.filter(k=>!rows.length||!(k in rows[0]));if(falta.length)throw new Error("faltam as colunas: "+falta.join(", "));
 for(const r of rows){const v=tx(r.veiculo);if(!v)continue;const placa=tx(v.split(" - ").slice(1).join(" - ")||v).toUpperCase();const m=pp.get(placa);if(!m){ign.add(placa);continue}
  const vs=[brl(r.vlr1forn),brl(r.vlr2forn),brl(r.vlr3forn)];const pos=vs.filter(x=>x>0);if(!pos.length)semValor++;
  const st=tx(r.status),d=dt(r.datasolicitacao);
  out.push({numero:tx(r.numero),cod:m.cod,placa:m.placa,filial:m.filial,mes:mesDe(d),data_sol:iso(d),data_conc:iso(dt(r.dataconclusao)),filial_orc:tx(r.filial),origem:tx(r.origlancamento),status:st,
   conta:/autorizado compras|aprovado frota/i.test(st)&&pos.length>0,previsto:/pendente|em aberto/i.test(st),v1:vs[0],v2:vs[1],v3:vs[2],menor:pos.length?Math.min(...pos):0,
   economia:pos.length>1?Math.max(...pos)-Math.min(...pos):0})}
 return {out,ign:ign.size,total:rows.length,semValor};
}
async function lerOrc(file){
 if(!file)return;$("oRes").innerHTML=`<p class="dica">Lendo ${E(file.name)}…</p>`;
 try{PREV=processaOrc(await linhas(file))}catch(e){$("oRes").innerHTML="";return msg(file.name+": "+e.message)}
 const P=PREV,ct=P.out.filter(o=>o.conta),pv=P.out.filter(o=>o.previsto),fo=P.out.filter(o=>!o.conta&&!o.previsto),ja=P.out.filter(o=>ORC.some(x=>x.numero===o.numero)).length;
 $("oRes").innerHTML=`<div class="ekp2"><div><small>Orçamentos na planilha</small><b>${P.total}</b></div><div><small>De empilhadeiras</small><b>${P.out.length}</b></div><div><small>Entram no custo</small><b>${R$(ct.reduce((s,o)=>s+o.menor,0))}</b></div><div><small>Economia pelo menor valor</small><b>${R$(ct.reduce((s,o)=>s+o.economia,0))}</b></div></div>
<p class="dica">${P.total-P.out.length} orçamentos de outros veículos ignorados · ${ct.length} autorizados · ${pv.length} previstos · ${fo.length} fora (reprovados, rejeitados ou sem valor)${ja?` · <b>${ja} já estavam gravados e serão atualizados</b>`:""}.</p>
<div class="etw2"><table class="et2"><thead><tr><th>Número</th><th>Empilhadeira</th><th>Mês</th><th>Origem</th><th>Status</th><th class="n">Cotações</th><th class="n">Valor usado</th></tr></thead><tbody>
${P.out.map(o=>`<tr class="${o.conta?"":"mu"}"><td>${E(o.numero)}</td><td><b>${E(o.placa)}</b> <small>${E(o.filial)}</small></td><td>${o.mes?NOMEMES(o.mes):"—"}</td><td>${E(o.origem)}</td><td>${E(o.status)}</td><td class="n">${[o.v1,o.v2,o.v3].filter(v=>v>0).map(R$).join(" / ")}</td><td class="n"><b>${o.conta?R$(o.menor):o.previsto?"previsto":"fora"}</b></td></tr>`).join("")}
</tbody></table></div><div class="ebt2"><button type="button" class="p" id="oGrava"${A.podeEditar()&&P.out.length?"":" disabled"}>Gravar ${P.out.length} orçamentos</button></div>`;
 $("oGrava").onclick=async()=>{if(P.out.some(o=>!o.mes))return msg("Há orçamentos sem data de solicitação.");$("oGrava").disabled=true;
  const rows=P.out.map(({placa,filial,economia,...o})=>o);const {error}=await sb.from("emp_orcamentos").upsert(rows,{onConflict:"numero"});
  if(error){$("oGrava").disabled=false;return msg("Não foi possível gravar: "+error.message)}
  msg(`${rows.length} orçamentos gravados.`,true);const m=[...new Set(rows.map(o=>o.mes))].sort().pop();if(m)MES=m;await carrega();ABA="painel";desenha()};
}

/* ---------- cadastro ---------- */
function cad(){
 $("empC").innerHTML=`<p class="dica">Envie a <b>Tabela de Veículos</b> para cadastrar ou atualizar as empilhadeiras (entram só as do tipo Empilhadeira). Os campos de energia, ano, valor e própria/alugada ficam guardados e não são apagados por uma nova importação.</p>
<div class="edrop2" id="cDrop" tabindex="0" role="button">🗂️ <b>Escolher ou arrastar a Tabela de Veículos</b></div><input type="file" id="cFile" class="hide" accept=".xls,.xlsx"><div id="cMsg"></div>
<h3>${MAQ.length} empilhadeiras cadastradas</h3><div class="etw2"><table class="et2"><thead><tr><th>Placa</th><th>Código</th><th>Filial</th><th>Marca</th><th>Situação</th><th>Energia</th><th>Ano</th><th class="n">Valor (R$)</th><th>Própria</th><th></th></tr></thead><tbody>
${MAQ.map(m=>`<tr data-cod="${E(m.cod)}"><td><b>${E(m.placa)}</b></td><td>${E(m.cod)}</td><td>${E(m.filial)}</td><td>${E(m.marca)}</td><td>${m.ativo?"Ativa":'<span class="tg2 mu">Inativa</span>'}</td>
<td><select class="f ce">${["","Gás","Diesel","Elétrica"].map(v=>`<option${m.energia===v?" selected":""}>${v}</option>`).join("")}</select></td><td><input class="f ca" type="number" min="1980" max="2100" value="${m.ano??""}" style="width:80px"></td>
<td class="n"><input class="f cv" type="number" min="0" step="0.01" value="${m.valor??""}" style="width:120px"></td><td><select class="f cp"><option value="1"${m.propria?" selected":""}>Própria</option><option value="0"${m.propria?"":" selected"}>Alugada</option></select></td><td><button type="button" class="cs">Salvar</button></td></tr>`).join("")}
</tbody></table></div>`;
 const fi=$("cFile"),dr=$("cDrop");dr.onclick=()=>fi.click();fi.onchange=()=>{lerCad(fi.files[0]);fi.value=""};dr.ondragover=e=>e.preventDefault();dr.ondrop=e=>{e.preventDefault();lerCad(e.dataTransfer.files[0])};
 for(const tr of document.querySelectorAll("#empC tr[data-cod]"))tr.querySelector(".cs").onclick=async()=>{
  const p={energia:tr.querySelector(".ce").value,ano:parseInt(tr.querySelector(".ca").value)||null,valor:parseFloat(tr.querySelector(".cv").value)||null,propria:tr.querySelector(".cp").value==="1",atualizado_em:new Date().toISOString()};
  const {error}=await sb.from("emp_maquinas").update(p).eq("cod",tr.dataset.cod);if(error)return msg("Não foi possível salvar: "+error.message);Object.assign(MAQ.find(m=>m.cod===tr.dataset.cod),p);msg("Salvo.",true)};
}
function processaCad(rows){
 const need=["codigo","placa","tipoveiculo","filiallotacao","status"];const falta=need.filter(k=>!rows.length||!(k in rows[0]));if(falta.length)throw new Error("faltam as colunas: "+falta.join(", "));
 const out=[],av=[];const ex=new Map(MAQ.map(m=>[m.cod,m]));
 for(const r of rows){if(!/empilhad/i.test(r.tipoveiculo))continue;const cod=tx(r.codigo),placa=tx(r.placa).toUpperCase(),fil=tx(String(r.filiallotacao).split("-").slice(1).join("-"));if(!cod||!placa)continue;
  if(fil&&!placa.startsWith(fil))av.push(`${placa}: placa não começa com a sigla da filial ${fil}`);
  const o={cod,placa,filial:fil,marca:MARCA(r.modelo),ativo:!/inativ/i.test(r.status),atualizado_em:new Date().toISOString()};if(!ex.has(cod))o.hod_inicial=brl(r.hodometro);out.push(o)}
 return {out,av};
}
async function lerCad(file){
 if(!file)return;let P;try{P=processaCad(await linhas(file))}catch(e){return msg(file.name+": "+e.message)}
 if(!P.out.length)return msg("Nenhuma empilhadeira encontrada na planilha.");if(!A.podeEditar())return msg("Só administradores e auditores podem cadastrar.");
 const novos=P.out.filter(o=>"hod_inicial" in o),velhos=P.out.filter(o=>!("hod_inicial" in o));
 for(const g of [novos,velhos])if(g.length){const {error}=await sb.from("emp_maquinas").upsert(g,{onConflict:"cod"});if(error)return msg("Não foi possível gravar: "+error.message)}
 await carrega();desenha();$("cMsg").innerHTML=`<p class="ok2">${novos.length} novas e ${velhos.length} atualizadas.</p>${P.av.length?`<p class="eal">Para conferir no cadastro: ${E(P.av.join("; "))}.</p>`:""}`;
}

/* ---------- Excel ---------- */
async function excel(L){
 const X=await lerXLSX().catch(()=>null);if(!X)return msg("Não foi possível carregar o gerador de Excel.");const wb=X.utils.book_new();
 const a=[["Empilhadeira","Código","Filial","Marca","Custo do mês (R$)","Horas no mês","Custo/h mês (R$)","Custo 12 meses (R$)","Horas 12 meses","Custo/h 12 meses (R$)","Sinal"],...L.map(x=>[x.m.placa,x.m.cod,x.m.filial,x.m.marca,x.c,x.h,x.ch,x.c12,x.h12,x.ch12,SINAL[x.sinal][0]])];
 const w1=X.utils.aoa_to_sheet(a);w1["!cols"]=[14,9,7,9,16,12,15,18,13,18,14].map(w=>({wch:w}));X.utils.book_append_sheet(wb,w1,"Empilhadeiras "+NOMEMES(MES).replace("/","-"));
 const os=ORC.filter(o=>o.mes===MES&&L.some(x=>x.m.cod===o.cod));const pl=new Map(MAQ.map(m=>[m.cod,m]));
 const b=[["Número","Empilhadeira","Filial","Data","Origem","Status","Cotação 1","Cotação 2","Cotação 3","Valor usado (menor)","Entra no custo"],...os.map(o=>[o.numero,pl.get(o.cod)?.placa,pl.get(o.cod)?.filial,o.data_sol,o.origem,o.status,+o.v1||null,+o.v2||null,+o.v3||null,+o.menor,o.conta?"Sim":o.previsto?"Previsto":"Não"])];
 const w2=X.utils.aoa_to_sheet(b);w2["!cols"]=[9,12,7,11,22,22,11,11,11,18,13].map(w=>({wch:w}));X.utils.book_append_sheet(wb,w2,"Orçamentos");
 X.writeFile(wb,`Custo empilhadeiras ${NOMEMES(MES).replace("/","-")}.xlsx`,{compression:true});
}

/* ---------- estilo ---------- */
const st=document.createElement("style");st.textContent=`
#emp h2{margin:6px 0 8px}#emp h3{margin:18px 0 8px;font-size:17px}#emp h4{margin:12px 0 6px}
#emp .etabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}#emp .etabs button.on{background:var(--az);color:#fff;border-color:var(--az)}
#emp .ebar2{display:flex;gap:12px;align-items:end;flex-wrap:wrap;margin:8px 0}#emp .ebar2 label{margin:0;max-width:200px}#emp .ebt2{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0 auto}
#emp .ekp2{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:12px 0}#emp .ekp2 div{background:var(--card);border:1px solid var(--ln);border-radius:12px;padding:12px 14px}#emp .ekp2 small{display:block;color:var(--mut);font-size:13px}#emp .ekp2 b{font-size:24px;font-variant-numeric:tabular-nums}
#emp .eal{background:rgba(224,163,33,.12);border:1px solid rgba(224,163,33,.4);border-radius:12px;padding:10px 14px;text-align:justify}#emp .ok2{color:#7fe0a7}
#emp .egr{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px}#emp .ecard{background:var(--card);border:1px solid var(--ln);border-radius:14px;padding:14px}#emp .ecard h3{margin-top:0}
#emp .ecol{display:flex;align-items:flex-end;gap:6px;height:180px;padding-top:6px}#emp .ecol div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%}#emp .ecol span{display:block;width:100%;background:var(--az);border-radius:4px 4px 0 0;min-height:2px}#emp .ecol em{font-style:normal;font-size:11px;color:var(--mut);margin-top:4px;white-space:nowrap}
#emp .ebar3{display:grid;grid-template-columns:48px 1fr auto;gap:8px;align-items:center;margin:6px 0}#emp .ebar3 div{background:rgba(255,255,255,.06);border-radius:4px;height:12px}#emp .ebar3 span{display:block;height:12px;border-radius:0 4px 4px 0;background:var(--az)}#emp .ebar3 em{font-style:normal;font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap}
#emp .etw2{overflow-x:auto;border:1px solid var(--ln);border-radius:12px;background:var(--card)}#emp .et2{width:100%;border-collapse:collapse;font-size:14px}#emp .et2 th,#emp .et2 td{padding:7px 9px;border-bottom:1px solid var(--ln);text-align:left;vertical-align:middle}#emp .et2 th{color:var(--mut);white-space:nowrap}
#emp .et2 .n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}#emp .et2 small{color:var(--mut)}#emp .et2 tr[data-cod]{cursor:pointer}#emp .et2 tr.mu{color:var(--mut)}#emp .et2 input.f{max-width:120px;text-align:right}
#emp .tg2{display:inline-block;padding:2px 8px;border-radius:999px;font-weight:600;font-size:12px}#emp .tg2.ok{background:rgba(47,179,106,.2);color:#7fe0a7}#emp .tg2.wa{background:rgba(224,163,33,.2);color:#ffd27a}#emp .tg2.no{background:rgba(224,90,79,.22);color:#ff9b93}#emp .tg2.mu{background:rgba(255,255,255,.1);color:var(--mut)}
#emp .edrop2{border:2px dashed var(--ln);border-radius:12px;padding:20px;text-align:center;cursor:pointer;margin:10px 0}#emp .edrop2:hover{border-color:var(--az)}
#emp .efi{margin-top:14px;border-color:var(--az)}#emp .efh{display:flex;justify-content:space-between;align-items:center}#emp .efh h3{margin:0}
@media print{body.empimp>*:not(#app){display:none!important}body.empimp #app>*:not(#vEmp){display:none!important}body.empimp{background:#fff!important;color:#231F20!important}
 body.empimp #emp .etabs,body.empimp #emp .ebt2,body.empimp #emp .ebar2,body.empimp .vt{display:none!important}body.empimp #emp *{color:#231F20!important;background:transparent!important;border-color:#ccc!important}
 body.empimp #emp .ecol span,body.empimp #emp .ebar3 span{background:#006AB8!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}body.empimp #emp h2,body.empimp #emp h3{color:#006AB8!important}}
`;document.head.appendChild(st);

/* ---------- rota ---------- */
const sec=document.createElement("section");sec.id="vEmp";sec.className="w pg hide";
sec.innerHTML=`<a href="#inicio" class="vt">← Início</a><div id="empBox"><p class="dica">Carregando…</p></div>`;
document.querySelector("#app").insertBefore(sec,document.querySelector("#vSenha"));
A.VIEWS.push("vEmp");
A.EMP={processaOrc,processaCad,numeros,set:(o)=>{if(o.MAQ)MAQ=o.MAQ;if(o.HOR)HOR=o.HOR;if(o.ORC)ORC=o.ORC;if(o.MES)MES=o.MES},desenha};
const ant=window.APP_ROTA;
window.APP_ROTA=h=>{
 if(h==="empilhadeiras"){
  if(!A.temMod("empilhadeiras")){location.hash="#inicio";msg("Você não tem acesso a este painel.");return true}
  A.mostra("vEmp");(carregado?Promise.resolve(true):carrega()).then(ok=>{if(ok)desenha()});return true;
 }
 return ant?ant(h):false;
};
}
}
