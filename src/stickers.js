// The visible album supplies the originals. The island keeps one position per character.
export function stickerDesk({sheet,anchor,project,notice}){
 const assets=JSON.parse(document.getElementById('galleries').textContent)
 const codes=['DCR','DCS','LCS','DPS','LPR','LCR','LPS','DPR','DPR-F']
 const shelf=document.getElementById('savedStickers'),key='love.stamps.'+location.pathname
 const placed=new Map()
 const layer=document.createElement('div')
 layer.id='decals';document.body.append(layer)
 let drag=null
 const clamp=(a,l,h)=>Math.max(l,Math.min(h,a))
 const stampSize=()=>Math.max(47,Math.min(85,innerWidth*.096,innerHeight*.094))
 function paint(code,pos){
  const b=document.createElement('button'),img=new Image()
  b.className='decal';b.dataset.code=code;img.src=assets[code];img.alt=code;img.draggable=false
  b.title=code+' · 拖曳移動，輕點收回';b.setAttribute('aria-label',b.title)
  b.style.setProperty('--tilt',[-7,8,-4,6,3,-6,9,-3,4][codes.indexOf(code)]+'deg')
  b.append(img)
  b.onclick=e=>{if(e.detail===0)remove(code)}
  b.onkeydown=e=>{
   if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();remove(code)}
  }
  placed.get(code)?.el.remove()
  placed.set(code,{pos,el:b});layer.append(b)
 }
 function list(){return JSON.stringify([...placed].map(([id,r])=>[id,r.pos]))}
 function sync(save=true){
  if(save)try{localStorage.setItem(key,list())}catch{}
  for(const item of sheet.querySelectorAll('.seal'))item.classList.toggle('used',placed.has(item.dataset.code))
  const reset=sheet.querySelector('.returnAll')
  if(reset)reset.hidden=!placed.size
 }
 function remove(id){
  placed.get(id)?.el.remove();placed.delete(id);sync()
 }
 try{
  for(const [id,pos] of JSON.parse(localStorage.getItem(key)??shelf.textContent)){
   if(codes.includes(id)&&Array.isArray(pos)&&pos.every(Number.isFinite)&&[2,3].includes(pos.length))paint(id,pos)
  }
 }catch{}
 const watch=new MutationObserver(()=>sync(false))
 watch.observe(sheet,{subtree:true,childList:true,attributes:true,attributeFilter:['data-code']})
 sheet.addEventListener('click',e=>{
  if(!e.target.closest('.returnAll'))return
  for(const it of placed.values())it.el.remove()
  placed.clear();sync()
 })
 function update(){
  if(!placed.size)return
  const isLove=!sheet.hidden&&sheet.dataset.art==='love'
  const size=stampSize(),r=sheet.getBoundingClientRect()
  for(const {pos,el} of placed.values()){
   const paper=pos.length===2
   let x,y
   if(paper){
    x=r.left+pos[0]*sheet.clientWidth
    y=r.top+pos[1]*sheet.scrollHeight-sheet.scrollTop
   }else [x,y]=project(pos)
   const visible=paper?isLove&&y>r.top+55+size*.35&&y<r.bottom:
    x>0&&y>0&&x<layer.clientWidth&&y<layer.clientHeight
   el.hidden=!visible
   if(!visible)continue
   if(paper&&el.parentNode!==document.body)document.body.append(el)
   el.style.width=size+'px'
   el.style.transform='translate3d('+Math.round(x-size/2)+'px,'+Math.round(y-size/2)+'px,0)'
  }
 }
 function follow(e){
  if(!drag||drag.pid!==e.pointerId)return
  const d=drag,dist=Math.hypot(e.clientX-d.x,e.clientY-d.y)
  if(!d.floating&&dist>(d.source?14:5)){
   const f=new Image()
   f.src=assets[d.code];f.className='peeled';f.width=stampSize()
   d.floating=f;document.body.append(f);d.item.classList.add('lifting')
   if(placed.has(d.code))placed.get(d.code).el.classList.add('lifting')
   document.body.classList.add('peeling')
  }
  if(d.floating){
   d.floating.style.left=e.clientX+'px';d.floating.style.top=e.clientY+'px'
  }
 }
 function release(e,cancel=false){
  if(!drag||e&&e.pointerId!==drag.pid)return
  const d=drag;drag=null
  d.item.classList.remove('lifting');placed.get(d.code)?.el.classList.remove('lifting')
  document.body.classList.remove('peeling')
  if(!d.floating){
   if(!cancel&&(!d.source||placed.has(d.code)))remove(d.code)
   return
  }
  d.floating.remove()
  if(cancel)return
  const x=e.clientX,y=e.clientY,size=stampSize()/2
  if(x<0||y<0||x>innerWidth||y>innerHeight)return
  const r=sheet.getBoundingClientRect()
  if(!sheet.hidden&&x>=r.left&&y>=r.top){
   const onSeal=[...sheet.querySelectorAll('.seal')].some(s=>{
    const b=s.getBoundingClientRect()
    return b.left<=x&&x<=b.right&&b.top<=y&&y<=b.bottom
   })
   if(onSeal){remove(d.code);return}
   if(sheet.dataset.art!=='love'||y<r.top+60)return
   paint(d.code,[clamp(x-r.left,size,r.width-size)/sheet.clientWidth, (clamp(y-r.top,65+size,r.height-size)+sheet.scrollTop)/sheet.scrollHeight])
  }else{
   const pos=anchor(clamp(x,size,layer.clientWidth-size),clamp(y,size,layer.clientHeight-size))
   if(!pos)return
   paint(d.code,pos)
  }
  sync();update()
 }
 document.addEventListener('pointerdown',e=>{
  const item=e.target.closest('.seal,.decal')
  if(!item||e.button!==0||drag||!e.isPrimary)return
  const code=item.dataset.code
  const source=item.classList.contains('seal')
  drag={item,source,code,x:e.clientX,y:e.clientY,pid:e.pointerId}
  if(!source||placed.has(code)){
   e.preventDefault();e.stopPropagation();item.setPointerCapture(e.pointerId)
  }
 },true)
 document.addEventListener('pointermove',follow,true)
 document.addEventListener('pointerup',e=>release(e),true)
 document.addEventListener('pointercancel',e=>release(e,true),true)
 window.addEventListener('blur',()=>release(null,true))
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){e.preventDefault();release(null,true)}},true)
 return {update,exportTo(root){root.querySelector('#savedStickers').textContent=list()}}
}
