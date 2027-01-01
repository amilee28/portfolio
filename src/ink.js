import * as T from 'three'
// Two colour bands applied after shadow mapping. Keep per-object ink groups in alpha.
export function paint(mesh,night){
 const foliage=/Maple|Blossom|Garden|Lawn|Sunflowers/.test(mesh.name)
 const part=/^Kit|Cat/.test(mesh.name)? .81 : foliage?.55 : /Breakwater|Platform/.test(mesh.name)?.28:.99
 const m=mesh.material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.customProgramCacheKey=()=>mesh.name==='KitEyes'?'eyes':String(part)
 m.onBeforeCompile=sh=>{
  sh.uniforms.afterDark=night
  sh.fragmentShader='uniform float afterDark;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 base=diffuseColor.rgb;
   vec3 sunPower=reflectedLight.directDiffuse/max(base,vec3(.0001));
   float key=step(.209,sunPower.r);
   vec3 shade=base*vec3(.32,.347,.566)+vec3(.013,.012,.046);
   vec3 sunlit=base*vec3(1.15,1.033,.874)+vec3(.015,.008,.003);
   vec3 day=mix(shade,sunlit,key);
   vec3 evening=base*mix(vec3(.086,.113,.255),vec3(.24,.321,.59),step(.09,sunPower.b));
   evening+=base*vec3(1.,.74,.53)*(step(.23,sunPower.r)*.43+step(.65,sunPower.r)*.66);
   outgoingLight=mix(day,evening+vec3(.004,.009,.027),afterDark)+totalEmissiveRadiance;
   ${mesh.name==='KitEyes'?'outgoingLight=base*mix(vec3(1.),vec3(.73,.75,.9),afterDark);':''}
   gl_FragColor=vec4(outgoingLight,${part.toFixed(2)});
  `)
 }
}
// Screen-space ink: compare linear depths on each side to avoid drawing a wireframe.
export function printPass(renderer){
 const rt=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),samples:0})
 const uniforms={paper:{value:rt.texture},depthMap:{value:rt.depthTexture},pixel:{value:new T.Vector2()},stride:{value:1},threshold:{value:1}}
 const sheet=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const material=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms,
 vertexShader:`varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 uniform sampler2D paper,depthMap;
 uniform vec2 pixel;uniform float stride,threshold;
 varying vec2 st;
 float Z(vec2 p){return texture2D(depthMap,p).x*359.99;}
 float edge(float z, vec2 delta){
  float p=Z(st+delta)-z, q=Z(st-delta)-z;
  return max(abs(p+q)-.12*min(abs(p),abs(q)),0.);
 }
 void main(){
  vec4 c=texture2D(paper,st);
  float z=Z(st);
  vec2 d=pixel*max(1.,stride)*(1.-.27*(1.-step(.04,abs(c.a-.81))));
  float fx=edge(z,vec2(d.x,0.)),fy=edge(z,vec2(0.,d.y));
  float contour=max(fx,fy);
  float diag=max(edge(z,vec2(d.x,d.y)*.73),edge(z,vec2(d.x,-d.y)*.73));
  float f=max(contour,diag);
  float isLeaf=1.-step(.04,abs(c.a-.55));
  float isCat=1.-step(.04,abs(c.a-.81));
  float th=threshold*mix(1.,3.82,isLeaf)*mix(1.,1.12,isCat);
  float border=smoothstep(th*.61,th*1.55,f);
  float secondary=smoothstep(.25*th,.88*th,f)*.43*(1.-isLeaf);
  // Halve the weight on the distant side of a contour for subpixel ink.
  float side=min(min(Z(st+vec2(d.x,0.)),Z(st-vec2(d.x,0.))),min(Z(st+vec2(0.,d.y)),Z(st-vec2(0.,d.y))));
  float coverage=mix(1.,.28,smoothstep(th*.67,th*1.43,z-side));
  vec3 color=c.rgb;
  color=mix(color,vec3(.003,.002,.006),max(secondary,border)*min(.99,stride*1.16)*coverage*step(.09,c.a));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`})
 sheet.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return (scene,camera)=>{
  const {width:w,height:h}=renderer.domElement
  if(rt.width!==w||rt.height!==h){rt.setSize(w,h);uniforms.pixel.value.set(1/w,1/h)}
  const ratio=renderer.getPixelRatio()
  uniforms.stride.value=ratio*(innerWidth<620?.51:.81)*Math.min(1.33,Math.pow(camera.zoom,.26))
  uniforms.threshold.value=Math.max(.035, .19/Math.pow(camera.zoom,.94))*(innerWidth<620?1.8:1)
  renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(sheet,lens)
 }
}
