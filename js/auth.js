/* ===== Akun: Firebase Authentication (Google dan email) ===== */
(()=>{
const siapFirebase=!FIREBASE_CONFIG.apiKey.startsWith('ISI_');
const box=document.createElement('div');box.id='auth';document.body.appendChild(box);
const svg=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={user:svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),mail:svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>'),lock:svg('<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>')};
const field=(icon,id,type,label,auto)=>`<div class="field">${I[icon]}<input id="${id}" type="${type}" placeholder="${label}" aria-label="${label}" autocomplete="${auto}" required></div>`;
let mode='login',fb=null;
const msg=(t,ok)=>{const m=$('#amsg');if(m){m.textContent=t;m.style.color=ok?'var(--up)':'var(--down)'}};
function screen(){
  const reg=mode=='register';
  box.innerHTML=`<form id="aform" novalidate>
  ${reg?`<button type="button" class="link" data-auth="login" style="align-self:flex-start">← ${tr('Kembali','Back')}</button>`:''}
  <div><h1>${reg?tr('Buat akun TradeTab','Create your TradeTab account'):tr('Selamat datang kembali!','Welcome back!')}</h1><p class="mute">Profit and Loss in One Tab</p></div>
  ${siapFirebase?'':`<p class="err">${tr('Firebase belum dikonfigurasi. Isi js/firebase-config.js (lihat README).','Firebase is not configured. Fill in js/firebase-config.js (see README).')}</p>`}
  ${reg?field('user','aname','text',tr('Nama lengkap','Full name'),'name'):''}
  ${field('mail','aemail','email','Email','email')}
  ${field('lock','apass','password',tr('Password (min. 6 karakter)','Password (min. 6 characters)'),reg?'new-password':'current-password')}
  ${reg?field('lock','apass2','password',tr('Ulangi password','Repeat password'),'new-password'):`<div class="auth-row"><label><input type="checkbox" id="aremember" checked> ${tr('Ingat saya','Remember me')}</label><button type="button" class="link" data-auth="forgot">${tr('Lupa password?','Forgot password?')}</button></div>`}
  <p id="amsg" role="alert"></p>
  <button class="primary big-btn">${reg?tr('Daftar','Sign up'):'Login'}</button>
  <div class="or">${tr('atau','or')}</div>
  <button type="button" class="gbtn" data-auth="google">${reg?tr('Daftar dengan Google','Sign up with Google'):tr('Lanjutkan dengan Google','Continue with Google')}</button>
  <p style="text-align:center">${reg?tr('Sudah punya akun?','Already have an account?'):tr('Belum punya akun?','No account yet?')} <button type="button" class="link" data-auth="${reg?'login':'register'}">${reg?'Login':tr('Daftar','Sign up')}</button></p></form>`;
}
function apply(u){
  if(window.akun?.uid==u?.uid&&u)return;
  if(window.akun)stopData();
  window.akun=u?{uid:u.uid,email:u.email||'',authName:u.displayName||'',name:u.displayName||(u.email||'').split('@')[0],photo:u.photoURL||'',foto:''}:null;
  box.hidden=!!u;$('#app').inert=!u;$('#nav').inert=!u;
  if(u)mulaiData(u.uid);else{mode='login';screen()}
  render();
}
function addCard(){
  if(view!='set'||!window.akun||$('#akun'))return;
  const c=document.createElement('div');c.className='card';c.id='akun';
  c.innerHTML=`<div class="who">${avatar()}<span><b></b><span class="mute"></span></span></div><label for="nama">${tr('Nama','Name')}</label><input id="nama" maxlength="40" autocomplete="name"><button class="primary full" data-auth="nama">${tr('Simpan nama','Save name')}</button><p class="mute" id="namamsg" role="status"></p><label for="foto">${tr('Foto profil','Profile photo')}</label><input id="foto" type="file" accept="image/*"><p class="err" id="fotomsg"></p><button class="full down" data-auth="logout">${tr('Keluar (Logout)','Log out')}</button>`;
  c.querySelector('#nama').value=window.akun.name||'';
  c.querySelector('b').textContent=window.akun.name||tr('Akun','Account');
  c.querySelector('.who .mute').textContent=window.akun.email||'';
  $('#app h1').after(c);
}
window.kartuAkun=addCard;
new MutationObserver(addCard).observe($('#app'),{childList:true});
window.kartuAkun=addCard;
new MutationObserver(addCard).observe($('#app'),{childList:true});
const ERR=()=>({'auth/invalid-credential':tr('Email atau password salah.','Wrong email or password.'),'auth/email-already-in-use':tr('Email sudah terdaftar.','This email is already registered.'),'auth/invalid-email':tr('Format email tidak valid.','Invalid email format.'),'auth/weak-password':tr('Password terlalu lemah.','Password is too weak.'),'auth/popup-closed-by-user':tr('Login Google dibatalkan.','Google sign-in was cancelled.'),'auth/unauthorized-domain':tr('Domain ini belum diizinkan di Firebase.','This domain is not authorized in Firebase.'),'auth/network-request-failed':tr('Tidak ada koneksi internet.','No internet connection.'),'auth/popup-blocked':tr('Popup diblokir browser. Izinkan popup lalu coba lagi.','Pop-up blocked. Allow pop-ups and try again.'),'auth/operation-not-allowed':tr('Metode login ini belum diaktifkan di Firebase.','This sign-in method is not enabled in Firebase.'),'auth/too-many-requests':tr('Terlalu banyak percobaan. Coba lagi nanti.','Too many attempts. Try again later.')});
const fail=e=>msg(ERR()[e.code]||tr('Gagal: ','Failed: ')+(e.code||e.message));
const siapkan=()=>{if(fb)return true;msg(tr('Layanan login belum siap.','Sign-in service is not ready.'));return false};
const ingat=()=>fb.setPersistence($('#aremember')?.checked===false?'session':'local');
document.addEventListener('click',async e=>{
  const a=e.target.closest('[data-auth]')?.dataset.auth;if(!a)return;
  if(a=='login'||a=='register'){mode=a;return screen()}
  if(a=='logout')return fb?.signOut();
  if(a=='nama'){
    const n=$('#nama').value.trim(),say=t=>{const m=$('#namamsg');if(m)m.textContent=t};
    if(!n)return say(tr('Isi nama dulu.','Enter a name first.'));
    window.akun.name=n;savePref({name:n});fb?.currentUser?.updateProfile({displayName:n}).catch(()=>{});
    render();addCard();return say(tr('Nama tersimpan.','Name saved.'));
  }
  if(!siapkan())return;
  if(a=='google'){
    // popup harus dibuka langsung dari ketukan pengguna, jangan didahului await
    const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
    try{await fb.signInWithPopup(p)}catch(x){fail(x)}
  }
  if(a=='forgot'){
    const email=$('#aemail').value.trim();
    if(!email)return msg(tr('Isi email dulu.','Enter your email first.'));
    try{await fb.sendPasswordResetEmail(email);msg(tr('Jika email terdaftar, tautan reset sudah dikirim.','If the email is registered, a reset link was sent.'),true)}catch(x){fail(x)}
  }
});
box.addEventListener('submit',async e=>{
  e.preventDefault();e.stopPropagation();
  const reg=mode=='register',name=$('#aname')?.value.trim(),email=$('#aemail').value.trim(),pass=$('#apass').value;
  if(reg&&!name)return msg(tr('Isi nama lengkap.','Enter your full name.'));
  if(!$('#aemail').checkValidity()||!email)return msg(tr('Format email tidak valid.','Invalid email format.'));
  if(pass.length<6)return msg(tr('Password minimal 6 karakter.','Password needs at least 6 characters.'));
  if(reg&&pass!==$('#apass2').value)return msg(tr('Ulangan password tidak sama.','Passwords do not match.'));
  if(!siapkan())return;
  try{
    await ingat();
    if(reg){
      const r=await fb.createUserWithEmailAndPassword(email,pass);
      await r.user.updateProfile({displayName:name});
      if(window.akun){window.akun.name=window.akun.authName=name;savePref({name});render()}
    }else await fb.signInWithEmailAndPassword(email,pass);
  }catch(x){fail(x)}
});
box.hidden=true;$('#app').inert=true;$('#nav').inert=true;render();
if(siapFirebase&&window.firebase?.firestore){
  firebase.initializeApp(FIREBASE_CONFIG);fb=firebase.auth();initStore();
  fb.onAuthStateChanged(u=>{if(u)apply(u);else{if(window.akun)apply(null);else{box.hidden=false;screen()}}});
}else{box.hidden=false;screen();if(siapFirebase)msg(tr('Layanan login gagal dimuat. Periksa koneksi.','Could not load the sign-in service. Check your connection.'))}
})();
