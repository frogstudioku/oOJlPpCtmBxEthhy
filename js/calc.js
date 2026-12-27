/* ---------- Perhitungan ---------- */
function calc(list,m=method){
  const lots={}, sells={}; let error='';
  const sorted=[...list].sort((a,b)=>a.date.localeCompare(b.date)||(a.side==b.side?a.id-b.id:a.side=='BUY'?-1:1));
  for(const t of sorted){
    const L=lots[t.symbol]??=[];
    if(t.side=='BUY'){
      L.push({qty:t.qty,price:r2(t.qty*t.price)/t.qty,fee:t.fee/t.qty});
      if(m=='AVG'){
        const n=L.reduce((s,l)=>s+l.qty,0);
        lots[t.symbol]=[{qty:n,price:L.reduce((s,l)=>s+l.qty*l.price,0)/n,fee:L.reduce((s,l)=>s+l.qty*l.fee,0)/n}];
      }
      continue;
    }
    let left=t.qty,cost=0,buyFee=0;
    while(left>1e-8&&L.length){
      const l=L[0],n=Math.min(left,l.qty);
      cost+=n*l.price;buyFee+=n*l.fee;l.qty-=n;left-=n;
      if(l.qty<1e-8)L.shift();
    }
    if(left>1e-8){error=tr(`Lembar ${t.symbol} tidak cukup untuk sell tanggal ${t.date}.`,`Not enough ${t.symbol} shares to sell on ${t.date}.`);continue}
    const gross=r2(t.qty*t.price)-cost;
    sells[t.id]={cost,gross,fee:buyFee+t.fee,net:gross-buyFee-t.fee,pct:(gross-buyFee-t.fee)/(cost+buyFee)*100};
  }
  const pos=Object.entries(lots).map(([symbol,L])=>({symbol,qty:L.reduce((s,l)=>s+l.qty,0),cost:L.reduce((s,l)=>s+l.qty*(l.price+l.fee),0)})).filter(p=>p.qty>1e-8);
  return {sells,pos,error};
}

/* Bentuk satu transaksi yang sah (dipakai untuk data Firestore dan impor JSON) */
const validTx=t=>!!t&&Number.isFinite(t.id)&&['BUY','SELL'].includes(t.side)&&/^[A-Z0-9.\-]{1,12}$/.test(t.symbol)&&/^\d{4}-\d\d-\d\d$/.test(t.date)&&[t.qty,t.price,t.fee].every(Number.isFinite)&&t.qty>0&&t.price>0&&t.fee>=0&&(t.fb===undefined||(Array.isArray(t.fb)&&t.fb.length===3&&t.fb.every(n=>Number.isFinite(n)&&n>=0)));
