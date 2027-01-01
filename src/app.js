import {stickerDesk} from './stickers.js'
import {mount,getPhoto,uploader} from './gallery.jsx'
import {paint,printPass} from './ink.js'
import {kitty} from './kitty.js'
import {ocean} from './ocean.js'
import {soundSystem} from './audio.js'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const $=id=>document.getElementById(id),el=$('scene'),marks=$('marks'),dlg=$('panel'),source=document.documentElement.cloneNode(true)
const rotateHint=$('rotateHint')
const phonePortrait=matchMedia('(any-pointer:coarse) and (orientation:portrait) and (max-width:540px)')
function dismissHint(){
 rotateHint.hidden=true
 try{sessionStorage.setItem('portfolio.rotateDismissed','1')}catch{}
}
if(phonePortrait.matches){
 rotateHint.hidden=false
 try{rotateHint.hidden=sessionStorage.getItem('portfolio.rotateDismissed')==='1'}catch{}
}
rotateHint.querySelector('button').onclick=dismissHint
matchMedia('(orientation:landscape)').addEventListener('change',e=>{
 if(e.matches&&!rotateHint.hidden)dismissHint()
})
const icons={
 tags:'M3 4h9l9 9-8 8-10-10z M8 8h.1',manage:'M14 5l5 5M4 15L16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1z',
 list:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 left:'M4 8v6h6M4 14a8.4 8.4 0 1 1 4 6',right:'M20 8v6h-6M20 14a8.4 8.4 0 1 0-4 6',minus:'M5 12h14',plus:'M5 12h14M12 5v14',home:'M3 10l9-7 9 7v10H3zM10 20v-7h4v7',pause:'M8 5v14M16 5v14',play:'M6 4l14 8-14 8z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z',close:'M6 6l12 12M6 18L18 6',go:'M9 5l7 7-7 7',open:'M14 3h7v7M21 3L10 14M11 5H4v15h15v-7',
 hand:'M7 13V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7q0 7-7 7-4 0-6-4l-3-5q0-3 2-2z',
 train:'M5 3h14v15H5zM6 12h12M12 3v9M8 15h.2M16 15h.2M8 18l-3 4M16 18l3 4',
 map:'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16M15 5v16',
 mail:'M2 5h20v14H2zM2 5l10 8L22 5',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 photo:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',cup:'M4 6h13v9q0 4-6 4H9q-5 0-5-4zM17 8q9 0 0 6M3 22h15',
 light:'M2 10l4-6h12l4 6H2M4 10v10h16V10M9 20v-6h6v6M12 4v6',panel:'M3 4h18v13H3zM12 17v4m-4 0h8M7 8h10M7 12h5'}
