(function(){
'use strict';
var stage=document.getElementById('stage');
var slides=[].slice.call(stage.querySelectorAll(':scope>section'));
var ids=slides.map(function(s){return s.id});
/* ---------- teks sampul (diubah setiap pemutakhiran) ---------- */
var COVER={awal:2025,akhir:2026,bulan:'Desember'};
(function(){var y=document.getElementById('cvYr'),d=document.getElementById('cvDt');
  if(y)y.textContent='Tahun '+COVER.awal+' - '+COVER.akhir;
  if(d)d.textContent=COVER.bulan+' '+COVER.akhir;})();
var cur=-1,busy=false;
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(id){return document.getElementById(id)};

/* ---------- skala ---------- */
function fit(){
  var s=Math.min(innerWidth/1920,innerHeight/1080);
  stage.style.transform='scale('+s+')';
}
addEventListener('resize',fit);fit();

/* ---------- tab menu ---------- */
var tabMap={'Profil':'profil','UMKM':'umkm','Tenaga Kerja':'naker','Prasejahtera':'pras2','Dokumentasi':'dok1'};
[].forEach.call(stage.querySelectorAll('.tab'),function(t){
  var k=t.textContent.trim();
  if(tabMap[k]){t.addEventListener('click',function(e){e.stopPropagation();go(ids.indexOf(tabMap[k]))})}
});
var TABS=[['Cover',['cover']],['Profil',['profil']],['Prasejahtera 1',['pras2']],['Prasejahtera 2',['pras']],['UMKM 1',['umkm']],['UMKM 2',['umkm2']],['Tenaga Kerja 1',['naker']],['Tenaga Kerja 2',['naker2']],['Dokumentasi',['dok1','dok2','dok3','dok4']]];
[].forEach.call(stage.querySelectorAll('.tabs'),function(bar){
  var sec=bar.closest('section'),cur=sec&&sec.id;bar.classList.add('tabs8');bar.innerHTML='';
  TABS.forEach(function(t){
    var p=document.createElement('p');p.className='tab'+(t[1].indexOf(cur)>-1?' tab-on':'');p.textContent=t[0];
    p.addEventListener('click',function(e){e.stopPropagation();go(ids.indexOf(t[1][0]))});
    bar.appendChild(p);
  });
});
[].forEach.call(stage.querySelectorAll('.lc-door'),function(b){
  b.addEventListener('click',function(e){e.stopPropagation();var h=b.getAttribute('data-href');if(h)location.href=h;else go(ids.indexOf(b.getAttribute('data-go')))});
  b.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')e.stopPropagation()});
});
[].forEach.call(stage.querySelectorAll('a'),function(a){a.target='_blank';a.rel='noopener'});

/* ---------- animasi isi slide ---------- */
var CARD='.card,.card-strong,.card-feature,.card-accent,.card-dark,.tile';
function numAnim(el){
  var raw=el.textContent.trim();
  if(!/^\d{1,3}(\.\d{3})*$/.test(raw)&&!/^\d+$/.test(raw))return;
  var n=parseInt(raw.replace(/\./g,''),10);if(!n||n<10)return;
  var t0=null,dur=1300,dots=raw.indexOf('.')>-1;
  function fmt(v){var s=String(v);return dots?s.replace(/\B(?=(\d{3})+(?!\d))/g,'.'):s}
  function step(ts){if(t0===null)t0=ts;var p=Math.min(1,(ts-t0)/dur);var e=1-Math.pow(1-p,3);el.textContent=fmt(Math.round(n*e));if(p<1&&el._run===step)requestAnimationFrame(step);else el.textContent=raw}
  el._run=step;el.textContent=fmt(0);setTimeout(function(){requestAnimationFrame(step)},500);
}
function enter(sec){
  if(reduce||sec.id==='cover')return;
  var d=0;
  var head=sec.querySelectorAll('.top,h2.title,.sub');
  [].forEach.call(head,function(el,i){el.animate([{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none'}],{duration:600,delay:i*90,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})});
  var cards=sec.querySelectorAll(CARD);
  [].forEach.call(cards,function(el,i){
    el.animate([{opacity:0,transform:'translateY(34px) scale(.97)'},{opacity:1,transform:'none'}],{duration:700,delay:260+i*70,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
  });
  var after=260+cards.length*70;
  [].forEach.call(sec.querySelectorAll('.bf,.bf-b,.bf-d'),function(el,i){
    var w=el.style.width;if(!w)return;
    el.animate([{width:'0px'},{width:w}],{duration:900,delay:480+(i%6)*70,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
  });
  [].forEach.call(sec.querySelectorAll('.cv>div'),function(el,i){
    el.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:900,delay:560+i*80,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
    el.style.transformOrigin='bottom';
  });
  [].forEach.call(sec.querySelectorAll('.n,.n-k,.n-kf,.n-f,.n-md,.cn'),numAnim);
  [].forEach.call(sec.querySelectorAll('img'),function(el,i){
    el.animate([{opacity:0,transform:'scale(1.08)'},{opacity:1,transform:'none'}],{duration:800,delay:200+i*60,easing:'ease-out',fill:'backwards'});
  });
  [].forEach.call(sec.querySelectorAll('table tr'),function(el,i){
    el.animate([{opacity:0,transform:'translateX(-18px)'},{opacity:1,transform:'none'}],{duration:500,delay:420+i*70,easing:'ease-out',fill:'backwards'});
  });
  [].forEach.call(sec.querySelectorAll('.item'),function(el,i){
    el.animate([{opacity:0,transform:'translateX(-16px)'},{opacity:1,transform:'none'}],{duration:500,delay:500+i*80,easing:'ease-out',fill:'backwards'});
  });
  [].forEach.call(sec.querySelectorAll('.src,.legend'),function(el){
    el.animate([{opacity:0},{opacity:1}],{duration:700,delay:after+300,fill:'backwards'});
  });
}

/* ---------- transisi ---------- */
var secStarts={umkm:1,naker:1,pras2:1,dok1:1};
function curtain(cb){
  var c=$('curtain'),a=c.children[0],b=c.children[1];
  var o={duration:520,easing:'cubic-bezier(.7,0,.3,1)',fill:'forwards'};
  a.animate([{transform:'translateX(-101%)'},{transform:'translateX(0)'}],o);
  b.animate([{transform:'translateX(-101%)'},{transform:'translateX(0)'}],Object.assign({delay:110},o)).onfinish=function(){
    cb();
    var o2={duration:520,easing:'cubic-bezier(.7,0,.3,1)',fill:'forwards'};
    a.animate([{transform:'translateX(0)'},{transform:'translateX(101%)'}],Object.assign({delay:110},o2));
    b.animate([{transform:'translateX(0)'},{transform:'translateX(101%)'}],o2).onfinish=function(){busy=false};
  };
}
function go(n,instant){
  if(n<0||n>=slides.length||n===cur||busy)return;
  var prev=cur>=0?slides[cur]:null,next=slides[n],dir=n>cur?1:-1;
  function swap(){
    if(prev){prev.classList.remove('on','leaving')}
    next.classList.add('on');
    cur=n;ui();enter(next);
    if(next.id==='cover')coverStart();else coverStop();
    history.replaceState(null,'','#'+next.id);
  }
  if(!prev||instant||reduce){swap();return}
  busy=true;
  var toCover=next.id==='cover',fromCover=prev.id==='cover';
  var section=secStarts[next.id]&&dir>0||secStarts[prev.id]&&dir<0&&false;
  if(section&&!toCover){curtain(swap);return}
  if(toCover||fromCover){
    next.classList.add('on');next.style.zIndex=3;prev.classList.add('leaving');
    next.animate([{opacity:0,transform:'scale('+(fromCover?1.18:.92)+')',filter:'blur(14px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:900,easing:'cubic-bezier(.2,.8,.2,1)'});
    prev.animate([{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:'scale('+(fromCover?1.25:1.05)+')',filter:'blur(10px)'}],{duration:800,easing:'ease-in',fill:'forwards'}).onfinish=function(){
      prev.classList.remove('on','leaving');prev.getAnimations().forEach(function(a){a.cancel()});next.style.zIndex='';busy=false};
    cur=n;ui();enter(next);if(next.id==='cover')coverStart();else coverStop();history.replaceState(null,'','#'+next.id);return;
  }
  next.classList.add('on');next.style.zIndex=3;prev.classList.add('leaving');
  var px=dir*1920;
  next.animate([{transform:'translateX('+px*0.55+'px) scale(.94)',opacity:0,filter:'blur(8px)'},{transform:'none',opacity:1,filter:'blur(0)'}],{duration:760,easing:'cubic-bezier(.2,.8,.2,1)'});
  prev.animate([{transform:'none',opacity:1,filter:'blur(0)'},{transform:'translateX('+(-px*0.35)+'px) scale(.94)',opacity:0,filter:'blur(8px)'}],{duration:640,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'}).onfinish=function(){
    prev.classList.remove('on','leaving');prev.getAnimations().forEach(function(a){a.cancel()});next.style.zIndex='';busy=false};
  cur=n;ui();enter(next);coverStop();history.replaceState(null,'','#'+next.id);
}
function next(){go(cur+1)}function prevS(){go(cur-1)}

/* ---------- UI ---------- */
function ui(){
  $('cnt').textContent=(cur+1)+' / '+slides.length;
  $('bar').style.width=((cur+1)/slides.length*100)+'%';
  var s=slides[cur],a=s.querySelector('aside');
  $('notesTxt').textContent=a?a.textContent:'(Tidak ada catatan)';
  document.title=(s.querySelector('h2.title')||{textContent:'Data Capaian Dit. Pemas OIKN'}).textContent+' · Dit. Pemas OIKN';
}
var hideT;function wake(){var u=$('ui');u.classList.remove('hide');clearTimeout(hideT);hideT=setTimeout(function(){u.classList.add('hide')},3200)}
['mousemove','touchstart','keydown'].forEach(function(e){addEventListener(e,wake,{passive:true})});wake();
$('bPrev').onclick=prevS;$('bNext').onclick=next;
$('eL').onclick=prevS;$('eR').onclick=next;
function fs(){
  var el=document.documentElement;
  if(!document.fullscreenElement&&!document.webkitFullscreenElement){
    var p=(el.requestFullscreen||el.webkitRequestFullscreen).call(el);
    if(p&&p.then)p.then(function(){if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(function(){})}).catch(function(){});
  }else{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
}
$('bFs').onclick=fs;
$('bNotes').onclick=function(){$('notes').classList.toggle('open')};
$('rotX').onclick=function(){$('rot').classList.remove('show')};
document.addEventListener('keydown',function(e){
  var k=e.key;
  if(k==='ArrowRight'||k==='PageDown'||k===' '||k==='Enter'){e.preventDefault();next()}
  else if(k==='ArrowLeft'||k==='PageUp'||k==='Backspace'){e.preventDefault();prevS()}
  else if(k==='Home')go(0);else if(k==='End')go(slides.length-1);
  else if(k==='f'||k==='F')fs();
  else if(k==='n'||k==='N')$('bNotes').click();
  else if(k==='Escape')$('notes').classList.remove('open');
});
/* swipe */
var tx=0,ty=0,tt=0;
addEventListener('touchstart',function(e){var t=e.changedTouches[0];tx=t.clientX;ty=t.clientY;tt=Date.now()},{passive:true});
addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3&&Date.now()-tt<900){dx<0?next():prevS()}},{passive:true});
/* roda mouse / trackpad */
var wl=0;addEventListener('wheel',function(e){var n=Date.now();if(n-wl<900)return;if(Math.abs(e.deltaY)>40||Math.abs(e.deltaX)>40){wl=n;(e.deltaY+e.deltaX)>0?next():prevS()}},{passive:true});
addEventListener('hashchange',function(){var i=ids.indexOf(location.hash.slice(1));if(i>-1)go(i)});
if(innerHeight>innerWidth&&innerWidth<900)$('rot').classList.add('show');
addEventListener('orientationchange',function(){setTimeout(function(){$('rot').classList.toggle('show',innerHeight>innerWidth&&innerWidth<900)},300)});

/* ---------- cover live ---------- */
var cv=$('cover'),bg=cv.querySelector('.lc-bg'),cvs=cv.querySelector('canvas'),ctx=cvs.getContext('2d');
var parts=[],raf=0,kb=null,mx=0,my=0,tmx=0,tmy=0,running=false;
cvs.width=1920;cvs.height=1080;
function mkP(init){return{x:Math.random()*1920,y:init?Math.random()*1080:1100+Math.random()*80,r:Math.random()*2.6+.8,v:Math.random()*.55+.18,a:Math.random()*.6+.25,ph:Math.random()*6.28,s:Math.random()*.02+.006,warm:Math.random()>.35}}
for(var i=0;i<90;i++)parts.push(mkP(true));
function draw(t){
  if(!running)return;
  ctx.clearRect(0,0,1920,1080);
  for(var i=0;i<parts.length;i++){var p=parts[i];
    p.y-=p.v;p.ph+=p.s;p.x+=Math.sin(p.ph)*.55;
    if(p.y<-20){parts[i]=mkP(false);continue}
    var tw=.55+.45*Math.sin(p.ph*3),al=p.a*tw;
    var g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*5);
    var c=p.warm?'255,222,150':'255,255,255';
    g.addColorStop(0,'rgba('+c+','+al+')');g.addColorStop(1,'rgba('+c+',0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.r*5,0,6.283);ctx.fill();
  }
  mx+=(tmx-mx)*.05;my+=(tmy-my)*.05;
  bg.style.translate=(mx*-18)+'px '+(my*-12)+'px';
  cvs.style.translate=(mx*26)+'px '+(my*18)+'px';
  raf=requestAnimationFrame(draw);
}
addEventListener('pointermove',function(e){tmx=(e.clientX/innerWidth-.5)*2;tmy=(e.clientY/innerHeight-.5)*2});
addEventListener('deviceorientation',function(e){if(e.gamma==null)return;tmx=Math.max(-1,Math.min(1,e.gamma/25));tmy=Math.max(-1,Math.min(1,(e.beta-45)/25))});
function coverStart(){
  if(running)return;running=true;
  if(!reduce){
    bg.animate([{transform:'scale(1.10)',filter:'blur(18px) brightness(.5)'},{transform:'scale(1.03)',filter:'blur(0) brightness(1)'}],{duration:2200,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'}).onfinish=function(){
      kb=bg.animate([{transform:'scale(1.03) translate(0,0)'},{transform:'scale(1.06) translate(-.5%,-.4%)'}],{duration:22000,direction:'alternate',iterations:Infinity,easing:'ease-in-out'})};
    [].forEach.call(cv.querySelectorAll('.lc-fx>*'),function(el,i){el.animate([{opacity:0},{opacity:1}],{duration:1500,delay:900+i*250,fill:'backwards'})});
    var h=cv.querySelector('.lc-hint span');h.animate([{opacity:0,transform:'translateY(30px)'},{opacity:.75,transform:'none'}],{duration:900,delay:2600,fill:'backwards'});
  }
  raf=requestAnimationFrame(draw);
}
function coverStop(){running=false;cancelAnimationFrame(raf);if(kb){kb.cancel();kb=null}bg.getAnimations().forEach(function(a){a.cancel()})}

/* ---------- start ---------- */
var start=ids.indexOf(location.hash.slice(1));
go(start>-1?start:0,true);
})();
