// Data monitoring terenkripsi. Kata sandi lewat env PEMAS_PW (jangan disimpan di repo).
//   PEMAS_PW=... node tools/data.js init              buat gate-check + data kosong
//   PEMAS_PW=... node tools/data.js read              tampilkan data
//   PEMAS_PW=... node tools/data.js write data.json   ganti data (array lengkap)
// Format entri: {y:tahun (kosong = 2027),date,name,data:{'SK 6-01':[n],'SK 6-03':[peserta,bekerja,wirausaha],'SP 4':[mikro,kecil,menengah],'SK 7-02':[n],'SK 7-03':[n]}}
const fs=require('fs'),c=require('crypto'),path=require('path');
const root=path.join(__dirname,'..'),F=path.join(root,'js/secure-data.js'),SALT='pemas-oikn-monitoring-v1',ITER=600000;
const [cmd,file]=process.argv.slice(2),pw=(process.env.PEMAS_PW||'').trim().toLowerCase();
if(!pw)throw Error('PEMAS_PW kosong');
const key=c.pbkdf2Sync(pw,SALT,ITER,32,'sha256');
const enc=s=>{const iv=c.randomBytes(12),a=c.createCipheriv('aes-256-gcm',key,iv),ct=Buffer.concat([a.update(s,'utf8'),a.final(),a.getAuthTag()]);return{iv:iv.toString('base64'),ct:ct.toString('base64')}};
const dec=o=>{const b=Buffer.from(o.ct,'base64'),d=c.createDecipheriv('aes-256-gcm',key,Buffer.from(o.iv,'base64'));d.setAuthTag(b.subarray(-16));return Buffer.concat([d.update(b.subarray(0,-16)),d.final()]).toString()};
const load=()=>JSON.parse(fs.readFileSync(F,'utf8').replace(/^window\.PEMAS_SEC=/,'').replace(/;\s*$/,''));
const save=d=>fs.writeFileSync(F,'window.PEMAS_SEC='+JSON.stringify({salt:SALT,iter:ITER,check:enc('ok'),data:enc(JSON.stringify(d))})+';\n');
if(cmd==='init'){if(fs.existsSync(F))throw Error('sudah ada');save([])}
else{const cur=load();dec(cur.check);
 if(cmd==='read')console.log(dec(cur.data));
 else if(cmd==='write'){const d=JSON.parse(fs.readFileSync(file,'utf8'));if(!Array.isArray(d))throw Error('harus array');save(d)}
 else throw Error('perintah: init|read|write')}
