/* ---------- Status aplikasi ---------- */
const TARIF_AWAL={pct:0.3,min:0.1,ppn:11};
let tx=[], favList=[], key='', method='FIFO', tarif={...TARIF_AWAL};
let symbols=load('symbols',{at:0,list:[]}), quotes=load('quotes',{});
let view='home', side='BUY', period='all', q='', type='all', page=0, detail='', status='';
let ready=false; // true setelah data Firestore pertama diterima
