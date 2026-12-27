/* ---------- API Finnhub ---------- */
async function api(path){
  let r;
  try{r=await fetch('https://finnhub.io/api/v1/'+path+(path.includes('?')?'&':'?')+'token='+encodeURIComponent(key))}
  catch{throw Error(tr('Tidak bisa menghubungi Finnhub. Periksa koneksi, VPN, atau pemblokir iklan.','Could not reach Finnhub. Check your connection, VPN or ad blocker.'))}
  if(!r.ok)throw Error(r.status==401||r.status==403?tr('API key ditolak.','API key rejected.'):r.status==429?tr('Batas 60 permintaan per menit tercapai.','Limit of 60 requests per minute reached.'):'Server error '+r.status);
  return r.json();
}
/* Daftar saham disertakan di aplikasi (js/stocks.js): alamat daftar saham Finnhub tidak bisa diakses dari browser. */
let muatDaftar;
function bacaDaftar(){
  return muatDaftar??=new Promise((ok,no)=>{
    const s=document.createElement('script');s.src='js/stocks.js';
    s.onload=()=>{symbols={at:Date.now(),list:STOCKS};ok()};
    s.onerror=()=>{s.remove();muatDaftar=null;no(Error(tr('Daftar saham gagal dimuat (js/stocks.js).','Could not load the stock list (js/stocks.js).')))};
    document.head.appendChild(s);
  });
}
/* check=true: sekaligus menguji API key */
async function loadSymbols(check){
  try{
    await bacaDaftar();
    if(check&&key){status=tr('Memeriksa API key…','Checking API key…');render();await api('quote?symbol=AAPL')}
    status='';
  }catch(e){status=e.message}
  render();
}
addEventListener('DOMContentLoaded',()=>loadSymbols());
let queue=[],busy=false;
function want(list){
  if(!key)return;
  for(const s of list)if(!queue.includes(s)&&Date.now()-(quotes[s]?.at||0)>30000)queue.push(s);
  pump();subscribe(list);
}
async function pump(){
  if(busy||!queue.length)return;busy=true;
  const s=queue.shift();
  try{
    const d=await api('quote?symbol='+encodeURIComponent(s));
    quotes[s]={c:d.c,d:d.d,dp:d.dp,o:d.o,h:d.h,l:d.l,pc:d.pc,at:Date.now()};
    save('quotes',quotes);status='';softRender();
  }catch(e){status=e.message;softRender()}
  setTimeout(()=>{busy=false;pump()},1100);
}
let ws,subs=new Set(),retry;
function connect(){
  clearTimeout(retry);if(ws){ws.onclose=null;ws.close()}
  if(!key)return;
  ws=new WebSocket('wss://ws.finnhub.io?token='+encodeURIComponent(key));
  ws.onopen=()=>subs.forEach(s=>ws.send(JSON.stringify({type:'subscribe',symbol:s})));
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.type!='trade')return;
    for(const t of m.data){const x=quotes[t.s];if(!x)continue;x.c=t.p;if(x.pc){x.d=t.p-x.pc;x.dp=x.d/x.pc*100}}
    softRender()};
  ws.onclose=()=>retry=setTimeout(connect,10000);
}
function subscribe(list){
  const next=new Set([...calc(tx).pos.map(p=>p.symbol),...list].slice(0,50));
  const send=(type,symbol)=>ws?.readyState==1&&ws.send(JSON.stringify({type,symbol}));
  subs.forEach(s=>next.has(s)||send('unsubscribe',s));
  next.forEach(s=>subs.has(s)||send('subscribe',s));
  subs=next;
}
let timer;
function softRender(){if(timer)return;timer=setTimeout(()=>{timer=0;
  if(document.activeElement?.id=='q'){if(view=='market')renderList()}else render();
  if($('#dlg').open&&detail)updateDetail()},700)}

const logo=s=>`<i class="logo" aria-hidden="true">${esc(s[0])}<img alt="" loading="lazy" src="https://raw.githubusercontent.com/nvstly/icons/main/ticker_icons/${encodeURIComponent(s)}.png" onload="this.parentNode.firstChild.textContent=''" onerror="this.remove()"></i>`;
