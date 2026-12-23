/* Agroquima Auditoria – Terceirização: baixar relatório em Excel e PDF */
{
const A=window.APP;
if(A&&A.ERC){
const G=A.ERC;
const E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const R$=v=>v==null?"—":v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const P=v=>v==null||!isFinite(v)?"—":v.toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1})+"%";
const N=v=>v==null?"—":v.toLocaleString("pt-BR",{minimumFractionDigits:1,maximumFractionDigits:1});
const DT=d=>d?new Date(d).toLocaleDateString("pt-BR",{timeZone:"UTC"}):"";
const TX={entrada:"Contratação",saida:"Desligamento",novo_contrato:"Renovação de contrato",alteracao:"Alteração cadastral",transferencia:"Transferência de filial",outro:"Outro"};
const XD=d=>d?d/864e5+25569:null;
const hoje=()=>new Date().toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"});

/* monta os números do ano escolhido */
function dados(){
 const S=G.estado();if(!S.RES||!S.AN)return null;
 const T=S.AN.filiais.filter(G.passa).map(f=>({f,...G.turnover(S.AN.pessoas[f],S.ANO)})).sort((a,b)=>(b.t??-1)-(a.t??-1));
 const tot={adm:T.reduce((a,x)=>a+x.adm,0),des:T.reduce((a,x)=>a+x.des,0),med:T.reduce((a,x)=>a+x.med,0)};
 tot.t=tot.med?((tot.adm+tot.des)/2)/tot.med*100:null;tot.ts=tot.med?tot.des/tot.med*100:null;
 const ercs=S.RES.ercs.filter(c=>G.passa(c.filial)).map(c=>({...c,r:c.vendas?c.total/c.vendas*100:null,m:G.mesesDe?G.mesesDe(c):(c.meses!=null&&+c.meses>0?+c.meses:null)})).sort((a,b)=>(b.r??9e9)-(a.r??9e9));
 const avisos=[...S.RES.erros,...S.RES.alertas,...S.AN.avisos,...[...document.querySelectorAll("#eRes .eav li")].map(l=>l.textContent)].filter((v,i,a)=>a.indexOf(v)===i);
 const fil=G.porFilial?G.porFilial(S.RES.ercs):[];
 return {...S,T,tot,ercs,fil,avisos,filtro:G.txtFiltro()};
}