const ic=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
for(let id of ['tags','manage','left','right','minus','plus','home','pause']){$(id).innerHTML=ic(id);$(id).ariaLabel=$(id).title}
const media=JSON.parse($('media').textContent),cue=soundSystem(media,$('sound'))
const slots=[['平交道','map','#8663a0',-3.96,-3.76,3.12],['電車','train','#238779',-4.85,-.68,3.67],['郵筒','mail','#d95249',1.27,-3.55,2.31],['長椅上的書','book','#ce6886',-.72,-3.44,1.81],['復古相機','photo','#8571c7',3.05,-3.36,2.7],['自動販賣機','cup','#d38823',5.54,.4,2.81],['紙紮洋樓','light','#ed6c3b',-2.75,-1.54,2.78],['展板','panel','#447ead',-1.697,-1.54,2.69]]
const families=[[1],[0],[6,7],[5],[3,2,4]],familyOf=s=>families.findIndex(g=>g.includes(s))
let desk
let area=-1, fly=()=>{},relayout=()=>{},viewW=innerWidth,viewH=innerHeight
const familyTitles=['','','萬物皆紙紮','','不如說愛 展覽']
const subNames={2:'LOVE-ti',3:'電子書',4:'展覽 IG',6:'互動遊戲',7:'研究展板'}
let data=JSON.parse($('projects').textContent),key='lhc.ink.1.'+location.pathname
function storedProjects(payload){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('LeeHoiChingPortfolio',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('projects')
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>{
   const db=request.result,tx=db.transaction('projects',payload?'readwrite':'readonly')
   const projects=tx.objectStore('projects')
   const action=payload?projects.put(payload,key):projects.get(key)
   tx.oncomplete=()=>{db.close();resolve(action.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
// Match older browser drafts by project identity, even after deletions or reordering.
function restoreDrafts(stored){
 return stored.map(d=>{
  const original=data.find(p=>p.slot===d.slot && (p.title===d.title || (d.url && p.url===d.url)))
  if(!original || d.period!==undefined)return d
  const updated={...d,period:original.period}
  if(original.ig){
   if(d.title==='不如說愛 IG')updated.title=original.title
   updated.desc=d.desc.replace(/^12\/12-20\/12\/2026 逸東酒店(?=\r?\n|$)/,original.desc.split('\n')[0])
  }
  return updated
 })
}
async function restore(){
 try{
  const stored=await storedProjects()
  if(Array.isArray(stored)){data=restoreDrafts(stored);return}
 }catch{}
 try{const drafts=JSON.parse(localStorage.getItem(key));if(Array.isArray(drafts))data=restoreDrafts(drafts)}catch{}
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const sheets=JSON.parse($('sheets').textContent)
let mode=0,pins=[],toastTimer,portrait=false,scale=1,zoom=1
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2500)}
function rebuild(){
 $('list').innerHTML=ic('list')+'作品集 <span class="total">'+String(data.length).padStart(2,'0')+'</span>'
 marks.replaceChildren();$('tickets').replaceChildren();pins=[]
 const groups=area<0?families:families[area].map(s=>[s])
 groups.forEach(f=>{
  const s=f[0],items=data.filter(d=>f.includes(d.slot)),grouped=f.length>1
  if(!items.length)return
  const [name,icon,c,x,y,z]=slots[s],title=grouped?familyTitles[familyOf(s)]:area>=0?subNames[s]:items[0].title
  let p=document.createElement('button');p.className='pin';p.style.setProperty('--spot',c);p.title=items.map(d=>d.title).join('、')
  p.innerHTML='<span></span><strong>'+esc(title)+'</strong>'+(items.length>1?'<b>'+items.length+'</b>':'')
  let card=document.createElement('button');card.style.setProperty('--spot',c)
  card.innerHTML=ic(icon)+'<span>'+esc(title)+'</span>'
  $('tickets').append(card);card.onclick=p.onclick=()=>pick(s);marks.append(p)
  const pos=grouped?s===3?[1.27,2.46,3.55]:[-2.45,2.81,1.54]:[x,z,-y]
  pins.push({p,s,v:new T.Vector3(...pos)})
 })
 document.body.classList.toggle('inset',area>=0)
 let bar=$('collection');bar.hidden=area<0;bar.replaceChildren()
 if(area>=0){
  let back=document.createElement('button');back.innerHTML='← 全島';back.onclick=()=>fly(-1);bar.append(back)
  families[area].forEach(s=>{
   if(!data.some(d=>d.slot===s))return
   let b=document.createElement('button');b.innerHTML=ic(slots[s][1])+subNames[s];b.onclick=()=>pick(s);bar.append(b)
  })
 }
}
async function save(next){
 if(!manageUnlocked){requestManagePassword();return}
 try{await storedProjects(next)}
 catch{try{localStorage.setItem(key,JSON.stringify(next))}catch{alert('瀏覽器未能儲存，請匯出新版網頁保留改動。')}}
 hideDetail();data=next;rebuild();catalog(true)
}
function modal(content,cls=''){
 dlg.className=cls;dlg.innerHTML=content;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;dlg.scrollLeft=0
 dlg.querySelector('.close').onclick=()=>dlg.close()
}
dlg.onclick=e=>{if(e.target===dlg&& !dlg.matches(':hover'))dlg.close()}
const close='<button class="close" aria-label="關閉">'+ic('close')+'</button>'
let manageUnlocked=false
const manageSalt='59a3906dc512fca79d6fe92e71a4e9fe',manageDigest='2995fd2c48790c74be853acd1e5675edf48012d9a7abf7a4f143abbbdb90a78b'
const fromHex=h=>Uint8Array.from(h.match(/../g),b=>parseInt(b,16))
async function verifyManagePassword(password){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:fromHex(manageSalt),iterations:600000},key,256)
 return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('')===manageDigest
}
function requestManagePassword(){
 modal('<div class="row"><h2>管理作品</h2>'+close+'</div><p class="muted">請輸入管理密碼以繼續。</p><form id="manageUnlock"><label>管理密碼<input id="managePassword" type="password" autocomplete="off" required></label><p class="warn" id="manageError" role="alert" hidden></p><button type="submit" class="action primary">解鎖</button></form>')
 const unlock=$('manageUnlock'),password=$('managePassword'),error=$('manageError'),button=unlock.querySelector('button')
 password.focus()
 unlock.onsubmit=async e=>{
  e.preventDefault();button.disabled=true;error.hidden=true
  try{
   const valid=await verifyManagePassword(password.value);password.value=''
   if(!dlg.open||$('manageUnlock')!==unlock)return
   if(valid){manageUnlocked=true;catalog(true);return}
   error.textContent='密碼不正確，請再試一次。'
  }catch{
   if(!dlg.open||$('manageUnlock')!==unlock)return
   error.textContent='目前無法驗證密碼，請使用支援安全連線的新版瀏覽器。'
  }
  error.hidden=false;button.disabled=false;password.focus()
 }
}
dlg.addEventListener('close',()=>{manageUnlocked=false})
function catalog(edit=false,s=-1){
 if(edit&&!manageUnlocked){requestManagePassword();return}
 if(!edit)manageUnlocked=false
 let title=edit?'管理作品':s>=0?slots[s][0]:'作品集'
 modal('<div class="row"><h2>'+title+'</h2>'+close+'</div>'+(edit?'<p class="muted">修改會儲存在此瀏覽器。匯出新版網頁，即可在其他裝置打開更新後的作品集。</p><div class="row"><button class="primary" id="add">'+ic('plus')+'新增作品</button><button id="export">匯出新版網頁 ↓</button></div>':'')+
 data.map(({title,type,slot},i)=>s>=0&&slot!==s?'':'<button class="entry" data-id="'+i+'"><i class="tile" style="--spot:'+slots[slot][2]+'">'+ic(slots[slot][1])+'</i><span>'+esc(title)+'<small>'+esc(type)+' · '+slots[slot][0]+'</small></span>'+ic(edit?'manage':'go')+'</button>').join('')+
 (data.length?'':'<p>尚未加入作品</p>')+'<button class="action" id="more">'+(edit?'回到作品集':s>=0?'所有作品':'管理作品')+'</button>')
 dlg.querySelectorAll('.entry').forEach(b=>b.onclick=()=>edit?form(+b.dataset.id):detail(+b.dataset.id))
 $('more').onclick=()=>catalog(!edit&&s<0)
 if(edit){$('add').onclick=()=>form(-1);$('export').onclick=()=>{
  if(!manageUnlocked){requestManagePassword();return}
  desk?.exportTo(source)
  source.querySelector('#projects').textContent=JSON.stringify(data).replace(/</g,'\\u003c')
  let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['<!doctype html>'+source.outerHTML],{type:'text/html;charset=utf-8'}));a.download='Lee-Hoi-Ching-'+Date.now()+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
 }}
}
function form(i){
 if(!manageUnlocked){requestManagePassword();return}
 const d=data[i]||{title:'',type:'',desc:'',url:'',slot:0}
 modal('<div class="row"><h2>'+(i<0?'新增作品':'編輯作品')+'</h2>'+close+'</div><form id="editor"><label>作品名稱<input name="title" maxlength="60" required value="'+esc(d.title)+'"></label><label>作品類型<input name="type" required maxlength="40" value="'+esc(d.type)+'"></label><label>項目時間<input name="period" maxlength="48" placeholder="Nov 2026 – Dec 2026" value="'+esc(d.period||'')+'"></label><label>場景物件<select name="slot">'+slots.map(([t],j)=>'<option value="'+j+'" '+(j===d.slot?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>簡介<textarea name="desc" maxlength="1500">'+esc(d.desc)+'</textarea></label><label>作品網址<input name="url" type="url" pattern="https?://.+" placeholder="https://" '+(!d.pdf&&(d.url||i<0)?'required':'')+' value="'+esc(d.url)+'"></label><button class="action primary">儲存作品</button></form><div class="row"><button id="cancel">取消</button>'+(i>=0?'<button class="warn" id="del">刪除作品</button>':'')+'</div>')
 const photoList=uploader($('editor'),d)
 $('cancel').onclick=()=>catalog(true)
 if(i>=0)$('del').onclick=()=>{if(confirm('確定刪除「'+d.title+'」？'))save(data.filter((_,j)=>i!==j))}
 $('editor').onsubmit=e=>{
  e.preventDefault();let a=Object.fromEntries(new FormData(e.target));a.slot=+a.slot;
  if(!a.title.trim()||!a.type.trim())return alert('請填寫名稱及類型。')
  if((i>=0&&!d.url)||d.pdf)a.pdf=true
  a={...d,...a,photos:photoList()};let next=data.slice();next[i<0?next.length:i]=a;save(next)
 }
}
const panel=$('detail')
let dispose,reading=false
function hideDetail(){
 dispose?.();dispose=null;panel.hidden=true;panel.replaceChildren()
 reading=false;document.body.classList.remove('reading');relayout()
}
function detail(i){
 if(dlg.open)dlg.close()
 cue('page')
 let d=data[i],pdf=!d.url||d.pdf
 dispose?.();dispose=null
 panel.dataset.art=d.mascot?'love':d.slot
 const nr=String(i+1).padStart(2,'0'),name=d.mascot&&d.title==='LOVE-ti'?'LOVE<em>-ti</em>':esc(d.title)
 const lines=d.desc.split(/\r?\n/).map(t=>t.trim()).filter(Boolean)
 const hasMarks=lines.some(t=>/^[-•*]\s*/.test(t))
 let copy='',open=false
 for(const t of lines){
  if(!hasMarks||/^[-•*]\s*/.test(t)){
   if(!open)copy+='<ul>'
   open=true;copy+='<li>'+esc(t.replace(/^[-•*]\s*/,''))+'</li>'
  }else{
   if(open)copy+='</ul>'
   open=false;copy+='<p>'+esc(t)+'</p>'
  }
 }
 if(open)copy+='</ul>'
 panel.innerHTML='<div class="row strap"><span class="issue">'+nr+' <i>/</i> '+String(data.length).padStart(2,'0')+'</span><div class="eyebrow">'+slots[d.slot][0]+'</div>'+close+'</div><div class="feature"><div class="heading"><h2>'+name+'</h2><div class="project-meta"><span class="credit">'+esc(d.type)+'</span>'+(d.period?'<span class="period">'+esc(d.period)+'</span>':'')+'</div></div><div id="album"></div></div>'+(pdf?'<div class="spread">'+sheets.map((url,j)=>'<button aria-label="放大展板 '+(j+1)+'"><img src="'+url+'"></button>').join('')+'</div>':'')+'<div class="copy">'+copy+'</div><div class="row end">'+(d.url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(d.url)+'">開啟作品 <span>↗</span></a>':'<button id="all">作品集</button>')+'<button id="next">下一件 <span>⟶</span></button></div>'
 panel.hidden=false;reading=true;document.body.classList.add('reading');panel.scrollTop=0
 relayout()
 if(area>=0||scale>1.35)fly(-1)
 panel.querySelector('.close').onclick=hideDetail
 const family=families[familyOf(d.slot)]
 if(family.length>1){
  const tabs=panel.querySelector('.eyebrow')
  tabs.className='siblings';tabs.replaceChildren()
  for(const slot of family){
   let group=data.filter(item=>item.slot===slot)
   if(!group.length)continue
   let button=document.createElement('button')
   button.textContent=subNames[slot];button.setAttribute('aria-pressed',String(slot===d.slot))
   button.onclick=()=>group.length===1?detail(data.indexOf(group[0])):catalog(false,slot)
   tabs.append(button)
  }
 }
 if($('all'))$('all').onclick=()=>catalog();$('next').onclick=()=>detail((i+1)%data.length)
 function expand(j,select){
  const imgs=pdf?sheets:d.photos.map(getPhoto),n=imgs.length
  modal('<div class="row"><button id="prevImg" aria-label="上一張">←</button><strong id="photoStatus" aria-live="polite"></strong><button id="nextImg" aria-label="下一張">→</button>'+close+'</div><img id="large" draggable="false">','full')
  function show(k){
   j=(k+n)%n
   const image=$('large')
   image.classList.remove('big')
   image.alt=d.title+' · '+(j+1)
   image.src=imgs[j]
   $('photoStatus').textContent=d.title+'　'+(j+1)+' / '+n
   dlg.scrollTo(0,0)
   select?.(j)
  }
  show(j)
  $('large').onclick=()=>$('large').classList.toggle('big')
  $('prevImg').onclick=()=>show(j-1);$('nextImg').onclick=()=>show(j+1)
  dlg.onkeydown=e=>{if(!dlg.classList.contains('full'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(j+(e.key==='ArrowLeft'?-1:1))}}
 }
 panel.querySelectorAll('.spread button').forEach((b,j)=>b.onclick=()=>expand(j))
 if(!pdf)dispose=mount($('album'),d,expand)
}
function pick(s){
 let group=familyOf(s)
 if(group!==area&&families[group]?.length>1&&data.some(d=>families[group].includes(d.slot))){fly(group);return}

 let a=data.filter(d=>d.slot===s);if(a.length===1)detail(data.indexOf(a[0]));else if(a.length)catalog(false,s);else catalog(true)
}
$('manage').onclick=()=>catalog(true);$('list').onclick=()=>catalog()
$('tags').onclick=()=>{mode=(mode+1)%3;marks.className=mode===1?'dots':'';marks.hidden=mode===2;$('tags').innerHTML=ic(mode===2?'plus':'tags');$('tickets').hidden=mode!==0;toast(['顯示作品名稱','只顯示圓點','隱藏標籤，仍可點選物件'][mode])}
async function init(){
const renderer=new T.WebGLRenderer({canvas:el,antialias:false,alpha:false})
renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.2),1.8));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
const scene=new T.Scene(),cam=new T.OrthographicCamera(-9,9,5,-5,.01,360)
const stream=new Blob([Uint8Array.from(atob($('asset').textContent),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))
const world=(await new GLTFLoader().parseAsync(await new Response(stream).arrayBuffer(),'' )).scene
scene.add(world)
const draw=printPass(renderer),darkness={value:0}
let targets=[],objects={},lights=[]
world.traverse(o=>{
 if(!o.isMesh)return
 paint(o,darkness)
 if(o.name.startsWith('Kit'))o.slot=8
 o.castShadow=!o.name.startsWith("Kit")||/^Kit(Head|Ear|Left|Right|Tail)/.test(o.name);o.receiveShadow=!o.name.startsWith("Kit")
 if(/^P\d/.test(o.name)||o.name==='Cat'){o.slot=o.name==='Cat'?8:+o.name[1];objects[o.slot]=o}
 targets.push(o)
})
const animateCat=kitty(world)
const sky=new T.HemisphereLight(0xfffaff,0xffdbd4,1.89),sun=new T.DirectionalLight(0xfff2d2,2.34)
sun.position.set(7.5,10,5.45);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.012;sun.shadow.bias=-.00024
Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.01,far:30});sun.shadow.camera.updateProjectionMatrix();scene.add(sun,sky)
const uni={time:{value:0},night:{value:0},height:{value:1}}
const sea=ocean(scene,cam,el,uni,cue)
let night=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
// lit station name
let board=document.createElement('canvas');board.width=768;board.height=156
let ctx=board.getContext('2d');ctx.font='bold 93px "Hiragino Mincho ProN","Songti TC",serif';ctx.fillStyle='#174b4d';ctx.textAlign='center';ctx.fillText('PORTFOLIO',384,126)
let plate=new T.Mesh(new T.PlaneGeometry(1.40,.301),new T.MeshBasicMaterial({map:new T.CanvasTexture(board),transparent:true}));plate.position.set(.34,2.745,.131);scene.add(plate)
for(let [x,y,z,c] of [[-2.5,2.72,2.49,0xffcc77],[.4,2.16,.48,0xffce7c],[-4.82,1.92,1.89,0xffc679],[5.56,2.07,.58,0x8defff],[.34,3.14,.51,0xffcd5c],[.41,2.19,4.03,0xffc657]]){
 let l=new T.PointLight(c,0,3.6);l.position.set(x,y,z);lights.push(l);scene.add(l)
}
function theme(){
 $('day').innerHTML=ic(night?'moon':'sun')+'<span>'+(night?'月夜':'晴日')+'</span>';$('day').title=night?'切換至晴日':'切換至月夜'
 document.body.classList.toggle('night',night)
 darkness.value=uni.night.value=+night;sky.intensity=night?.74:1.89;sky.color.set(night?0x829ae4:0xfffaff);sky.groundColor.set(night?0x946590:0xffdbd4)
 sun.intensity=night?1.082:2.34;sun.color.set(night?0x99baff:0xfff2d2)
 lights.forEach(l=>l.intensity=night?3.24:0)
}
$('day').onclick=()=>{night=!night;theme();cue('bell',night)};theme()
const loader=new T.TextureLoader()
let posterTexture=loader.load(sheets[0]);posterTexture.colorSpace=T.SRGBColorSpace
let poster=new T.Mesh(new T.PlaneGeometry(.56,.704),new T.MeshBasicMaterial({map:posterTexture}));poster.position.set(-1.697,2.121,1.554);poster.slot=7;targets.push(poster);scene.add(poster)
let store=document.createElement('canvas');store.width=640;store.height=128
let letters=store.getContext('2d');letters.font='bold 111px "Songti TC",serif';letters.fillStyle='#7d3026';letters.textAlign='center';letters.fillText('萬物皆紙紮',320,106)
const shop=new T.Mesh(new T.PlaneGeometry(.49,.102),new T.MeshBasicMaterial({map:new T.CanvasTexture(store),transparent:true}))
shop.position.set(-2.745,2.428,1.946);scene.add(shop)
let ghost=new T.Group()
const front=targets.filter(o=>[2,3,4].includes(o.slot))
for(let i=0;i<19;i++){
 let y=(i-9)*.42,x=4.95*Math.sqrt(1-(y/4.75)**2)
 let seam=new T.Mesh(new T.BoxGeometry(x+3.54,.006,.012),new T.MeshBasicMaterial({color:0xa67042,transparent:true,opacity:.38}))
 seam.position.set((x-3.54)*.5,.952,-y);scene.add(seam)
}
let geo=new T.SphereGeometry(.42,36,24),pos=geo.attributes.position
for(let i=0;i<pos.count;i++){
 const p=new T.Vector3().fromBufferAttribute(pos,i)
 if(p.y<0){let a=Math.atan2(p.z,p.x),lower=-p.y/.42
 let r=.42+.05*lower
 p.set(Math.cos(a)*r,-lower*(.55+.092*Math.cos(7*a)),Math.sin(a)*r)
 pos.setXYZ(i,p.x,p.y,p.z)}
}
geo.computeVertexNormals()
let silk=new T.MeshBasicMaterial({color:0xc3fbff,transparent:true,opacity:.9,side:T.FrontSide})
let body=new T.Mesh(geo,silk);ghost.add(body)
function spirit(x,y,z,w,h,d,color){
 let o=new T.Mesh(new T.SphereGeometry(1,16,12),new T.MeshBasicMaterial({color}));o.position.set(x,y,z);o.scale.set(w,h,d);ghost.add(o);return o
}
for(let side of [-1,1]){
 spirit(side*.145,.052,.39,.042,.075,.032,0x293559)
 spirit(side*.232,-.042,.357,.054,.026,.023,0xff9db4)
 spirit(side*.4,-.175,.133,.166,.067,.094,0xc3fbff).rotation.z=side*.46
}
spirit(0,-.063,.426,.037,.044,.018,0x264068)
let canvas=document.createElement('canvas');canvas.width=canvas.height=128
let g=canvas.getContext('2d'),rg=g.createRadialGradient(64,64,0,64,64,64)
rg.addColorStop(0,'#58efffcc');rg.addColorStop(1,'#58efff00');g.fillStyle=rg;g.fillRect(0,0,128,128)
const glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
glow.scale.setScalar(2.2);glow.position.z=-.43;ghost.add(glow);scene.add(ghost)
for(const o of ghost.children){if(o.isMesh){o.slot=0;targets.push(o)}}
const ducks=[0,1,2].map(i=>world.getObjectByName('Duck'+i))
ghost.scale.setScalar(.575*1.2)
for(const child of ghost.children){child.material.transparent=true;child.material.depthWrite=false;child.startAlpha=child.material.opacity;child.renderOrder=child===glow?1:child===body?2:3}
let wake=0
function haunt(t){
 const visible=!(area===2&&zoom>1.85)
 if(front[0]?.visible!==visible){for(const o of front)o.visible=visible;renderer.shadowMap.needsUpdate=true}
 if(!night){ghost.visible=false;wake=t;return}
 const u=paused?1:T.MathUtils.smoothstep(t-wake,0,2.65)
 ghost.visible=u>0
 for(const child of ghost.children)child.material.opacity=child.startAlpha*u
 ghost.position.set(-4.99,2.6+.064*Math.sin(t*1.44),4.02)
 ghost.rotation.set(0,az,.06*Math.sin(t*1.27))
}
const petal=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffcee2,transparent:true,depthWrite:false}),88)
let mat=new T.Object3D();petal.frustumCulled=false;scene.add(petal)
const stars=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffffe5,transparent:true,depthWrite:false}),156);stars.frustumCulled=false;scene.add(stars)
let seeds=Array.from({length:156},()=>[Math.random(),Math.random(),Math.random()])
let az=.36,alt=.499,aim=az,pitch=alt,focus=new T.Vector3(),to=focus.clone(),elapsed=0
const clamp=T.MathUtils.clamp
let widePhone=false,autoZoom=true
function targetZoom(id){
 return id<0?1:Math.min(5.15,(cam.right*2)/(id===4?6.9:4.17),cam.top*.51)
}
function resize(){
 const wasWide=widePhone
 widePhone=getComputedStyle(document.body).getPropertyValue('--phone-landscape').trim()==='1'
 const phone=widePhone||phonePortrait.matches
 const side=reading&&panel.offsetWidth<innerWidth-2
 const w=phone?el.clientWidth:innerWidth-(side?panel.offsetWidth:0)
 const h=phone?el.clientHeight:innerHeight-(reading&&!side?panel.offsetHeight:0)
 if(!w||!h)return
 viewW=w;viewH=h
 const span=widePhone?Math.max(reading?14.4:12.95,(reading?19.6:20)*h/w):Math.max(13.67,(w<600?17.84:20.05)*h/w)
 portrait=!reading&&matchMedia('(max-width:600px) and (min-height:680px) and (max-aspect-ratio: 2/3)').matches
 cam.left=-span*w/h/2;cam.right=-cam.left;cam.top=span/2;cam.bottom=-span/2
 if((widePhone||wasWide)&&area>=0&&autoZoom)scale=targetZoom(area)
 renderer.setSize(w,h);uni.height.value=el.height;cam.updateProjectionMatrix()
}
window.onresize=relayout=resize;resize()
if(matchMedia('(any-pointer:coarse)').matches){
 const observer=new ResizeObserver(()=>{
  if((widePhone||phonePortrait.matches)&&(viewW!==el.clientWidth||viewH!==el.clientHeight))resize()
 })
 observer.observe(el)
}
function change(f){autoZoom=false;scale=clamp(scale*f,.68,5.25)}
$('left').onclick=()=>aim-=Math.PI/5;$('right').onclick=()=>aim+=Math.PI/5
let flying=0
fly=id=>{
 area=id;flying=performance.now()+950;cue('pizz')
 aim=Math.round(az/(2*Math.PI))*Math.PI*2+(id<0?.36:id===4?.085:-.09)
 pitch=id<0?.499:id===4?.308:.338
 autoZoom=true;scale=targetZoom(id)
 if(id===4)to.set(1.27,.17,3.5)
 else if(id===2)to.set(-2.34,.36,1.56)
 else to.set(0,0,0)
 rebuild()
}
$('home').onclick=()=>fly(-1)
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!dlg.open){if(area>=0)fly(-1);else if(reading)hideDetail()}})
$('plus').onclick=()=>change(1.24);$('minus').onclick=()=>change(.81)
function pause(){$('pause').innerHTML=ic(paused?'play':'pause');$('pause').ariaLabel=$('pause').title=paused?'播放動態':'暫停動態'}
$('pause').onclick=()=>{paused=!paused;pause()};pause()
const ray=new T.Raycaster(),mouse=new T.Vector2()
function hit(e){
 mouse.set(e.clientX/viewW*2-1,1-e.clientY/viewH*2);ray.setFromCamera(mouse,cam)
 return ray.intersectObjects(targets.filter(o=>o.visible&&o.parent.visible&&!(area===2&&zoom>1.85&&o.slot===8)),false)[0]?.object?.slot
}
let lastPick=0,hovered,pointers=new Map(),last,dist,down,moved
function hover(s){
 if(hovered===s)return
 if(objects[hovered])objects[hovered].material.emissive.set(0)
 hovered=s
 for(let {p,s:i} of pins)p.classList.toggle('active',s!=null&&(i===s||area===-1&&familyOf(i)===familyOf(s)))
 if(objects[s])objects[s].material.emissive.set(0x655333)
 el.style.cursor=s==null?'grab':'pointer'
}
marks.onpointerover=e=>hover(pins.find(a=>a.p===e.target.closest('button'))?.s)
marks.onpointerleave=el.onpointerleave=()=>hover()
el.onwheel=e=>{e.preventDefault();change(Math.exp(-e.deltaY*.0016))};el.oncontextmenu=e=>e.preventDefault()
const point=e=>new T.Vector2(e.clientX,e.clientY),distance=()=>[...pointers.values()][0].distanceTo([...pointers.values()][1])
el.onpointerdown=e=>{
 el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));down=last=point(e);moved=pointers.size>1;if(moved)dist=distance();hover()
}
el.onpointermove=e=>{
 if(!pointers.has(e.pointerId)){if(!pointers.size&&e.timeStamp-lastPick>25){lastPick=e.timeStamp;hover(hit(e))};return}
 const p=point(e),dx=p.x-last.x,dy=p.y-last.y;pointers.set(e.pointerId,p);last=p
 if(pointers.size>1){let d=distance();if(dist>1)change(d/dist);dist=d;return}
 if(p.distanceTo(down)>4)moved=true
 if(!moved)return
 if(e.shiftKey||e.buttons===2){
 let k=cam.top*2/zoom/viewH;to.x=clamp(to.x-k*(dx*Math.cos(az)+dy*Math.sin(az)),-5,5);to.z=clamp(to.z+k*(dx*Math.sin(az)-dy*Math.cos(az)),-4,4)
 }else{aim-=dx*.007;pitch=clamp(pitch+dy*.005,.24,1.24)}
}
el.onpointerup=e=>{
 pointers.delete(e.pointerId);if(pointers.size)last=[...pointers.values()][0]
 if(!moved){let s=hit(e);if(s===8){hop=elapsed;showMeow()}else if(s!=null)pick(s)}
}
el.onpointercancel=()=>pointers.clear()
let hop=-10,meowTimer
const meow=$('meow')
function showMeow(){
 clearTimeout(meowTimer);meow.hidden=false
 meowTimer=setTimeout(()=>meow.hidden=true,1550)
}
const head=world.getObjectByName('KitHead')
function caption(){
 if(meow.hidden)return
 const a=head.getWorldPosition(new T.Vector3());a.y+=.236
 const p=a.project(cam)
 const x=clamp((p.x+1)*viewW*.5,35,viewW-35),y=clamp((1-p.y)*viewH*.5-11,41,viewH-10)
 meow.style.left=x+'px';meow.style.top=y+'px'
}
const dropRay=new T.Raycaster(),waterLevel=new T.Plane(new T.Vector3(0,1,0),0)
desk=stickerDesk({sheet:panel,
 anchor(x,y){
  dropRay.setFromCamera(new T.Vector2(x/viewW*2-1,1-y/viewH*2),cam)
  const hit=dropRay.intersectObjects(targets.filter(o=>o.visible&&o.parent.visible),false)[0]
  return (hit?.point||dropRay.ray.intersectPlane(waterLevel,new T.Vector3()))?.toArray()
 },
 project(pos){const p=new T.Vector3().fromArray(pos).project(cam);return [(p.x+1)*viewW/2,(1-p.y)*viewH/2]}
})
function place(){
 if(marks.hidden)return
 let used=[]
 const small=viewW<680
 for(let {p,v,s} of pins){
  let vec=v.clone().project(cam),x=(vec.x+1)*viewW/2,y=(1-vec.y)*viewH/2
  p.hidden=x<0||y<0||x>viewW||y>viewH
  if(p.hidden)continue
  if((portrait&&area<0)||mode===1){
   p.classList.remove('tiny')
   let xx=x,yy=y-6
   for(let j=0;j<5&&used.some(([a,b])=>Math.hypot(a-xx,b-yy)<25);j++)yy-=24
   used.push([xx,yy,20]);p.style.transform='translate('+Math.round(xx-10)+'px,'+Math.round(yy-10)+'px)';continue
  }
  p.classList.remove('tiny')
  let w=p.offsetWidth,h=p.offsetHeight,tx=clamp(x,w/2+4,viewW-w/2-4),ty=y-h/2-4
  function overlap(){return used.some(([a,b,d])=>Math.abs(a-tx)<(w+d)/2+3&&Math.abs(b-ty)<h+4)}
  if(widePhone){
   // Keep adjacent titles readable even if they project onto the same spot.
   const origin=tx,baseY=ty
   for(const [dx,dy] of [[0,0],[0,-1],[1,0],[-1,0],[1.55,0],[-1.55,0],[1,-1],[-1,-1],[0,1],[1,1],[-1,1]]){
    tx=clamp(origin+dx*w*.42,w/2+4,viewW-w/2-4)
    ty=clamp(baseY+dy*(h+6),h/2+4,viewH-h/2-5)
    if(!overlap())break
   }
   if(overlap()){tx=origin;ty=baseY}
  }
  if(overlap()){ty-=h+5;if(overlap()||small&&Math.abs(tx-x)>25){p.classList.add('tiny');w=h=20;ty=y-11;if(overlap())ty=y+11}}
  used.push([tx,ty,w]);p.style.transform='translate('+Math.round(tx-w/2)+'px,'+Math.round(ty-h/2)+'px)'
 }
}
let prev=0,lastRender=0
function tick(now){
 requestAnimationFrame(tick)
 if(now&&now-lastRender<1000/55)return
 lastRender=now
 if(now&&dlg.open){prev=now;return}
 let dt=Math.min(.16,(now-prev)/1000);prev=now
 if(!paused&&!dlg.open)elapsed+=dt
 let t=elapsed;uni.time.value=t;haunt(t)
 const ease=1-Math.exp(-(performance.now()<flying?5.4:13)*dt)
 az+=(aim-az)*ease;alt+=(pitch-alt)*ease;zoom+=(scale-zoom)*ease;focus.lerp(to,ease)
 let offset=portrait&&mode===0?clamp((viewH*.5-79-(viewH*.40-100)*.5)*2*cam.top/viewH,1.3,cam.top*.32)*clamp((1.26-zoom)*4,0,1):0
 $('tickets').hidden=mode!==0||zoom>1.24||area>=0
 let center=new T.Vector3(focus.x,1.58+focus.y-offset,focus.z)
 cam.position.set(Math.sin(az)*Math.cos(alt),Math.sin(alt),Math.cos(az)*Math.cos(alt)).multiplyScalar(158).add(center)
 cam.zoom=zoom;cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 for(let i=0;i<156;i++){
  let [x,y,z]=seeds[i]
  if(i<88){
   let a=(z+t*.119)%1
   mat.position.set(4.8+x*3-2.4-a*6+Math.sin(t+x*19),4.86*(1-a),y*4-3.6+4*a)
   mat.rotation.set(x+t*1.8,y*2+t,z*4);mat.scale.set(.062,.013,.032);mat.updateMatrix();petal.setMatrixAt(i,mat.matrix)
  }
  let size=Math.max(0,Math.sin(t*1.8+z*71))**8
  mat.position.set(x*30-15,.034,y*26-13);mat.quaternion.copy(cam.quaternion);mat.scale.set(.11*size,.019*size,.01);mat.updateMatrix();stars.setMatrixAt(i,mat.matrix)
 }
 animateCat(t,hop,area===2&&zoom>1.85)
 sea(t)
 ducks.forEach((o,j)=>{let phase=t*1.66+j*2.8;o.position.set(.093*Math.sin(phase*.55),.047*Math.sin(phase),.085*Math.cos(phase*.67))})
 stars.instanceMatrix.needsUpdate=petal.instanceMatrix.needsUpdate=true
 place();caption();desk.update();draw(scene,cam)
}
$('tips').innerHTML=ic('hand')+'拖曳旋轉　·　縮放探索　·　點選作品'
setTimeout(()=>$('tips').style.opacity=0,9500)
tick(0)
}
restore().then(()=>{rebuild();return init()}).catch(e=>{console.error(e);$('tips').textContent='請用新版 Chrome 開啟 3D 場景，或從作品集瀏覽。'})
