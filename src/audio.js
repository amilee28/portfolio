export function soundSystem(media,button){
 let ctx,bus,on=true,buffer={},ready,surfStart=0
 const bg=new Audio('data:audio/mpeg;base64,'+media['bgm.mp3'])
 bg.loop=true;bg.volume=.42;bg.preload='metadata'
 const label=()=>{
  button.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z '+(on?'M16 8q4 4 0 8m3-11q6 7 0 14':'M16 10l5 5m0-5-5 5')+'"/></svg>'
  button.title=button.ariaLabel=on?'靜音':'開啟音樂及音效';button.setAttribute('aria-pressed',on)
 }
 label()
 function start(){
  if(!on)return
  if(!ctx){
   ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination)
   ready=Promise.all(Object.keys(media).filter(k=>k!=='bgm.mp3').map(async k=>{
    let name=k.split('.')[0]
    buffer[name]=await ctx.decodeAudioData(Uint8Array.from(atob(media[k]),c=>c.charCodeAt(0)).buffer)
   })).then(()=>{
    let sea=ctx.createBufferSource(),v=ctx.createGain();sea.loop=true;sea.buffer=buffer.surf;v.gain.value=.145;sea.connect(v).connect(bus);surfStart=ctx.currentTime;sea.start()
   })
  }
  if(ctx.state==='suspended')ctx.resume()
  if(bg.paused)bg.play().catch(()=>{})
  return ready
 }
 button.onclick=()=>{on=!on;if(on){start();bus.gain.setTargetAtTime(1,ctx.currentTime,.02)}else{bg.pause();if(ctx)bus.gain.setTargetAtTime(0,ctx.currentTime,.02)}label()}
 document.addEventListener('pointerdown',e=>{if(!button.contains(e.target))start()},{passive:true})
 document.addEventListener('visibilitychange',()=>{if(ctx){if(document.hidden){ctx.suspend();bg.pause()}else start()}})
 function sound(k){
  if(!on)return
  start().then(()=>{
   if(!on)return
   const src=ctx.createBufferSource(),v=ctx.createGain();src.buffer=buffer[k]
   v.gain.value=({bell:.094,page:.19,pizz:.19})[k]||.14
   src.connect(v).connect(bus);src.start()
  })
 }
 sound.tide=()=>ctx&&on&&surfStart?(ctx.currentTime-surfStart)/buffer.surf.duration:null
 return sound
}
