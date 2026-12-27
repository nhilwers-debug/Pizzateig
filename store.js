// Speicher der Web-App: Supabase über Funktionen, die einen gemeinsamen Code verlangen.
{
const C=window.PZ||{},ls=k=>{try{return localStorage.getItem(k)}catch{return null}},sv=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const norm=s=>String(s||'').trim().toLowerCase();
const m=location.hash.match(/^#k-([a-z0-9-]{6,40})$/i);if(m)sv('pz-code',norm(m[1]));
let code=norm(m?m[1]:ls('pz-code'));
async function rpc(f,b){const r=await fetch(`${C.url}/rest/v1/rpc/${f}`,{method:'POST',headers:{'content-type':'application/json',apikey:C.key},body:JSON.stringify({code,...b})});
 if(!r.ok){const e=new Error('Speicher '+r.status);try{e.pg=(await r.json()).code}catch{}throw e}const t=await r.text();return t?JSON.parse(t):null}
let docs=null,raw='',subs=[],wr=0;
const parse=o=>{docs=o;raw=JSON.stringify(o);sv('pz-cache',raw)},snap=(c,fc)=>({docs:Object.keys(docs||{}).filter(k=>k.startsWith(c+'/')).map(k=>({id:k.slice(c.length+1),exists:true,data:()=>docs[k]})),metadata:{fromCache:!!fc}});
const tell=fc=>subs.forEach(s=>s.f(snap(s.c,fc)));
let busy=null;const pull=()=>busy||=(async()=>{const w=wr;try{const o=await rpc('pz_list');if(w!=wr)return;const n=JSON.stringify(o),first=!pull.ok;pull.ok=true;if(n!=raw||first){parse(o);tell(false)}window.dispatchEvent(new Event('pz-online'))}catch{}finally{busy=null}})();
const db={doc:p=>({set:async v=>{wr++;await rpc('pz_set',{path:p,data:v});wr++;if(docs){docs={...docs,[p]:JSON.parse(JSON.stringify(v))};parse(docs)}},delete:async()=>{wr++;await rpc('pz_del',{path:p});wr++;if(docs){docs={...docs};delete docs[p];parse(docs)}}}),
 collection:c=>({onSnapshot:f=>{subs.push({c,f});if(docs)f(snap(c,!pull.ok));if(subs.length==1){pull();setInterval(()=>document.hidden||pull(),15000);addEventListener('visibilitychange',()=>document.hidden||pull());addEventListener('online',pull)}}})};
const b64=b=>new Promise((y,n)=>{const r=new FileReader;r.onload=()=>y(r.result);r.onerror=n;r.readAsDataURL(b)});
const assets={upload:async b=>{const id=await rpc('pz_img_put',{data:await b64(b)});pics.set(id,URL.createObjectURL(b));return{id}},delete:id=>rpc('pz_img_del',{id})};
const pics=new Map(),EMPTY='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
// Bild-Adresse: sofort Platzhalter, echtes Bild kommt nach und meldet sich mit pz-img
window.pzImg=id=>{if(pics.has(id))return pics.get(id);pics.set(id,EMPTY);(async()=>{try{let r=null,ca=null;try{ca=await caches.open('pz-pics');r=await ca.match('./pic/'+id)}catch{}
 let bl;if(r)bl=await r.blob();else{const d=await rpc('pz_img_get',{id});if(!d)return;const s=atob(d.split(',')[1]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);bl=new Blob([u],{type:'image/jpeg'});try{await ca?.put('./pic/'+id,new Response(bl))}catch{}}
 pics.set(id,URL.createObjectURL(bl));window.dispatchEvent(new Event('pz-img'))}catch{setTimeout(()=>pics.get(id)==EMPTY&&pics.delete(id),10000)}})();return EMPTY};
const downloads={save:async({filename,data})=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));a.href=u;if(!/iPhone|iPad|Macintosh.*Mobile/.test(navigator.userAgent))a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);return{status:'saved'}}};
try{docs=JSON.parse(ls('pz-cache'))}catch{}
const on=!!(C.url&&C.key&&code);
window.pzCode={on,get:()=>code,link:()=>location.origin+location.pathname+'#k-'+code,try:async c=>{const o=code;code=norm(c).replace(/^.*#k-/,'');try{await rpc('pz_list');sv('pz-code',code);return true}catch(e){code=o;if(e.pg=='28000')return false;throw e}}};
if(on)history.replaceState(null,'','#k-'+code);
window.claude={use:async n=>n=='downloads'?downloads:!on?null:n=='db'?db:n=='assets'?assets:null};
}
