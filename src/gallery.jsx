import {useRef,useState,useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import StickerPeel from './StickerPeel.jsx'
const assets=JSON.parse(document.getElementById('galleries').textContent)
export const getPhoto=k=>assets[k]||k
const friends=['DCR','DCS','LCS','DPS','LPR','LCR','LPS','DPR','DPR-F']
const names=['純愛戰士','慈善家','史萊姆','脫韁野馬','卷王','監工','佛系淡人','戀愛幻想家','戀愛幻想家（感建分版）']
function Seal({id,large,angle,tap}){
 const ref=useRef(null)
 const [width,resize]=useState(large?90:44)
 useLayoutEffect(()=>{
  let ro=new ResizeObserver(()=>resize(Math.floor(ref.current?.clientWidth||42)-2))
  ro.observe(ref.current);return ()=>ro.disconnect()
 },[])
 const label=friends[id]+' · '+names[id]
 return <div ref={ref} data-code={friends[id]} className={large?'seal mainSeal':'seal'} tabIndex={0} role="button" title={label+'　輕點交換，拖曳貼到島上'} aria-label={label} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();tap()}}}>
 <StickerPeel width={width} dpr={2} rotate={angle} intro={false} imageSrc={assets[friends[id]]} peelBackHoverPct={9} peelBackActivePct={63} curlRadius={large?6:3.5} finish="gloss" lightingIntensity={.19} shadowIntensity={.25} backColor="#ffdae2" onTap={tap}/>
 </div>
}
function Gallery({d,expand}){
 const [index,select]=useState(0), [order,swap]=useState(friends.map((_,i)=>i))
 const items=d.photos.map((k,i)=>({src:getPhoto(k),alt:d.title+' · '+(i+1)}))
 const trade=i=>swap(old=>{let out=[...old];[out[0],out[i]]=[old[i],old[0]];return out})
 const count=items.length
 const choose=next=>select((next+count)%count)
 const size=count>7?Math.ceil(count/Math.ceil(count/6)):count
 const first=size?Math.floor(index/size)*size:0
 const keys=e=>{
   const dest={ArrowRight:index+1,ArrowLeft:index-1,Home:0,End:count-1}[e.key]
   if(dest!==undefined){e.preventDefault();choose(dest);if(e.target.closest('.film'))e.currentTarget.querySelector('.single').focus({preventScroll:true})}
 }
 return <>
 {d.mascot&&<Seal id={order[0]} angle={-8} large tap={()=>swap(old=>[...old.slice(1),old[0]])}/>}
 {count>0&&<section className={d.ig?'gallery reposts':'gallery'} aria-label="作品相簿" onKeyDown={keys}>
 <div className="reel">
 <button className="single" aria-label={'放大預覽，第 '+(index+1)+' 張，共 '+count+' 張'} onClick={()=>expand(index,choose)}>
 <img {...items[index]} draggable={false}/>
 <span className="enlarge"><svg viewBox="0 0 24 24"><path d="M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6"/></svg></span>
 </button>
 </div>
 {count>1&&<div className="strip">
 <button className="arrow" aria-label="上一張" onClick={()=>choose(index-1)}><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
 <div className="film" style={{'--cells':Math.min(7,Math.max(4,size))}}>
 {items.slice(first,first+size).map((o,i)=><button key={i} aria-label={'第 '+(first+i+1)+' 張'} aria-pressed={first+i===index} onClick={()=>choose(first+i)}><img {...o} draggable={false}/></button>)}
 </div>
 <button className="arrow" aria-label="下一張" onClick={()=>choose(index+1)}><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button>
 </div>}
 </section>}
 {d.mascot&&<div className="cast">{order.slice(1).map((id,i)=><Seal key={i} id={id} angle={[7,-8,5,-6,7,-4,8,-5][i]} tap={()=>trade(i+1)}/>)}</div>}
 {d.mascot&&<div className="stampNote"><span>拖曳貼到島上 · 輕點收回</span><button className="returnAll" hidden>全部收回</button></div>}
 </>
}
export function mount(el,d,expand){
 let root=createRoot(el);root.render(<Gallery d={d} expand={expand}/>);return ()=>root.unmount()
}
export function uploader(editor,d){
 let photos=[...(d.photos||[])]
 if(d.pdf)return ()=>photos
 const entry=document.createElement('div')
 entry.innerHTML='<label>作品圖片<input type="file" accept="image/png,image/webp,image/jpeg" multiple></label><div class="thumbs"></div>'
 editor.querySelector('.action').before(entry)
 const file=entry.querySelector('input'),list=entry.lastChild,save=editor.querySelector('.action')
 function refresh(){
  list.replaceChildren()
  photos.forEach((src,i)=>{
   const btn=document.createElement('button')
   btn.type='button';btn.title='移除第 '+(i+1)+' 張';btn.innerHTML='<img alt=""><span>×</span>'
   btn.firstChild.src=getPhoto(src)
   btn.onclick=()=>{photos.splice(i,1);refresh()}
   list.append(btn)
  })
 }
 refresh()
 file.onchange=async()=>{
  file.disabled=save.disabled=true
  try{for(let f of file.files){
    const pic=await createImageBitmap(f),c=document.createElement('canvas'),ctx=c.getContext('2d'),r=Math.min(1,1280/Math.max(pic.width,pic.height))
    c.width=Math.max(1,Math.round(pic.width*r));c.height=Math.max(1,Math.round(pic.height*r))
    ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(pic,0,0,c.width,c.height);pic.close()
    photos.push(c.toDataURL('image/jpeg',.83));refresh()
  }}catch{alert('這張圖未能開啟，請使用 JPG、PNG 或 WebP。')}
  finally{save.disabled=file.disabled=false;file.value=''}
 }
 return ()=>photos
}
