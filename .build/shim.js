/* Offline build: stand-ins for the claude.ai services, kept on this device (IndexedDB). */
window.__OFFLINE=true;
(()=>{
const open=()=>new Promise((res,rej)=>{const r=indexedDB.open('matbakhi',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('blobs')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
let idb=null;const docs={},B={},subs=new Set();
const ready=(async()=>{try{idb=await open();
  await new Promise(res=>{const tx=idb.transaction(['docs','blobs']);
    tx.objectStore('docs').openCursor().onsuccess=e=>{const c=e.target.result;if(c){docs[c.key]=c.value;c.continue()}};
    tx.objectStore('blobs').openCursor().onsuccess=e=>{const c=e.target.result;if(c){B[c.key]=URL.createObjectURL(c.value);c.continue()}};
    tx.oncomplete=res;tx.onerror=res;tx.onabort=res})}catch(e){console.warn(e)}
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}})();
const put=(store,k,v)=>new Promise((res,rej)=>{if(!idb)return rej({code:'unavailable'});const tx=idb.transaction(store,'readwrite');const s=tx.objectStore(store);v===undefined?s.delete(k):s.put(v,k);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)});
const segs=p=>p.split('/').length,clone=v=>JSON.parse(JSON.stringify(v));
let pend=false;const notify=()=>{if(pend)return;pend=true;setTimeout(()=>{pend=false;subs.forEach(f=>{try{f()}catch(e){console.warn(e)}})})};
const meta={fromCache:false,hasPendingWrites:false};
const snapDoc=p=>({id:p.split('/').pop(),exists:p in docs,metadata:meta,data:()=>p in docs?clone(docs[p]):undefined});
const doc=p=>{if(segs(p)%2)throw new TypeError('document path needs an even number of segments');return{id:p.split('/').pop(),path:p,
  get:async()=>{await ready;return snapDoc(p)},
  set:async v=>{await ready;docs[p]=clone(v);await put('docs',p,docs[p]);notify()},
  update:async v=>{await ready;if(!(p in docs))throw{code:'invalid_argument'};docs[p]=Object.assign({},docs[p],clone(v));await put('docs',p,docs[p]);notify()},
  delete:async()=>{await ready;delete docs[p];await put('docs',p,undefined);notify()},
  onSnapshot:f=>{const fire=()=>f(snapDoc(p));ready.then(()=>{subs.add(fire);fire()});return()=>subs.delete(fire)},
  collection:c=>collection(p+'/'+c)}};
const collection=p=>{if(segs(p)%2==0)throw new TypeError('collection path needs an odd number of segments');const n=segs(p)+1;
  const list=()=>Object.keys(docs).filter(k=>k.startsWith(p+'/')&&segs(k)===n).sort().map(snapDoc);
  return{path:p,doc:id=>doc(p+'/'+(id||Math.random().toString(36).slice(2,12))),
  get:async()=>{await ready;const ds=list();return{docs:ds,size:ds.length,empty:!ds.length,metadata:meta,docChanges:()=>[]}},
  onSnapshot:f=>{const fire=()=>{const ds=list();f({docs:ds,size:ds.length,empty:!ds.length,metadata:meta,docChanges:()=>[]})};ready.then(()=>{subs.add(fire);fire()});return()=>subs.delete(fire)}}};
const assets={upload:async blob=>{await ready;const id='L'+Array.from(crypto.getRandomValues(new Uint8Array(15)),b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('');
  await put('blobs',id,blob);B[id]=URL.createObjectURL(blob);return{id,url:B[id],sizeBytes:blob.size,contentType:blob.type}},
  list:async()=>({assets:Object.keys(B).map(id=>({id})),usage:{}}),delete:async id=>{await put('blobs',id,undefined);delete B[id]}};
const downloads={save:async({filename,data})=>{const blob=data instanceof Blob?data:new Blob([data]);
  const type=blob.type||(/\.pdf$/i.test(filename)?'application/pdf':/\.png$/i.test(filename)?'image/png':/\.json$/i.test(filename)?'application/json':'application/octet-stream');
  const file=new File([blob],filename,{type});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file]});return{}}catch(e){if(e&&e.name==='AbortError')throw{code:'declined'}}}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000);return{}}};
window.__blobURL=id=>B[id]||'';
window.claude={use:async n=>{await ready;return n==='db'?(idb?{doc,collection}:null):n==='user'?{id:async()=>'me'}:n==='assets'?(idb?assets:null):n==='downloads'?downloads:null}};
if('serviceWorker' in navigator&&isSecureContext)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(e=>console.warn(e)));
})();
