/* Kunci zoom */
(()=>{let m=document.querySelector('meta[name=viewport]');if(!m){m=document.createElement('meta');m.name='viewport';document.head.appendChild(m)}
m.content='width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
const stop=e=>e.preventDefault(),o={passive:false};
['gesturestart','gesturechange','gestureend','dblclick'].forEach(n=>document.addEventListener(n,stop,o));
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},o);
addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)e.preventDefault()},o);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['+','-','=','0'].includes(e.key))e.preventDefault()});
})();
