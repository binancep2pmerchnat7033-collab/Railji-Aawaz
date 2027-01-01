// Browser version of the phone bridge: GPS, live data, alarm and sharing in Safari
{let key='';try{key=localStorage.getItem('rs-key')||''}catch{}
let tw=null,watch=null,al=null,ac=null,lock=null,ringing=null,box=null;
const pos=p=>{const c=p.coords;window.onGps(c.latitude,c.longitude,c.speed==null?-1:c.speed*3.6,c.accuracy,p.timestamp);
 if(al&&al.lat){al.fix=Date.now();if(c.accuracy<5000&&km(c.latitude,c.longitude,al.lat,al.lon)<=al.km)ring()}};
const km=(a,b,c,d)=>{const p=Math.PI/180,x=Math.sin((c-a)*p/2)**2+Math.cos(a*p)*Math.cos(c*p)*Math.sin((d-b)*p/2)**2;return 12742*Math.asin(Math.sqrt(x))};
let want=false;
const start=()=>{if(watch==null&&navigator.geolocation)watch=navigator.geolocation.watchPosition(pos,e=>{if(e.code===1){stop();window.onDenied()}else if(e.code===2)window.onGpsOff()},{enableHighAccuracy:true,maximumAge:5000,timeout:60000})};
const stop=()=>{if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null};
const awake=async()=>{try{if(al&&!document.hidden)lock=await navigator.wakeLock.request('screen')}catch{}};
const ring=()=>{if(ringing)return;box=document.createElement('div');box.setAttribute('role','alertdialog');box.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;z-index:99;background:#ffd21a;color:#111;display:grid;place-content:center;gap:20px;text-align:center;padding:24px;font-size:40px;font-weight:800;line-height:1.15';
 const n=document.createElement('div');n.textContent=al.name+' is near';const b=document.createElement('button');b.className='go';b.textContent='Stop alarm';b.style.fontSize='20px';b.onclick=()=>{App.stopAlarm();window.onShow()};box.append(n,b);document.body.append(box);
 const beep=()=>{try{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.value=.6;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.4)}catch{}};beep();ringing=setInterval(beep,700)};
setInterval(()=>{if(al&&al.at&&Date.now()>=al.at&&!(al.fix&&Date.now()-al.fix<6e5))ring()},5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){awake();window.onShow&&window.onShow()}});
window.App={voice:(()=>{const g=k=>{try{return localStorage.getItem(k)||''}catch{return''}},s=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};return{base:'/sv',gbase:'/gq',key:()=>g('rs-sv'),set:v=>s('rs-sv',v),gkey:()=>g('rs-gq'),gset:v=>s('rs-gq',v)}})(),track:(ok,no)=>{if(!navigator.geolocation)return no(2);if(tw!=null)navigator.geolocation.clearWatch(tw);tw=navigator.geolocation.watchPosition(p=>ok(p.coords.latitude,p.coords.longitude,p.coords.accuracy,p.coords.speed==null?0:p.coords.speed*3.6),e=>no(e.code),{enableHighAccuracy:true,maximumAge:4000,timeout:30000})},untrack:()=>{if(tw!=null)navigator.geolocation.clearWatch(tw);tw=null},hasKey:()=>!!key,setKey:k=>{key=k;try{localStorage.setItem('rs-key',k)}catch{}},
 get:(id,path)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),25000);fetch('/rr'+path,{headers:{'X-Api-Key':key,Accept:'application/json'},signal:c.signal,cache:'no-store'}).then(async r=>window.onHttp(id,r.status,await r.text())).catch(()=>window.onHttp(id,0,'')).finally(()=>clearTimeout(t))},
 gps:on=>{want=on;if(on)start();else if(!al)stop()},
 alarm:(name,lat,lon,k,at)=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}al={name,lat,lon,km:k,at,fix:al&&al.name===name?al.fix:0};start();awake()},
 stopAlarm:()=>{al=null;clearInterval(ringing);ringing=null;if(box)box.remove();box=null;if(!want)stop();if(lock)lock.release().catch(()=>{});lock=null},
 alarmOn:()=>!!al,
 share:s=>{if(navigator.share)navigator.share({text:s}).catch(()=>{});else navigator.clipboard?.writeText(s)}};
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{})}
addEventListener('load',()=>window.onShow&&window.onShow());
