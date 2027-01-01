import * as T from 'three'
export function ocean(scene,cam,el,uni,cue){
 const traces=Array.from({length:8},()=>new T.Vector3(0,0,-50))
 const tide={value:0}
 let id=0,last=-1
 const glsl=`
 uniform float time, tide;
 uniform vec3 trails[8];
 float ripple(vec2 p){
  float q=0.;
  for(int i=0;i<8;i++){
   float life=time-trails[i].z;
   if(life>=0.&&life<1.95){
    float wave=length(p-trails[i].xy)-life*1.93;
    q+=cos(wave*13.)*(1.-smoothstep(0.,.56,abs(wave)))*(1.-smoothstep(.03,1.95,life));
   }
  }
  return clamp(q,-1.5,1.5);
 }
 `
 const shader=new T.ShaderMaterial({uniforms:{...uni,trails:{value:traces},tide},vertexShader:glsl+`
 varying vec3 pos;varying float ring;
 void main(){
  pos=(modelMatrix*vec4(position,1.)).xyz;
  vec2 p=pos.xz;ring=ripple(p);
  float r=length(p/vec2(7.7,6.5));
  pos.y=.065*sin(p.y*3.7+p.x*.91+time*2.12)+.05*sin(p.y*2.8-p.x*1.35+time*2.9)+.085*ring+.072*sin(r*31.+tide);
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,
 fragmentShader:`
 varying vec3 pos;varying float ring;
 uniform float time,tide,night,height;
 float hash(vec2 a){vec3 q=fract(a.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
 void main(){
  vec2 p=pos.xz;
  float g=gl_FragCoord.y/height,t=time*.62;
  float n=noise(p*.53+t*.17)+noise(p*vec2(1.4,3.)-t*.22)*.24;
  float r=length(p/vec2(7.73,6.48))+.044*(n-.59);
  float shoal=1.-smoothstep(.96,1.56,r);
  float depth=clamp(g+.15*(n-.5),0.,1.);
  vec3 col=mix(vec3(.27,.803,.862),vec3(.06,.504,.776),depth);
  col=mix(col,vec3(.451,.922,.84),shoal*.93);
  float swell=sin(tide+31.*r+1.36*n);
  float f=noise(p*vec2(1.98,6.1)+vec2(t,-t*.37));
  float d=r-.021*f+.012*sin(2.3*t+12.*n)+.016*ring;
  float wash=1.051+.048*sin(tide+1.3*n);
  float foam=1.-smoothstep(.011,.021,abs(d-wash));
  foam+=smoothstep(.34,.56,f)*(1.-smoothstep(.005,.013,abs(d-wash-.042)));
  foam+=step(.55,n)*smoothstep(.74,.93,swell)*.82*shoal;
  float wind=noise(vec2(p.x*.62,p.y*4.1+.43*sin(p.x*1.87+t)+.52*ring)+t*.51);
  float glint=noise(p*vec2(1.64,8.2)+t*.61)*.46+wind*.54;
  float stripe=step(.42,wind+pos.y*.61)*.055+.075*step(.695,wind+pos.y*.44);
  col+=.026*floor(n*4.)-.103+stripe+.055*ring;
  col=mix(col,vec3(.044,.088,.21)+vec3(.047,.201,.264)*(1.-depth+shoal*.59+n*.12)+stripe*.45,night);
  float whites=max(foam,.34*step(.767,glint)+step(.849,glint)+.14*step(.655,glint));
  whites=max(whites,smoothstep(.19,.65,ring));
  col=mix(col,mix(vec3(.97,1.,1.),vec3(.39,.87,1.),night),clamp(whites,0.,1.)*.89);
  gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),.04);
 }`})
 const sheet=new T.Mesh(new T.PlaneGeometry(54,54,342,342),shader)
 sheet.rotation.x=-Math.PI/2;scene.add(sheet)
 const far=new T.Mesh(new T.PlaneGeometry(460,460),shader);far.rotation.x=-Math.PI/2;far.position.y=-.38;scene.add(far)
 const ray=new T.Raycaster(),ptr=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),p=new T.Vector3()
 function trace(e){
  const t=uni.time.value
  if(e.type==='pointermove'&&t-last<.078)return
  ptr.set(e.clientX/el.clientWidth*2-1,1-2*e.clientY/el.clientHeight);ray.setFromCamera(ptr,cam)
  if(ray.ray.intersectPlane(plane,p)&&Math.hypot(p.x/7.7,p.z/6.48)>.94){
   last=t;traces[id%8].set(p.x,p.z,t);id++
  }
 }
 el.addEventListener('pointermove',trace);el.addEventListener('pointerdown',trace)
 let t0=0
 return (t)=>{
  if(t===t0)return
  t0=t
  tide.value=(cue.tide()??t/3.9)*Math.PI*2
 }
}
