/* ---------- Tampilan ---------- */
const since=()=>{if(period=='all')return'';const d=new Date(today());d.setDate(d.getDate()-period);return d.toISOString().slice(0,10)};
const banner=()=>(key?'':`<div class="card"><b>${tr('Harga realtime belum aktif','Real-time prices are off')}</b><p class="mute">${tr('Masukkan API key gratis Finnhub. Pencatatan tetap bisa dipakai tanpa key.','Add a free Finnhub API key. You can still record trades without it.')}</p><button class="primary full" data-go="set">${tr('Pasang API key','Add API key')}</button></div>`)+(status?`<p class="err">${esc(status)}</p>`:'');

function home(){
  const {sells,pos}=calc(tx), from=since();
  const done=tx.filter(t=>t.side=='SELL'&&sells[t.id]&&t.date>=from).sort((a,b)=>a.date.localeCompare(b.date)||a.id-b.id);
  const sum=f=>done.reduce((s,t)=>s+sells[t.id][f],0);
  const net=sum('net');
  const invested=pos.reduce((s,p)=>s+p.cost,0);
  const priced=pos.filter(p=>quotes[p.symbol]?.c),base=priced.reduce((s,p)=>s+p.cost,0),value=priced.reduce((s,p)=>s+quotes[p.symbol]?.c*p.qty,0),float=value-base;
  const profit=done.reduce((s,t)=>s+Math.max(0,sells[t.id].net),0),loss=done.reduce((s,t)=>s+Math.min(0,sells[t.id].net),0);
  let run=0;const pts=[0,...done.map(t=>run+=sells[t.id].net)];
  const lo=Math.min(...pts),hi=Math.max(...pts),span=hi-lo||1;
  const line=pts.map((v,i)=>`${i/(pts.length-1||1)*300},${80-(v-lo)/span*70}`).join(' ');
  const win=done.filter(t=>sells[t.id].net>0).length;
  want(pos.map(p=>p.symbol));
  return `${profil()}${banner()}
  <div class="pills">${[['all',tr('Semua','All')],[0,tr('Hari ini','Today')],[7,tr('7 hari','7 days')],[30,tr('30 hari','30 days')],[365,tr('1 tahun','1 year')]].map(([v,n])=>`<button data-period="${v}" class="${period==v?'on':''}">${n}</button>`).join('')}</div>
  <div class="card"><div class="mute">${tr('Dana diinvestasikan (Invested)','Invested')}</div><div class="big">${usd(invested)}</div>
  <div class="row" style="margin-top:8px"><span><span class="mute">${tr('Nilai sekarang','Current value')}</span><br><b>${priced.length||!pos.length?usd(value):'—'}</b></span><span><span class="mute">${tr('P/L berjalan','Unrealized P/L')}</span><br><b>${priced.length||!pos.length?pl(float):'—'}</b>${base?` <span class="${sign(float)}">(${(float/base*100).toFixed(2)}%)</span>`:''}</span></div></div>
  <div class="grid" style="margin-bottom:10px"><div class="card"><div class="mute">${tr('Profit terealisasi','Realized profit')}</div><b class="${sign(profit)}">${usd(profit)}</b></div>
  <div class="card"><div class="mute">${tr('Loss terealisasi','Realized loss')}</div><b class="${sign(loss)}">${usd(loss)}</b></div></div>
  <div class="card"><div class="mute">${tr('P/L bersih (sudah terjual)','Net P/L (sold)')}</div><div class="big">${pl(net)}</div>
  ${done.length?`<svg viewBox="0 0 300 90" preserveAspectRatio="none"><polyline points="${line}" fill="none" stroke="var(--${net<0?'down':'up'})" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`:`<p class="mute">${tr('Belum ada penjualan pada periode ini.','No sales in this period.')}</p>`}</div>
  <div class="grid"><div class="card"><div class="mute">${tr('Selisih harga jual − beli','Sell minus buy price')}</div><b>${pl(sum('gross'))}</b></div>
  <div class="card"><div class="mute">${tr('Total fee','Total fees')}</div><b>${usd(sum('fee'))}</b></div>
  <div class="card"><div class="mute">${tr('Lembar terjual','Shares sold')}</div><b>${num(done.reduce((s,t)=>s+t.qty,0))}</b></div>
  <div class="card"><div class="mute">Win rate</div><b>${done.length?Math.round(win/done.length*100):0}%</b></div></div>
  <h2>${tr('Saham yang dipegang','Your holdings')}</h2>${pos.map(p=>{const c=quotes[p.symbol]?.c,u=c?c*p.qty-p.cost:null;
    return `<div class="card item" data-sym="${esc(p.symbol)}"><div class="row"><div class="lead">${logo(p.symbol)}<div><b>${esc(p.symbol)}</b><div class="mute">${num(p.qty)} ${tr('lembar · modal','shares · avg cost')} ${price(p.cost/p.qty)}</div></div></div>
    <div><b>${c?usd(c*p.qty):'—'}</b><div>${u===null?`<span class="mute">${tr('menunggu harga','waiting for price')}</span>`:pl(u)}</div></div></div></div>`}).join('')||`<p class="mute">${tr('Belum ada. Ketuk + untuk mencatat pembelian.','Nothing yet. Tap + to record a buy.')}</p>`}`;
}
function history(){
  const {sells}=calc(tx);
  const list=tx.filter(t=>t.side==side).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
  return `<h1>${tr('Transaksi','Transactions')}</h1><div class="pills"><button data-side="BUY" class="${side=='BUY'?'on':''}">Buy</button><button data-side="SELL" class="${side=='SELL'?'on':''}">Sell</button></div>
  ${list.map((t,i)=>{const r=sells[t.id];return (t.date!==list[i-1]?.date?kepalaHari(t.date,list,sells):'')+`<div class="card"><div class="row"><div class="lead">${logo(t.symbol)}<div><b>${esc(t.symbol)}</b><div class="mute">${esc(t.date)}</div></div></div>
  <span class="mute">${t.side=='BUY'?'Buy':'Sell'}</span></div>
  ${rincian(t,r)}
  <div class="act"><button data-edit="${t.id}">${tr('Ubah','Edit')}</button><button data-del="${t.id}">${tr('Hapus','Delete')}</button></div></div>`}).join('')||`<p class="mute">${tr('Belum ada transaksi ','No ')}${side=='BUY'?'buy':'sell'}${tr('.',' transactions yet.')}</p>`}`;
}
function market(){
  return `<h1>${tr('Saham AS','US stocks')}</h1>${banner()}<input id="q" placeholder="${tr('Cari kode atau nama, mis. AAPL','Search ticker or name, e.g. AAPL')}" value="${esc(q)}">
  <div class="pills" style="margin-top:10px">${[['all',tr('Semua','All')],['Common Stock',tr('Saham biasa','Common stock')],['ETP','ETF'],['ADR','ADR']].map(([v,n])=>`<button data-type="${v}" class="${type==v?'on':''}">${n}</button>`).join('')}</div><div id="list"></div>`;
}
function renderList(){
  const u=q.trim().toUpperCase();
  let f=symbols.list.filter(s=>(type=='all'||s[2]==type)&&(!u||s[0].includes(u)||s[1].toUpperCase().includes(u)));
  if(u)f.sort((a,b)=>(b[0]==u)-(a[0]==u)||b[0].startsWith(u)-a[0].startsWith(u));
  const pages=Math.max(1,Math.ceil(f.length/15));page=Math.min(page,pages-1);
  const shown=f.slice(page*15,page*15+15);
  pasang($('#list'),`<p class="mute">${f.length.toLocaleString(tr('id-ID','en-US'))} ${tr('simbol','symbols')}</p>`+shown.map(([s,n])=>{const x=quotes[s];return `<div class="card item" data-sym="${esc(s)}"><div class="row"><div class="lead">${logo(s)}<div><b>${esc(s)}</b><div class="mute name">${esc(n)}</div></div></div><div class="kanan"><div>${x?.c?`<b>${price(x.c)}</b><div class="${sign(x.dp)}">${x.dp>0?'+':''}${(x.dp||0).toFixed(2)}%</div>`:`<span class="mute">${x&&x.c===0?'—':'…'}</span>`}</div>${bintang(s)}</div></div></div>`}).join('')+
  (f.length?`<div class="row"><button data-page="-1">‹ ${tr('Sebelumnya','Previous')}</button><span class="mute">${page+1} / ${pages}</span><button data-page="1">${tr('Berikutnya','Next')} ›</button></div>`:''));
  want(shown.map(s=>s[0]));
}
function settings(){
  return `<button class="link" data-go="home">← ${tr('Beranda','Home')}</button><h1>${tr('Profil & pengaturan','Profile & settings')}</h1>${kartuTema()}${kartuBahasa()}<div class="card"><b>${tr('API key Finnhub (gratis)','Finnhub API key (free)')}</b><p class="mute">${tr('Daftar di','Sign up at')} <a href="https://finnhub.io/register" target="_blank" rel="noopener">finnhub.io/register</a>${tr(', lalu salin key dari dashboard.',', then copy the key from the dashboard.')}</p>
  <label for="key">API key</label><input id="key" type="password" value="${esc(key)}" autocomplete="off"><button class="primary full" data-cmd="key">${tr('Simpan & muat saham','Save & load stocks')}</button>${status?`<p class="err">${esc(status)}</p>`:''}</div>
  <div class="card"><label for="method">${tr('Cara menghitung harga beli saat sell','How to calculate buy cost on sell')}</label><select id="method"><option value="FIFO" ${method=='FIFO'?'selected':''}>${tr('FIFO (yang dibeli dulu, dijual dulu)','FIFO (first in, first out)')}</option><option value="AVG" ${method=='AVG'?'selected':''}>${tr('Harga rata-rata','Average cost')}</option></select></div>
  <div class="card"><b>${tr('Tarif biaya otomatis','Automatic fee rates')}</b><p class="mute">${tr('Cocokkan dengan tarif broker Anda. Berlaku untuk transaksi baru.','Match your broker rates. Applies to new transactions.')}</p>
  <label for="t_pct">${tr('Biaya trading (%)','Trading fee (%)')}</label><input id="t_pct" data-tarif="pct" type="number" step="any" min="0" value="${tarif.pct}">
  <label for="t_min">${tr('Biaya trading minimum (USD)','Minimum trading fee (USD)')}</label><input id="t_min" data-tarif="min" type="number" step="any" min="0" value="${tarif.min}">
  <label for="t_ppn">${tr('PPN atas biaya trading (%)','VAT on trading fee (%)')}</label><input id="t_ppn" data-tarif="ppn" type="number" step="any" min="0" value="${tarif.ppn}"></div>
  <div class="card"><b>${tr('Data & ekspor','Data & export')}</b><p class="mute">${tr('Data tersimpan di akun Anda (Cloud Firestore) dan tersinkron antar perangkat.','Data is saved to your account (Cloud Firestore) and syncs across devices.')}</p>${pilihPeriode()}<div class="act"><button data-cmd="pdf">${tr('Ekspor PDF','Export PDF')}</button><button data-cmd="csv">${tr('Ekspor CSV','Export CSV')}</button></div><label for="file">${tr('Impor cadangan JSON lama (mengganti data sekarang)','Import old JSON backup (replaces current data)')}</label><input id="file" type="file" accept=".json"><p class="err" id="pdfmsg"></p></div>`;
}
const ic=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON={home:ic('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
history:ic('<path d="M7 4v16M3.5 7.5 7 4l3.5 3.5M17 20V4M13.5 16.5 17 20l3.5-3.5"/>'),
add:ic('<path d="M12 5v14M5 12h14"/>'),
market:ic('<path d="M3 3v18h18M7 15l4-5 3 3 6-7"/>'),
fav:ic('<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>'),
set:ic('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>')};
const memuat=()=>`<p class="mute" style="text-align:center;margin-top:40vh">${tr('Memuat data Anda…','Loading your data…')}</p>${status?`<p class="err" style="text-align:center">${esc(status)}</p><button class="full" data-auth="logout">${tr('Keluar (Logout)','Log out')}</button>`:''}`;
function render(){
  const y=scrollY;
  const isi=ready?{home,history,market,fav:favorit,set:settings}[view]():memuat();
  // halaman pengaturan dibangun ulang penuh (ada kartu akun tambahan dan pilihan)
  if(ready&&view=='set')$('#app').innerHTML=isi;else pasang($('#app'),isi);
  if(ready&&view=='market')renderList();
  $('#nav').innerHTML=[['home',tr('Beranda','Home')],['history',tr('Transaksi','Transactions')],['add',''],['market',tr('Pasar','Market')],['fav',tr('Favorit','Favorites')]].map(([v,n])=>v=='add'?`<button data-cmd="add" aria-label="${tr('Tambah transaksi','Add transaction')}">${ICON.add}</button>`:`<button data-go="${v}" class="${view==v?'on':''}" aria-label="${n}" title="${n}">${ICON[v]}</button>`).join('');
  scrollTo(0,y);
}
