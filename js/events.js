/* ---------- Event ---------- */
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-go],[data-cmd],[data-period],[data-side],[data-type],[data-page],[data-fav],[data-sym],[data-edit],[data-del],[data-fs],[data-trade]');
  if(!el)return;const d=el.dataset;
  if(d.fs)return setSide(d.fs);
  if(d.fav){const s=d.fav,l=favs();favList=l.includes(s)?l.filter(x=>x!=s):[...l,s];savePref({favs:favList});const dlg=el.closest('dialog');render();if(dlg){el.outerHTML=bintang(s)}return}
  if(d.sym)return openDetail(d.sym);
  if(d.edit)return form(tx.find(t=>t.id==d.edit));
  if(d.trade){const s=detail;return form({side:d.trade,symbol:s,price:quotes[s]?.c})}
  if(d.del){if(!confirm(tr('Hapus transaksi ini?','Delete this transaction?')))return;const err=commit(tx.filter(t=>t.id!=d.del));if(err)alert(tr('Tidak bisa dihapus. ','Cannot delete. ')+err)}
  if(d.go){view=d.go;status='';scrollTo(0,0)}
  if(d.period)period=d.period;
  if(d.side)side=d.side;
  if(d.type){type=d.type;page=0}
  if(d.page){page=Math.max(0,page+ +d.page);renderList();return}
  if(d.cmd=='add')return form({side:'BUY'});
  if(d.cmd=='auto'){delete $('#f').dataset.manual;preview();return}
  if(d.cmd=='cari'){view='market';render();$('#q')?.focus();return}
  if(d.cmd=='close'){$('#dlg').close();detail='';return}
  if(d.cmd=='key'){key=$('#key').value.trim();savePref({key});status='';connect();loadSymbols(true).then(()=>{if(!status){view='market';render()}});return}
  if(d.cmd=='pdf')return eksporPDF(el);
  if(d.cmd=='csv'){const {sells}=calc(tx);return download(`tradetab-${rentang().file}.csv`,[tr('Tanggal,Tipe,Saham,Lembar,Harga,Fee,Biaya Trading,Biaya Regulator,PPN,Harga Beli,Selisih,Untung Rugi Bersih','Date,Type,Stock,Shares,Price,Fee,Trading Fee,Regulator Fee,VAT,Buy Cost,Gross,Net P/L'),...dalamPeriode().map(t=>{const r=sells[t.id];return[t.date,t.side,t.symbol,t.qty,t.price,t.fee,...(t.fb||[t.fee,0,0]),r?.cost.toFixed(2)??'',r?.gross.toFixed(2)??'',r?.net.toFixed(2)??''].join(',')})].join('\n'))}
  render();
});
document.addEventListener('input',e=>{
  if(e.target.id=='q'){q=e.target.value;page=0;renderList()}
  if(e.target.closest('#f')){if(e.target.hasAttribute('data-fee'))$('#f').dataset.manual=1;preview();
    if(e.target.id=='fsym'){const u=e.target.value.toUpperCase();$('#dl').innerHTML=u?symbols.list.filter(s=>s[0].startsWith(u)).slice(0,20).map(s=>`<option value="${esc(s[0])}">${esc(s[1])}</option>`).join(''):''}}
});
document.addEventListener('change',async e=>{
  if(e.target.id=='foto'&&e.target.files[0])return pilihFoto(e.target.files[0]);
  if(e.target.dataset.tarif){tarif={...tarif,[e.target.dataset.tarif]:Math.max(0,+e.target.value||0)};savePref({tarif})}
  if(e.target.id=='exper'){expPer=e.target.value;render();window.kartuAkun?.()}
  if(e.target.id=='exdate'&&e.target.value){expDate=e.target.value;render();window.kartuAkun?.()}
  if(e.target.id=='method'){const m=e.target.value;method=m;savePref({method});render()}
  if(e.target.id=='file'&&e.target.files[0]){
    try{
      const j=JSON.parse(await e.target.files[0].text());
      const ok=Array.isArray(j.tx)&&j.tx.every(validTx);
      if(!ok)throw Error(tr('Format file tidak dikenali.','Unrecognized file format.'));
      if(!confirm(tr('Ganti semua data dengan isi file?','Replace all data with this file?')))return;
      if(j.method=='FIFO'||j.method=='AVG'){method=j.method;savePref({method})}
      const err=commit(j.tx);if(err)throw Error(err);
      alert(tr('Data berhasil diimpor.','Data imported.'));render();
    }catch(x){alert(x.message)}
  }
});
document.addEventListener('submit',e=>{
  if(e.target.id!='f')return;
  e.preventDefault();const t={...read()};
  if(!/^[A-Z0-9.\-]{1,12}$/.test(t.symbol))return $('#ferr').textContent=tr('Kode saham tidak valid.','Invalid ticker.');
  if(symbols.list.length&&!symbols.list.some(s=>s[0]==t.symbol))return $('#ferr').textContent=tr('Kode ini tidak ada di daftar saham AS.','This ticker is not in the US stock list.');
  if(!(t.qty>0&&t.price>0&&t.fee>=0))return $('#ferr').textContent=tr('Periksa lembar, harga, dan fee.','Check shares, price and fees.');
  const err=commit([...tx.filter(x=>x.id!=t.id),t]);
  if(err)return $('#ferr').textContent=err;
  side=t.side;view='history';$('#dlg').close();render();
});
$('#dlg').addEventListener('close',()=>{detail='';navOn(view)});
setInterval(()=>{if(!document.hidden&&window.akun&&(view=='home'||view=='market'||view=='fav'))softRender()},30000);