/* ---------- Excel ---------- */
function folha(X,linhas,larg,fmt){
 const ws=X.utils.aoa_to_sheet(linhas);ws["!cols"]=larg.map(w=>({wch:w}));
 if(fmt)for(const [col,z] of Object.entries(fmt))for(let r=1;r<linhas.length;r++){const c=ws[col+(r+1)];if(c&&c.t==="n")c.z=z}
 return ws;
}
function lerXLSX(){return window.XLSX?Promise.resolve(window.XLSX):new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";s.integrity="sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw";s.crossOrigin="anonymous";s.onload=()=>ok(window.XLSX);s.onerror=no;document.head.appendChild(s)})}
async function excel(){
 const D=dados();if(!D)return A.msg("Processe ou abra uma importação antes de baixar.");
 const X=await lerXLSX().catch(()=>null);if(!X)return A.msg("Não foi possível carregar o gerador de Excel; verifique a internet.");
 const wb=X.utils.book_new(),pc=v=>v==null||!isFinite(v)?null:Math.round(v*10)/1000,n1=v=>v==null?null:Math.round(v*10)/10;
 const t=[["Filial","Região","Regional","Entradas","Saídas","Ativos (média)","Turnover","Turnover de saída"],
  ...D.T.map(x=>[G.nomeF(x.f),G.SIG[x.f]?.r||"",G.SIG[x.f]?.g||"",x.adm,x.des,n1(x.med),pc(x.t),pc(x.ts)]),
  ["Total","","",D.tot.adm,D.tot.des,n1(D.tot.med),pc(D.tot.t),pc(D.tot.ts)]];
 if(D.filtro)t.push([],["Filtro: "+D.filtro]);
 X.utils.book_append_sheet(wb,folha(X,t,[26,8,18,10,8,14,11,16],{F:"0.0",G:"0.0%",H:"0.0%"}),`Turnover ${D.ANO}`);
 const m=[["Filial","Mês","Ativos no início","Entradas","Saídas","Ativos no fim","Turnover do mês"]];
 for(const x of [...D.T].sort((a,b)=>a.f.localeCompare(b.f)))for(const k of x.meses)m.push([G.nomeF(x.f),k.m,k.hi,k.adm,k.des,k.hf,pc(k.t)]);
 X.utils.book_append_sheet(wb,folha(X,m,[26,9,15,10,8,13,16],{G:"0.0%"}),`Mês a mês ${D.ANO}`);
 if(D.ercs.length){
  if(D.fil.length){const f=[["Filial","ERCs","Meses trabalhados","Vendas","Custo","Custo / venda","Custo por ERC por mês","Venda por ERC por mês"],...D.fil.map(x=>[G.nomeF(x.f),x.n,x.m,x.vendas,x.custo,x.vendas?x.custo/x.vendas:null,x.m?x.custo/x.m:null,x.m?x.vendas/x.m:null])];
   X.utils.book_append_sheet(wb,folha(X,f,[26,7,10,16,16,12,16,16],{D:'"R$" #,##0.00',E:'"R$" #,##0.00',F:"0.0%",G:'"R$" #,##0.00',H:'"R$" #,##0.00'}),"Custo por filial")}
  const c=[["ERC","Código","Filial","Entrada","Saída","Meses","Vendas","Comissão","Custos ADV","Manutenção","Combustível","Custo total","Custo / venda","Venda por mês","Custo por mês"],
   ...D.ercs.map(e=>[e.nome+(e.vend?` (vendedor ${e.vend})`:"")+(e.transf?` – transferido p/ ${e.transf.para} em ${DT(e.transf.data)}`:""),e.cod,e.filial,XD(e.ini||e.entrada),XD(e.fim||e.saida),e.m,e.vendas,e.comissao,e.adv,e.manut,e.comb,e.total,pc(e.r),e.m?e.vendas/e.m:null,e.m?e.total/e.m:null])];
  const tv=D.ercs.reduce((a,e)=>a+e.vendas,0),tc=D.ercs.reduce((a,e)=>a+e.total,0);
  c.push(["Total","","","","","",tv,D.ercs.reduce((a,e)=>a+e.comissao,0),D.ercs.reduce((a,e)=>a+e.adv,0),D.ercs.reduce((a,e)=>a+e.manut,0),D.ercs.reduce((a,e)=>a+e.comb,0),tc,pc(tv?tc/tv*100:null),null,null]);
  const ws=folha(X,c,[42,9,7,11,11,7,15,14,12,12,12,15,13,14,14],{G:'"R$" #,##0.00',H:'"R$" #,##0.00',I:'"R$" #,##0.00',J:'"R$" #,##0.00',K:'"R$" #,##0.00',L:'"R$" #,##0.00',M:"0.0%",N:'"R$" #,##0.00',O:'"R$" #,##0.00',D:"dd/mm/yyyy",E:"dd/mm/yyyy"});
  X.utils.book_append_sheet(wb,ws,"Custo por vendedor");
 }
 const mv=[["Data","Requisição","Filial","Tipo","ERC","Situação"],...D.RES.ev.filter(e=>G.passa(e.filial)).sort((a,b)=>(a.data||0)-(b.data||0)).map(e=>[XD(e.data),e.num,e.filial,TX[e.tipo]||e.tipoTxt,e.nome||"(sem nome)",e.status])];
 X.utils.book_append_sheet(wb,folha(X,mv,[11,11,7,24,46,34],{A:"dd/mm/yyyy"}),"Movimentos");
 X.utils.book_append_sheet(wb,folha(X,[["Avisos da leitura"],...D.avisos.map(a=>[a])],[160]),"Avisos");
 X.writeFile(wb,`Terceirizacao ${D.ANO}${D.filtro?" (filtrado)":""}.xlsx`,{compression:true});
}

/* ---------- PDF (impressão) ---------- */
function pdf(){
 const D=dados();if(!D)return A.msg("Processe ou abra uma importação antes de baixar.");
 const logo=(document.querySelector("img[data-logo]")||{}).src||"";
 const det=D.FSEL?D.T.find(x=>x.f===D.FSEL):null;
 const tv=D.ercs.reduce((a,e)=>a+e.vendas,0),tc=D.ercs.reduce((a,e)=>a+e.total,0);
 const faixa=r=>r==null?"":r>30?"no":r>15?"wa":"ok";
 const cab=t=>`<header><div class="lg">${logo?`<img src="${E(logo)}" alt="Agroquima">`:"<b>AGROQUIMA</b>"}</div><div><h1>${E(t)}</h1><p>Gerado em ${hoje()} · ${E(D.ATUAL?.titulo||"")}${D.filtro?` · <b>Filtro: ${E(D.filtro)}</b>`:""}</p></div></header>`;
 let h=`<section class="pg">${cab(`Terceirização – ${D.ANO}`)}
<div class="kp"><div><small>Entradas</small><b>${D.tot.adm}</b></div><div><small>Saídas</small><b>${D.tot.des}</b></div><div><small>ERCs ativos em média</small><b>${N(D.tot.med)}</b></div><div><small>Turnover</small><b>${P(D.tot.t)}</b></div>${D.ercs.length?`<div><small>Custo dos ERCs / vendas</small><b>${P(tv?tc/tv*100:null)}</b></div>`:""}</div>
<h2>Turnover por filial</h2><p class="nt">Turnover = (entradas + saídas) ÷ 2 ÷ ERCs ativos em média × 100.</p>
<table><thead><tr><th>Filial</th><th>Região · regional</th><th class="n">Entradas</th><th class="n">Saídas</th><th class="n">Ativos (média)</th><th class="n">Turnover</th><th class="n">Turnover de saída</th></tr></thead><tbody>
${D.T.map(x=>`<tr><td>${E(G.nomeF(x.f))}</td><td>${E(G.SIG[x.f]?.r||"")} · ${E(G.SIG[x.f]?.g||"")}</td><td class="n">${x.adm}</td><td class="n">${x.des}</td><td class="n">${N(x.med)}</td><td class="n"><b>${P(x.t)}</b></td><td class="n">${P(x.ts)}</td></tr>`).join("")}
</tbody><tfoot><tr><td>Total</td><td></td><td class="n">${D.tot.adm}</td><td class="n">${D.tot.des}</td><td class="n">${N(D.tot.med)}</td><td class="n">${P(D.tot.t)}</td><td class="n">${P(D.tot.ts)}</td></tr></tfoot></table>
${D.avisos.length?`<h2>Avisos da leitura</h2><ul>${D.avisos.map(a=>`<li>${E(a)}</li>`).join("")}</ul>`:""}</section>`;
 if(det)h+=`<section class="pg">${cab(`${G.nomeF(det.f)} – mês a mês ${D.ANO}`)}
<table><thead><tr><th>Mês</th><th class="n">Ativos no início</th><th class="n">Entradas</th><th class="n">Saídas</th><th class="n">Ativos no fim</th><th class="n">Turnover do mês</th></tr></thead><tbody>
${det.meses.map(k=>`<tr><td>${k.m}</td><td class="n">${k.hi}</td><td class="n">${k.adm}</td><td class="n">${k.des}</td><td class="n">${k.hf}</td><td class="n">${P(k.t)}</td></tr>`).join("")}</tbody>
<tfoot><tr><td>Ano</td><td></td><td class="n">${det.adm}</td><td class="n">${det.des}</td><td class="n">média ${N(det.med)}</td><td class="n">${P(det.t)}</td></tr></tfoot></table></section>`;
 if(D.fil.length){const t=D.fil.reduce((a,x)=>({n:a.n+x.n,m:a.m+x.m,c:a.c+x.custo,v:a.v+x.vendas}),{n:0,m:0,c:0,v:0});h+=`<section class="pg">${cab("Custo da terceirização por filial")}
<table><thead><tr><th>Filial</th><th class="n">ERCs</th><th class="n">Meses trabalhados</th><th class="n">Vendas</th><th class="n">Custo</th><th class="n">Custo / venda</th><th class="n">Custo por ERC por mês</th></tr></thead><tbody>
${D.fil.map(x=>{const r=x.vendas?x.custo/x.vendas*100:null;return`<tr><td>${E(G.nomeF(x.f))}</td><td class="n">${x.n}</td><td class="n">${x.m}</td><td class="n">${R$(x.vendas)}</td><td class="n">${R$(x.custo)}</td><td class="n"><span class="tg ${faixa(r)}">${r==null?"sem venda":P(r)}</span></td><td class="n">${x.m?R$(x.custo/x.m):"—"}</td></tr>`}).join("")}
</tbody><tfoot><tr><td>Total</td><td class="n">${t.n}</td><td class="n">${t.m}</td><td class="n">${R$(t.v)}</td><td class="n">${R$(t.c)}</td><td class="n">${P(t.v?t.c/t.v*100:null)}</td><td class="n">${t.m?R$(t.c/t.m):"—"}</td></tr></tfoot></table></section>`}
 if(D.ercs.length)h+=`<section class="pg">${cab("Custo individual por vendedor")}
<p class="nt">Faixas de custo sobre a venda: até 15% verde, de 15% a 30% amarelo, acima de 30% vermelho.</p>
<table><thead><tr><th>ERC</th><th>Filial</th><th>Entrada</th><th>Saída</th><th class="n">Meses</th><th class="n">Vendas</th><th class="n">Custo</th><th class="n">Custo / venda</th><th class="n">Venda por mês</th><th class="n">Custo por mês</th></tr></thead><tbody>
${D.ercs.map(e=>`<tr><td>${E(e.nome)}<br><small>Cód. ERC ${E(e.cod)}${e.vend?` · vendedor ${E(e.vend)}`:""}${e.transf?` · transferido p/ ${E(e.transf.para)} em ${DT(e.transf.data)}`:""}</small></td><td>${E(e.filial)}</td><td>${DT(e.ini||e.entrada)||"antes do período"}</td><td>${DT(e.fim||e.saida)||"ativo"}</td><td class="n">${e.m??"—"}</td><td class="n">${R$(e.vendas)}</td><td class="n">${R$(e.total)}</td><td class="n"><span class="tg ${faixa(e.r)}">${e.r==null?"sem venda":P(e.r)}</span></td><td class="n">${e.m?R$(e.vendas/e.m):"—"}</td><td class="n">${e.m?R$(e.total/e.m):"—"}</td></tr>`).join("")}
</tbody><tfoot><tr><td>Total</td><td colspan="4"></td><td class="n">${R$(tv)}</td><td class="n">${R$(tc)}</td><td class="n">${P(tv?tc/tv*100:null)}</td><td colspan="2"></td></tr></tfoot></table></section>`;
 let box=document.getElementById("ercPrt");if(!box){box=document.createElement("div");box.id="ercPrt";document.body.appendChild(box)}
 box.innerHTML=h;document.body.classList.add("ercimp");
 const fim=()=>{document.body.classList.remove("ercimp");box.innerHTML="";window.removeEventListener("afterprint",fim)};
 window.addEventListener("afterprint",fim);
 const t0=document.title;document.title=`Terceirização ${D.ANO}`;setTimeout(()=>{window.print();document.title=t0},300);
}

/* ---------- botões ---------- */
function poeBotoes(){
 const bar=document.querySelector("#eRes .ebar");if(!bar||bar.querySelector(".ebx"))return;
 const d=document.createElement("div");d.className="ebx";
 d.innerHTML=`<button type="button" data-x="xl">⬇ Baixar Excel</button><button type="button" data-x="pdf">⬇ Baixar PDF</button>`;
 d.querySelector('[data-x="xl"]').onclick=excel;d.querySelector('[data-x="pdf"]').onclick=pdf;bar.appendChild(d);
}
new MutationObserver(poeBotoes).observe(document.body,{childList:true,subtree:true});

const st=document.createElement("style");st.textContent=`
#erc .ebx{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}
#ercPrt{display:none}
@media print{
 @page{size:A4 landscape;margin:12mm}
 body.ercimp>*:not(#ercPrt){display:none!important}
 body.ercimp{background:#fff!important;color:#231F20!important}
 body.ercimp #ercPrt{display:block!important;font:11pt/1.4 Tahoma,"Segoe UI",sans-serif;color:#231F20}
 #ercPrt .pg{break-after:page}#ercPrt .pg:last-child{break-after:auto}
 #ercPrt header{display:flex;align-items:center;gap:16px;border-bottom:1px solid #A8A8A8;padding-bottom:8px;margin-bottom:12px}
 #ercPrt .lg{background:#006AB8;border-radius:8px;padding:8px 12px;-webkit-print-color-adjust:exact;print-color-adjust:exact}#ercPrt .lg img{height:34px;display:block}#ercPrt .lg b{color:#fff}
 #ercPrt h1{font-size:17pt;margin:0;color:#006AB8}#ercPrt header p{margin:2px 0 0;font-size:9pt;color:#555}
 #ercPrt h2{font-size:13pt;margin:14px 0 4px;color:#006AB8}#ercPrt .nt{font-size:9pt;color:#555;margin:0 0 6px;text-align:justify}
 #ercPrt .kp{display:flex;gap:10px;margin:6px 0 10px}#ercPrt .kp div{flex:1;border:1px solid #A8A8A8;border-left:4px solid #006AB8;border-radius:6px;padding:6px 10px}
 #ercPrt .kp small{display:block;font-size:8.5pt;color:#555}#ercPrt .kp b{font-size:16pt}
 #ercPrt table{width:100%;border-collapse:collapse;font-size:9.5pt}#ercPrt th,#ercPrt td{border-bottom:1px solid #d6d6d6;padding:4px 6px;text-align:left;vertical-align:top}
 #ercPrt thead th{background:#006AB8;color:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}#ercPrt tr{break-inside:avoid}
 #ercPrt tfoot td{font-weight:bold;background:#eef4fa;-webkit-print-color-adjust:exact;print-color-adjust:exact}#ercPrt .n{text-align:right;white-space:nowrap}
 #ercPrt small{color:#666}#ercPrt ul{margin:4px 0;padding-left:18px}#ercPrt li{text-align:justify;font-size:9.5pt;margin-bottom:3px}
 #ercPrt .tg{padding:1px 6px;border-radius:8px;font-weight:bold;-webkit-print-color-adjust:exact;print-color-adjust:exact}
 #ercPrt .tg.ok{background:#d7f2e2;color:#16623a}#ercPrt .tg.wa{background:#fbecc6;color:#7a5200}#ercPrt .tg.no{background:#fadad7;color:#8f1d14}
}`;document.head.appendChild(st);
}
}
