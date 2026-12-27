/* ---------- Penyimpanan Cloud Firestore ----------
   users/{uid}                     : profil dan pengaturan
   users/{uid}/transactions/{id}   : satu dokumen per transaksi */
let db=null, userRef=null, unsub=[];

function initStore(){
  db=firebase.firestore();
  db.enablePersistence({synchronizeTabs:true}).catch(()=>{}); // cache offline bila browser mendukung
}

const pesanData=e=>e?.code=='permission-denied'
  ?tr('Firestore menolak akses. Pasang firestore.rules di Firebase Console.','Firestore denied access. Publish firestore.rules in the Firebase console.')
  :tr('Gagal terhubung ke Firestore: ','Could not reach Firestore: ')+(e?.code||e?.message);
function tulisGagal(e){status=pesanData(e);alert(status)}

/* Simpan sebagian profil/pengaturan */
function savePref(patch){if(userRef)userRef.set(patch,{merge:true}).catch(tulisGagal)}

function terapkanPref(p){
  if(p.lang&&p.lang!=lang)pakaiBahasa(p.lang);
  if(p.theme){pakaiTema(p.theme);save('tema',p.theme)}
  method=p.method=='AVG'?'AVG':'FIFO';
  tarif={...TARIF_AWAL,...p.tarif};
  favList=Array.isArray(p.favs)?p.favs:[];
  const a=window.akun;
  a.name=p.name||a.authName||a.email.split('@')[0];
  a.foto=p.photo||'';
  if((p.key||'')!=key){key=p.key||'';status='';connect();loadSymbols()}
}

/* Gambar ulang tanpa mengganggu kolom yang sedang diketik */
function segarkan(){
  if($('#dlg').open){preview();if(detail)updateDetail()}
  if(!$('#app').contains(document.activeElement)||!document.activeElement.matches('input,select'))render();
}

function mulaiData(uid){
  userRef=db.collection('users').doc(uid);
  const masuk={pref:false,tx:false};
  const siap=()=>{if(!masuk.pref||!masuk.tx)return;if(!ready){ready=true;render()}else segarkan()};
  const gagal=e=>{status=pesanData(e);ready=false;render()};
  unsub.push(userRef.onSnapshot(s=>{terapkanPref(s.data()||{});masuk.pref=true;siap()},gagal));
  unsub.push(userRef.collection('transactions').onSnapshot(s=>{
    tx=s.docs.map(d=>d.data()).filter(validTx).sort((a,b)=>a.date.localeCompare(b.date)||a.id-b.id);
    masuk.tx=true;siap();
  },gagal));
}

function stopData(){
  unsub.forEach(f=>f());unsub=[];userRef=null;
  tx=[];favList=[];key='';method='FIFO';tarif={...TARIF_AWAL};ready=false;status='';view='home';detail='';
  if($('#dlg').open)$('#dlg').close();
  connect();render();
}

const bersih=({id,side,symbol,date,qty,price,fee,fb})=>({id,side,symbol,date,qty,price,fee,...(fb?{fb}:{})});

/* Terapkan daftar transaksi baru: hanya dokumen yang berubah yang ditulis.
   Mengembalikan pesan error, atau '' bila berhasil. */
function commit(next){
  const e=calc(next).error;if(e)return e;
  if(!ready||!userRef)return tr('Data belum siap.','Data is not ready yet.');
  const lama=new Map(tx.map(t=>[String(t.id),JSON.stringify(bersih(t))])),col=userRef.collection('transactions'),ops=[];
  for(const t of next){
    const id=String(t.id),d=bersih(t);
    if(lama.get(id)!==JSON.stringify(d))ops.push(b=>b.set(col.doc(id),d));
    lama.delete(id);
  }
  lama.forEach((_,id)=>ops.push(b=>b.delete(col.doc(id))));
  tx=next;
  // tidak ditunggu: saat offline tulisan diantrekan dan dikirim begitu tersambung
  for(let i=0;i<ops.length;i+=400){const b=db.batch();ops.slice(i,i+400).forEach(f=>f(b));b.commit().catch(tulisGagal)}
  return'';
}
