/* ---------- Periode ekspor ---------- */
let expPer='all',expDate=today();
function rentang(){
  const d=new Date(expDate+'T00:00'),fmt=(x,o)=>x.toLocaleDateString(tr('id-ID','en-US'),o),pjg={day:'numeric',month:'long',year:'numeric'};
  if(expPer=='day')return{from:expDate,to:expDate,label:fmt(d,pjg),file:expDate};
  if(expPer=='week'){
    const a=new Date(d);a.setDate(d.getDate()-(d.getDay()+6)%7);const b=new Date(a);b.setDate(a.getDate()+6);
    return{from:lokal(a),to:lokal(b),label:`${fmt(a,pjg)} - ${fmt(b,pjg)}`,file:`${tr('minggu','week')}-${lokal(a)}`};
  }
  if(expPer=='month'){const m=expDate.slice(0,7);return{from:m+'-01',to:m+'-31',label:fmt(d,{month:'long',year:'numeric'}),file:m}}
  if(expPer=='year'){const y=expDate.slice(0,4);return{from:y+'-01-01',to:y+'-12-31',label:`${tr('Tahun','Year')} ${y}`,file:y}}
  return{from:'0000-00-00',to:'9999-99-99',label:tr('Semua transaksi','All transactions'),file:today()};
}
const dalamPeriode=()=>{const{from,to}=rentang();return tx.filter(t=>t.date>=from&&t.date<=to)};
function pilihPeriode(){
  return `<label for="exper">${tr('Periode laporan','Report period')}</label><select id="exper">${[['all',tr('Semua','All')],['day',tr('Per hari','Daily')],['week',tr('Per minggu','Weekly')],['month',tr('Per bulan','Monthly')],['year',tr('Per tahun','Yearly')]].map(([v,n])=>`<option value="${v}" ${expPer==v?'selected':''}>${n}</option>`).join('')}</select>
  ${expPer=='all'?'':`<label for="exdate">${tr('Tanggal dalam periode','Any date in the period')}</label><input id="exdate" type="date" value="${expDate}">`}
  <p class="mute" style="margin-top:8px">${esc(rentang().label)} · ${dalamPeriode().length} ${tr('transaksi','transactions')}</p>`;
}

