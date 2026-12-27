/* ---------- Biaya ---------- */
const r2=n=>Math.round((n+1e-9)*100)/100;
function biaya(side,qty,price){
  const v=r2(qty*price);if(!(v>0))return[0,0,0];
  const up=n=>Math.max(0.01,Math.ceil(n*100-1e-9)/100);
  const trade=r2(Math.max(v*tarif.pct/100,tarif.min));
  const reg=side=='BUY'?r2(Math.max(0.02,Math.min(v*0.0005,0.1))):r2(up(v*0.0000206)+Math.min(up(qty*0.000166),8.3)+up(qty*0.0000265));
  return[trade,reg,r2(trade*tarif.ppn/100)];
}
function rincian(t,r){
  const v=r2(t.qty*t.price),b=t.fb||[t.fee,0,0],s=t.side=='BUY'?'+':'-';
  const row=(a,c,k='mute')=>`<div class="row" style="margin-top:4px"><span class="${k}">${a}</span><span>${c}</span></div>`;
  return `<hr>${row(tr('Saham terisi','Filled shares'),num(t.qty))}${row(tr('Harga eksekusi','Execution price'),price(t.price))}${row(tr('Jumlah trade','Trade amount'),usd(v))}<hr>
  ${t.fb?row(tr('Biaya trading','Trading fee'),s+usd(b[0]))+row(tr('Biaya regulator','Regulator fee'),s+usd(b[1]))+row(tr('PPN','VAT'),s+usd(b[2])):row(tr('Fee','Fee'),s+usd(t.fee))}<hr>
  ${row('<b>Total</b>',`<b>${usd(t.side=='BUY'?v+t.fee:v-t.fee)}</b>`,'')}
  ${r?row(`<b>${r.net<0?tr('Rugi bersih','Net loss'):tr('Laba bersih','Net profit')}</b>`,`<b>${pl(r.net)}</b> <span class="${sign(r.net)}">(${r.pct.toFixed(2)}%)</span>`,'')+row(tr('Harga beli','Buy cost'),usd(r.cost))+row(tr('Selisih jual − beli','Sell minus buy'),pl(r.gross))+row(tr('Laba sebelum fee beli','Profit before buy fees'),pl(r.gross-t.fee)):''}`;
}
