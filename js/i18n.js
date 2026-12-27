let lang=load('lang','en')=='id'?'id':'en';
const tr=(id,en)=>lang=='id'?id:en;
document.documentElement.lang=lang;
const kartuBahasa=()=>`<div class="card"><b>${tr('Bahasa','Language')}</b><div class="act">${[['en','English'],['id','Bahasa Indonesia']].map(([v,n])=>`<button data-lang="${v}" class="${lang==v?'on':''}" aria-pressed="${lang==v}">${n}</button>`).join('')}</div></div>`;
function pakaiBahasa(v){lang=v=='id'?'id':'en';save('lang',lang);document.documentElement.lang=lang}
document.addEventListener('click',e=>{const v=e.target.closest('[data-lang]')?.dataset.lang;if(!v)return;pakaiBahasa(v);status='';savePref({lang});render();window.kartuAkun?.()});