/* ---------- Ekspor PDF ---------- */
const muat=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(Error(tr('Pustaka PDF gagal dimuat. Periksa koneksi.','Could not load the PDF library. Check your connection.')))};document.head.appendChild(s)});
async function gambarHeader(){
  const imgs=[...document.querySelectorAll('#splash .sp-icon img,#splash .sp-word')];
  await Promise.all(imgs.map(i=>i.decode()));
  const [a,b,w]=imgs,H=a.naturalHeight,iw=a.naturalWidth,ww=w.naturalWidth*H/w.naturalHeight;
  const c=document.createElement('canvas');c.width=Math.round(iw+50+ww);c.height=H;
  const x=c.getContext('2d');x.drawImage(a,0,0,iw,H);x.drawImage(b,0,0,iw,H);x.drawImage(w,iw+50,0,ww,H);
  return{data:c.toDataURL('image/png'),rasio:c.width/H};
}
async function buatPDF(){
  if(!window.jspdf)await muat('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
  if(!window.jspdf.jsPDF.API.autoTable)await muat('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js');
  const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),logo=await gambarHeader(),{sells}=calc(tx),per=rentang(),pilih=dalamPeriode(),{pos}=calc(tx.filter(t=>t.date<=per.to));
  doc.setFillColor(13,15,11);doc.rect(0,0,210,36,'F');
  doc.addImage(logo.data,'PNG',14,8,13*logo.rasio,13);
  doc.setTextColor(244,246,239);doc.setFontSize(11);doc.text('Profit and Loss in One Tab',14,29);
  doc.setFontSize(9);doc.text(tr('Laporan transaksi saham AS (USD)','US stock transaction report (USD)'),196,15,{align:'right'});
  doc.text(tr('Dicetak ','Printed ')+new Date().toLocaleDateString(tr('id-ID','en-US'),{day:'numeric',month:'long',year:'numeric'}),196,21,{align:'right'});
  if(window.akun?.name)doc.text(String(window.akun.name),196,27,{align:'right'});
  doc.text(per.label,196,32,{align:'right'});
  const r=pilih.map(t=>sells[t.id]).filter(Boolean),jml=f=>r.reduce((s,x)=>s+f(x),0),net=jml(x=>x.net);
  const warna=v=>v>0.004?[17,128,58]:v<-0.004?[198,40,40]:[22,26,15];
  doc.autoTable({startY:43,theme:'plain',styles:{fontSize:10,cellPadding:1.5},head:[[tr('Dana diinvestasikan','Invested'),tr('P/L bersih terealisasi','Realized net P/L'),'Profit','Loss',tr('Total biaya','Total fees')]],
    body:[[usd(pos.reduce((s,p)=>s+p.cost,0)),usd(net),usd(jml(x=>Math.max(0,x.net))),usd(jml(x=>Math.min(0,x.net))),usd(pilih.reduce((s,t)=>s+t.fee,0))]],
    headStyles:{textColor:[91,97,82],fontStyle:'normal',fontSize:8},bodyStyles:{fontStyle:'bold',textColor:[22,26,15]},
    didParseCell:d=>{if(d.section=='body'&&[1,2,3].includes(d.column.index))d.cell.styles.textColor=warna([net,jml(x=>Math.max(0,x.net)),jml(x=>Math.min(0,x.net))][d.column.index-1])}});
  const list=[...pilih].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
  doc.autoTable({startY:doc.lastAutoTable.finalY+6,margin:{left:14,right:14},styles:{fontSize:8,cellPadding:2},
    headStyles:{fillColor:[200,238,75],textColor:[20,24,10]},
    head:[[tr('Tanggal','Date'),tr('Tipe','Type'),tr('Saham','Stock'),tr('Lembar','Shares'),tr('Harga','Price'),tr('Biaya','Fees'),'Total',tr('Laba/Rugi','P/L')]],
    body:list.length?list.map(t=>[t.date,t.side=='BUY'?'Buy':'Sell',t.symbol,num(t.qty),price(t.price),usd(t.fee),usd(r2(t.qty*t.price)+(t.side=='BUY'?t.fee:-t.fee)),sells[t.id]?usd(sells[t.id].net):'-']):[[{content:tr('Belum ada transaksi.','No transactions yet.'),colSpan:8}]],
    columnStyles:{3:{halign:'right'},4:{halign:'right'},5:{halign:'right'},6:{halign:'right'},7:{halign:'right'}},
    didParseCell:d=>{if(d.section=='head'&&d.column.index>2)d.cell.styles.halign='right';if(d.section=='body'&&d.column.index==1&&list.length){Object.assign(d.cell.styles,{textColor:list[d.row.index].side=='BUY'?[17,128,58]:[198,40,40],fontStyle:'bold'})}if(d.section=='body'&&d.column.index==7&&list.length){const s=sells[list[d.row.index].id];if(s){d.cell.styles.textColor=warna(s.net);d.cell.styles.fontStyle='bold'}}}});
  const n=doc.getNumberOfPages();
  for(let i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(8);doc.setTextColor(130);doc.text(`TradeTab - ${tr('halaman','page')} ${i}/${n}`,196,290,{align:'right'})}
  return doc.output('blob');
}
async function eksporPDF(btn){
  const m=()=>$('#msg')||$('#pdfmsg');btn.disabled=true;btn.textContent=tr('Membuat PDF…','Creating PDF…');
  try{await download(`tradetab-${rentang().file}.pdf`,await buatPDF())}catch(e){if(m())m().textContent=e.message||tr('PDF gagal dibuat.','Could not create the PDF.')}
  btn.disabled=false;btn.textContent=tr('Ekspor PDF','Export PDF');
}
function download(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
