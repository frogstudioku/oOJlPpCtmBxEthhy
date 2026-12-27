/* ---------- Profil & hari ---------- */
const lokal=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
function labelHari(date){
  const k=new Date();k.setDate(k.getDate()-1);
  const full=new Date(date+'T00:00').toLocaleDateString(tr('id-ID','en-US'),{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  return date==today()?[tr('Hari ini','Today'),full]:date==lokal(k)?[tr('Kemarin','Yesterday'),full]:[full,''];
}
function kepalaHari(date,list,sells){
  const d=list.filter(t=>t.date==date),[a,b]=labelHari(date);
  const total=side=='SELL'?pl(d.reduce((s,t)=>s+(sells[t.id]?.net||0),0)):usd(d.reduce((s,t)=>s+r2(t.qty*t.price)+t.fee,0));
  return `<div class="row day"><div><h2>${a}</h2><div class="mute">${b?b+' · ':''}${d.length} ${tr('transaksi','transaction'+(d.length>1?'s':''))}</div></div><div><span class="mute">${side=='SELL'?tr('Laba/rugi','Profit/loss'):tr('Total beli','Total bought')}</span><br><b>${total}</b></div></div>`;
}
const salam=()=>{const h=new Date().getHours();return h>=4&&h<11?tr('Selamat pagi!','Good morning!'):h>=11&&h<15?tr('Selamat siang!','Good afternoon!'):h>=15&&h<18?tr('Selamat sore!','Good afternoon!'):tr('Selamat malam!','Good evening!')};
function avatar(){
  const src=window.akun?.foto||window.akun?.photo||'';
  return `<span class="ava">${/^(data:image\/|https:\/\/)/.test(src)?`<img alt="" referrerpolicy="no-referrer" src="${esc(src)}">`:esc((window.akun?.name||'T')[0].toUpperCase())}</span>`;
}
const profil=()=>`<header class="prof"><button class="who" data-go="set" aria-label="${tr('Buka profil dan pengaturan','Open profile and settings')}">${avatar()}<span><span class="mute" id="salam">${salam()}</span><b>${esc(window.akun?.name||'Trader')}</b></span></button>
  <button class="round" data-cmd="cari" aria-label="${tr('Cari saham','Search stocks')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg></button></header>`;
function pilihFoto(file){
  const gagal=()=>{const m=$('#fotomsg');if(m)m.textContent=tr('Foto tidak bisa dipakai. Coba JPG atau PNG.','This photo cannot be used. Try JPG or PNG.')};
  const r=new FileReader();r.onerror=gagal;
  r.onload=()=>{const im=new Image();im.onerror=gagal;im.onload=()=>{
    const c=document.createElement('canvas'),s=Math.min(im.width,im.height);c.width=c.height=192;
    c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,192,192);
    const foto=c.toDataURL('image/jpeg',.85);savePref({photo:foto});window.akun.foto=foto;$('#akun')?.remove();render();window.kartuAkun?.()};
    im.src=r.result};
  r.readAsDataURL(file);
}
let hariIni='';
setInterval(()=>{const s=$('#salam');if(s)s.textContent=salam();if(hariIni&&hariIni!=today()&&!$('#dlg').open)render();hariIni=today()},30000);

/* ---------- Tema ---------- */
function pakaiTema(t){document.documentElement.dataset.mode=t=='light'?'light':'dark'}
pakaiTema(load('tema','dark'));
const kartuTema=()=>{const t=document.documentElement.dataset.mode;return `<div class="card"><b>${tr('Tampilan','Appearance')}</b><div class="act">${[['dark',tr('Mode gelap','Dark mode')],['light',tr('Mode terang','Light mode')]].map(([v,n])=>`<button data-tema="${v}" class="${t==v?'on':''}" aria-pressed="${t==v}">${n}</button>`).join('')}</div></div>`};
document.addEventListener('click',e=>{const t=e.target.closest('[data-tema]')?.dataset.tema;if(!t)return;pakaiTema(t);save('tema',t);savePref({theme:t});render();window.kartuAkun?.()});

/* ---------- Favorit ---------- */
const favs=()=>favList;
const bintang=s=>{const on=favs().includes(s);return `<button class="star${on?' aktif':''}" data-fav="${esc(s)}" aria-pressed="${on}" aria-label="${on?tr('Hapus dari favorit','Remove from favorites'):tr('Tambah ke favorit','Add to favorites')}">${ICON.fav}</button>`};
function favorit(){
  const list=favs();
  want(list);
  return `<h1>${tr('Saham favorit','Favorite stocks')}</h1>`+(list.map(s=>{const n=symbols.list.find(y=>y[0]==s)?.[1]||'';const x=quotes[s],info=x?.c?`<b>${price(x.c)}</b><div class="${sign(x.dp)}">${x.dp>0?'+':''}${(x.dp||0).toFixed(2)}%</div>`:'<span class="mute">…</span>';
    return `<div class="card item" data-sym="${esc(s)}"><div class="row"><div class="lead">${logo(s)}<div><b>${esc(s)}</b><div class="mute name">${esc(n)}</div></div></div><div class="kanan"><div>${info}</div>${bintang(s)}</div></div></div>`}).join('')
    ||`<p class="mute">${tr('Belum ada favorit. Ketuk bintang di daftar saham untuk menambahkan.','No favorites yet. Tap the star in the stock list to add one.')}</p><button class="primary full" data-go="market">${tr('Lihat daftar saham','Browse stocks')}</button>`);
}
