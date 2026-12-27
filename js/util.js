const $=s=>document.querySelector(s);
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const usd=n=>(n<0?'-':'')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const price=n=>'$'+(+n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:4});
const num=n=>(+n).toLocaleString('en-US',{maximumFractionDigits:9});
const sign=n=>n>0.004?'up':n<-0.004?'down':'';
const pl=n=>`<span class="${sign(n)}">${n>0.004?'+':''}${usd(n)}</span>`;
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};

/* Perbarui isi elemen tanpa membangun ulang semuanya, agar logo tidak berkedip.
   Logo dengan saham yang sama dan isi #list (diurus renderList) dibiarkan. */
function pasang(el,html){
  const t=document.createElement('template');t.innerHTML=html;
  samakan(el,t.content);
}
function samakan(lama,baru){
  const a=[...lama.childNodes],b=[...baru.childNodes];
  b.forEach((n,i)=>{
    const o=a[i];
    if(!o)return lama.appendChild(n);
    if(o.nodeType!=n.nodeType||o.nodeName!=n.nodeName)return lama.replaceChild(n,o);
    if(o.nodeType!=1){if(o.nodeValue!==n.nodeValue)o.nodeValue=n.nodeValue;return}
    if(o.classList.contains('logo')){if(o.dataset.s!==n.dataset.s)lama.replaceChild(n,o);return}
    for(const x of [...o.attributes])if(!n.hasAttribute(x.name))o.removeAttribute(x.name);
    for(const x of [...n.attributes])if(o.getAttribute(x.name)!==x.value)o.setAttribute(x.name,x.value);
    if(o.id!='list')samakan(o,n);
    if(o.nodeName=='SELECT'||o.nodeName=='INPUT'){const v=n.getAttribute('value')??n.value;if(v!=null&&o.type!='file'&&document.activeElement!==o)o.value=v}
  });
  a.slice(b.length).forEach(o=>o.remove());
}
