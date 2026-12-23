/* Layar kata sandi. Kunci disimpan di sessionStorage selama tab terbuka. */
(function(){
var S=window.PEMAS_SEC,K='pemasKey',root=document.documentElement;
var b64=function(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})};
function open_(raw,box){return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']).then(function(k){
  return crypto.subtle.decrypt({name:'AES-GCM',iv:b64(box.iv)},k,b64(box.ct))}).then(function(b){return new TextDecoder().decode(b)})}
var saved=null;try{saved=sessionStorage.getItem(K)}catch(e){}
var done;window.pemasData=new Promise(function(r){done=r});
function unlock(raw){return open_(raw,S.check).then(function(){return open_(raw,S.data)}).then(function(t){done(JSON.parse(t))})}
if(saved){unlock(b64(saved)).catch(function(){sessionStorage.removeItem(K);location.reload()});return}
root.classList.add('locked');
var st=document.createElement('style');
st.textContent='html.locked body>*:not(#gate){display:none!important}html.locked{background:#0e2a33}'+
'#gate{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:#0e2a33;font-family:"Plus Jakarta Sans",system-ui,sans-serif}'+
'#gate form{width:min(100%,420px);background:#fdf8ea;color:#1b1b18;border-radius:24px;padding:32px;box-sizing:border-box;box-shadow:0 20px 50px rgba(0,0,0,.4)}'+
'#gate h1{font-size:24px;margin:0 0 6px;line-height:1.3;color:#1b1b18}#gate label{display:block;font-size:16px;margin:0 0 14px}'+
'#gate input,#gate button{width:100%;box-sizing:border-box;font:inherit;font-size:18px;border-radius:12px;padding:13px 16px}'+
'#gate input{border:2px solid #d8cfb4;background:#fff;color:#1b1b18}#gate button{margin-top:12px;border:0;background:#1a5289;color:#fff;font-weight:700;cursor:pointer}'+
'#gate p{margin:10px 0 0;min-height:1.4em;color:#a3261b;font-size:15px}';
document.head.appendChild(st);
document.addEventListener('DOMContentLoaded',function(){
  var g=document.createElement('div');g.id='gate';
  g.innerHTML='<form><h1>Pemberdayaan Masyarakat IKN</h1><label for="pw">Masukkan kata sandi untuk membuka.</label><input id="pw" type="password" autocomplete="current-password" required><button>Buka</button><p role="alert"></p></form>';
  document.body.appendChild(g);
  var i=g.querySelector('input'),p=g.querySelector('p'),f=g.querySelector('form');i.focus();
  /* tombol panah/spasi jangan sampai menggeser slide di belakang */
  g.addEventListener('keydown',function(e){e.stopPropagation()});
  f.addEventListener('submit',function(e){e.preventDefault();p.textContent='Memeriksa...';
    crypto.subtle.importKey('raw',new TextEncoder().encode(i.value.trim().toLowerCase()),'PBKDF2',false,['deriveBits']).then(function(k){
      return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(S.salt),iterations:S.iter},k,256)
    }).then(function(bits){var raw=new Uint8Array(bits);return open_(raw,S.check).then(function(){
      sessionStorage.setItem(K,btoa(String.fromCharCode.apply(null,raw)));location.reload()})
    }).catch(function(){p.textContent='Kata sandi salah.';i.select()})});
});
})();
