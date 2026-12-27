/* ---------- Dialog ---------- */
function form(t){
  if(!ready)return;
  detail='';
  const d=$('#dlg');
  d.innerHTML=`<form id="f" data-id="${t.id||''}"><div class="pills"><button type="button" data-fs="BUY">Buy</button><button type="button" data-fs="SELL">Sell</button></div>
  <div class="f2"><div><label for="fsym">${tr('Kode saham','Ticker')}</label><input id="fsym" required maxlength="12" list="dl" value="${esc(t.symbol||'')}" autocomplete="off" style="text-transform:uppercase"><datalist id="dl"></datalist></div><div><label for="fdate">${tr('Tanggal','Date')}</label><input id="fdate" type="date" required max="${today()}" value="${esc(t.date||today())}"></div></div><div class="f2"><div><label for="fqty">${tr('Jumlah lembar','Shares')}</label><input id="fqty" type="number" step="any" min="0.000000001" required value="${t.qty||''}"></div><div><label for="fprice">${tr('Harga per lembar (USD)','Price per share (USD)')}</label><input id="fprice" type="number" step="any" min="0.0001" required value="${t.price||''}"></div></div><div class="f3"><div><label for="fta">${tr('Biaya trading','Trading fee')} (USD)</label><input id="fta" data-fee type="number" step="any" min="0"></div><div><label for="freg">${tr('Biaya regulator','Regulator fee')} (USD)</label><input id="freg" data-fee type="number" step="any" min="0"></div><div><label for="fppn">${tr('PPN','VAT')} (USD)</label><input id="fppn" data-fee type="number" step="any" min="0"></div></div><button type="button" data-cmd="auto" style="margin-top:8px;font-size:13px">${tr('Hitung biaya otomatis','Recalculate fees')}</button>
  <p class="mute" id="prev" style="margin-top:10px"></p><p class="err" id="ferr"></p>
  <div class="f-act"><button type="button" class="full" data-cmd="close">${tr('Batal','Cancel')}</button><button class="primary full">${tr('Simpan','Save')}</button></div></form>`;
  const fb=t.id?(t.fb||[t.fee,0,0]):null;
  if(fb){$('#f').dataset.manual=1;['fta','freg','fppn'].forEach((k,i)=>$('#'+k).value=fb[i])}
  setSide(t.side||'BUY');preview();if(!d.open)d.showModal();navOn(t.id?view:'add');
}
function navOn(v){document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',(b.dataset.cmd||b.dataset.go)==v))}
function setSide(s){$('#f').dataset.side=s;document.querySelectorAll('[data-fs]').forEach(b=>b.classList.toggle('on',b.dataset.fs==s));preview()}
function read(){return{id:+$('#f').dataset.id||Date.now(),side:$('#f').dataset.side,symbol:$('#fsym').value.trim().toUpperCase(),date:$('#fdate').value,qty:+$('#fqty').value,price:+$('#fprice').value,fb:['fta','freg','fppn'].map(k=>+$('#'+k).value||0),get fee(){return r2(this.fb[0]+this.fb[1]+this.fb[2])}}}
function preview(){
  if(!$('#prev'))return;
  if(!$('#f').dataset.manual){const x=read(),b=biaya(x.side,x.qty,x.price);['fta','freg','fppn'].forEach((k,i)=>$('#'+k).value=b[i])}
  const t={...read()},others=tx.filter(x=>x.id!=t.id);
  let s=`${tr('Jumlah trade','Trade amount')}: ${usd(r2(t.qty*t.price))} · ${tr('Total biaya','Total fees')}: ${usd(t.fee)}<br>Total: <b>${usd(r2(t.qty*t.price)+(t.side=='BUY'?t.fee:-t.fee))}</b>`;
  const own=calc(others).pos.find(p=>p.symbol==t.symbol)?.qty||0;
  if(t.side=='SELL'){
    s+=` · ${tr('Dipegang','Held')}: ${num(own)} ${tr('lembar','shares')}`;
    const r=t.qty&&t.price&&calc([...others,t]).sells[t.id];
    if(r)s+=`<br>${r.net<0?tr('Rugi bersih','Net loss'):tr('Untung bersih','Net profit')}: ${pl(r.net)}`;
  }
  $('#prev').innerHTML=s;
}
function openDetail(s){
  detail=s;const n=symbols.list.find(x=>x[0]==s)?.[1]||'';
  $('#dlg').innerHTML=`<div class="row"><div class="lead">${logo(s)}<div><b style="font-size:22px">${esc(s)}</b><div class="mute">${esc(n)}</div></div></div><div class="kanan">${bintang(s)}<button data-cmd="close" aria-label="${tr('Tutup','Close')}">✕</button></div></div><div id="quote"></div>
  <iframe title="${tr('Grafik','Chart')} ${esc(s)}" src="https://s.tradingview.com/widgetembed/?symbol=${encodeURIComponent(s)}&interval=D&theme=${document.documentElement.dataset.mode}&style=1&locale=${lang}"></iframe>
  <div class="grid"><button data-trade="SELL">Sell</button><button class="primary" data-trade="BUY">Buy</button></div><p class="mute" style="margin-top:8px">${tr('Tombol ini hanya mencatat, tidak mengirim order ke broker.','These buttons only record; no order is sent to a broker.')}</p>`;
  updateDetail();$('#dlg').showModal();want([s]);
}
function updateDetail(){
  const x=quotes[detail],el=$('#quote');if(!el)return;
  el.innerHTML=x?.c?`<div class="big">${price(x.c)}</div><div class="${sign(x.d)}">${x.d>0?'▲':'▼'} ${usd(x.d||0)} (${(x.dp||0).toFixed(2)}%)</div>
  <div class="row mute"><span>${tr('Buka','Open')} ${price(x.o)} · ${tr('Tutup lalu','Prev close')} ${price(x.pc)}</span><span>H ${price(x.h)} · L ${price(x.l)}</span></div>`:`<p class="mute">${key?tr('Memuat harga…','Loading price…'):tr('Pasang API key untuk melihat harga.','Add an API key to see prices.')}</p>`;
}
