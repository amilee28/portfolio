import bpy,math,random,os
from mathutils import Vector as V, Euler
from math import sin,cos,pi,tau
from random import uniform as U,choice as C
random.seed(72)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
root=os.path.dirname(os.path.abspath(__file__))
ink='293445';br='714030';ced='a95936';oak='d0884a';cream='fff2c9';white='fffbea';teal='16726d';aqua='59c6bd';red='e33930';gold='ffba39';green='608e32';glass='275068'
parts={}
def group(n):
 global vs,fs,cs
 vs,fs,cs=parts.setdefault(n,([],[],[]))
def mesh(pts,faces,col):
 i=len(vs);vs.extend(pts);fs.extend([tuple(i+j for j in f) for f in faces]);cs.extend([col]*len(pts))
cube=[(x*.5,y*.5,z*.5) for z in (-1,1) for y in (-1,1) for x in (-1,1)]
faces=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]
def b(x,y,z,w,d,h,c,rot=None):
 p=[(x+i*w,y+j*d,z+k*h) for i,j,k in cube]
 if rot:
  m=Euler(rot).to_matrix();p=[V((x,y,z))+m@V((i*w,j*d,k*h)) for i,j,k in cube]
 mesh(p,faces,c)
def rod(p,q,r,c,n=8,r2=None):
 a=V(p);v=V(q)-a;t=v.to_track_quat('Z','Y');pts=[]
 for z,s in [(0,r),(v.length,r if r2 is None else r2)]:
  pts.extend([a+t@V((s*cos(i*tau/n),s*sin(i*tau/n),z)) for i in range(n)])
 mesh(pts,[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],c)
def cyl(x,y,z,r,h,c,n=12,r2=None):rod((x,y,z-h/2),(x,y,z+h/2),r,c,n,r2)
def ball(x,y,z,w,d,h,c,n=8,m=5):
 p=[(x,y,z-h)];f=[]
 for j in range(1,m):
  a=pi*j/m
  for i in range(n):
   u=tau*(i+.5*(j%2))/n;p.append((x+w*cos(u)*sin(a),y+d*sin(u)*sin(a),z-h*cos(a)))
   k=1+(j-1)*n+i;l=1+(j-1)*n+(i+1)%n
   if j==1:f.append((0,l,k))
   else:f.extend([(k-n,l-n,k),(k,l-n,l)])
   if j==m-1:f.append((k,l,1+n*(m-1)))
 p.append((x,y,z+h));mesh(p,f,c)
def line(points,r,c):
 for p,q in zip(points,points[1:]):rod(p,q,r,c,6)
def disc(x,y,z,r,t,c,n=16):rod((x,y+t/2,z),(x,y-t/2,z),r,c,n)
def sign(x,y,z,w,h):
 b(x,y,z,w,.09,h,br);b(x,y-.052,z,w-.08,.03,h-.08,cream)
 b(x,y-.07,z-h*.26,w-.08,.02,.06,teal)
group('01_Breakwater')
# hand built irregular seawall
for j in range(2):
 for i in range(54):
  a=tau*(i+.5*j)/54
  b(5.43*cos(a),4.38*sin(a),.14+.34*j,.44,.68,.33,C(['716262','78645b','997968','866e67','a2846c']),(0,0,math.atan2(5.43*sin(a),4.38*cos(a))))
def island(z,w,d,h,c):
 start=len(vs);cyl(0,0,z,1,h,c,80)
 for i in range(start,len(vs)):
  x,y,z=vs[i];vs[i]=(x*w,y*d,z)
island(.31,5.44,4.41,.7,'836554');island(.68,5.61,4.58,.15,'ceb069');island(.78,5.6,4.57,.12,'9fc54d')
for i in range(75):
 a=U(0,tau);s=U(.13,.64);u=U(0,1.1)
 ball((5.57+u)*cos(a),(4.52+u)*sin(a),-.04,s,s*.9,s*U(.7,1.25),C(['827778','87746b','616271','515369','b1987e']),7,4)
group('02_Platform')
for j in range(20):
 y=(j-9.5)*.42;x=4.95*(1-(y/4.75)**2)**.5
 b((x-3.55)/2,y,.87,x+3.55,.419,.16,C(['e6be88','ecc890','ebc387','e9c388']))
for j in range(26):
 y=(j-12.5)*.27+.32
 b(-3.39,y,.96,.22,.25,.035,'fcb641')
 for i in [-1,0,1]:b(-3.39+i*.062,y,.98,.026,.18,.012,'ffd561')
for i in range(24):
 x=U(-1.6,2.4);y=U(-3.27,-1.1);b(x,y,.955,U(.07,.32),.022,.009,'cb9c69')
group('03_Track')
for i in range(23):b(-3.32,(i-11)*.28,.89,1.73,.17,.13,br)
for x in [-3.87,-2.77]:
 b(x,0,.99,.088,6.47,.12,ink);b(x,0,1.06,.11,6.47,.03,'ac9582')
group('P1_Train')
x=-3.32
for z,w,d,h,c in [(1.29,1.53,4.39,.4,ink),(1.54,1.95,4.58,.12,'165451'),(1.89,2.04,4.63,.6,'168573'),(2.22,2.06,4.65,.08,gold),(2.86,2.04,4.63,1.21,cream),(3.46,2.07,4.66,.1,teal),(3.55,2.1,4.71,.12,ink),(3.65,1.93,4.61,.12,'677880'),(3.73,1.55,4.48,.07,'92a4a1')]:b(x,0,z,w,d,h,c)
for s in (-1,1):
 for j in range(7):
  y=(j-3)*.635;t=x+1.03*s
  if j in (1,5):
   b(t,y,2.46,.04,.638,1.83,teal);b(t+.024*s,y,2.46,.02,.58,1.78,'51ad93')
  b(t+.04*s,y,2.87,.036,.55,.89,ink)
  b(t+.068*s,y,2.87,.02,.47,.79,glass)
  b(t+.08*s,y,3.07,.02,.47,.27,'48738a')
  b(t+.09*s,y,2.985,.02,.48,.035,cream)
  if j in (1,5):b(t+s*.09,y,2.47,.03,.033,1.74,ink)
 for dx in [-.636,0,.636]:
  b(x+dx,2.322*s,2.835,.56,.032,.96,ink);b(x+dx,2.347*s,2.84,.482,.024,.87,glass)
  b(x+dx,2.366*s,3.095,.468,.018,.286,'47778d')
  b(x+dx,2.38*s,2.979,.47,.015,.029,ink)
 for dx in [-.74,.74]:
  disc(x+dx,2.35*s,1.99,.143,.12,ink);disc(x+dx,2.418*s,1.99,.107,.04,'ffe595')
  disc(x+dx,2.36*s,1.72,.065,.05,'fe6247')
 disc(x,2.37*s,2,.287,.088,gold);disc(x,2.425*s,2,.24,.033,'2383a1')
 for i in range(5):
  a=tau*i/5;disc(x+.101*cos(a),2.45*s,2+.101*sin(a),.078,.02,white,8)
 b(x,2.38*s,3.39,.81,.09,.21,ink)
 for i in range(5):b(x+(i-2)*.105,2.434*s,3.39,.064,.016,.09,cream)
 b(x,2.39*s,1.39,.45,.35,.21,ink)
 for y in [1.57,.86,-1.57]:
  b(x,y,3.82,1.19,.53,.16,'66757a')
  for j in range(8):b(x+(j-3.5)*.132,y,3.915,.071,.45,.046,'adbbaf')
 for dx in [-.46,.46]:
  line([(x+dx,-.55,3.76),(x+dx,-.55+.63*s,4.08),(x+dx,-.55,4.42)],.032,ink)
 b(x,-.55,4.44,1.44,.15,.054,ink)
group('04_Station')
# timber and plaster, ridge runs front to back
X=.8
b(X,1.65,2.19,4.18,2.96,2.48,'ffdfa0')
for i in range(7):b(X,1.65,1.03+i*.123,4.24,3.05,.113,C([ced,oak,'b56a3f']))
for y in [.08,3.22]:
 for x in [-1.3,-.1,1.51,2.9]:
  b(x,y,2.27,.149,.15,2.64,br)
 for z in [1.75,3.15,3.43]:b(X,y,z,4.44,.18,.127,br)
 for x in [-.69,2.19,.7]:
  w=1.41 if x==.7 else 1.02
  b(x,y,2.42,w,.196,1.24,teal);b(x,y,2.43,w-.118,.209,1.08,glass)
  for j in [-1,0,1]:b(x+j*w*.264,y,2.42,.043,.23,1.22,oak)
  b(x,y,2.59,w,.25,.046,oak)
  b(x,y,1.81,w+.12,.44,.09,ced)
for s in [-1,1]:
 x=X+s*2.118
 for y in [.85,2.39]:
  b(x,y,2.46,.1,1.31,1.32,br);b(x+s*.044,y,2.46,.05,1.16,1.17,glass)
  for j in range(-2,3):b(x+.076*s,y+j*.246,2.47,.04,.036,1.18,oak)
  b(x+s*.092,y,2.52,.03,1.18,.036,oak)
 for y in [.12,1.64,3.13]:b(x,y,2.17,.16,.14,2.44,br)
 for z in [1.76,3.19]:b(x,1.65,z,.17,3.16,.12,br)
for y in [.13,3.17]:
 mesh([(-1.45,y,3.43),(3.05,y,3.43),(.8,y,4.94)],[(0,1,2),(2,1,0)],cream)
 for j in range(-5,6):
  h=1.46-abs(j)*.241;b(X+j*.361,y,3.43+h/2,.079,.13,h,ced)
group('05_Kawara')
for s in [-1,1]:
 a=math.atan(.67)
 b(X+s*1.29,1.59,4.126,3.16,4.14,.152,br,(0,a*s,0))
 for j in range(11):
  u=(j+.53)*.236
  b(X+s*u,1.59,5.11-u*.67,.302,4.24,.09,C(['c8402b','c74b2e','cc482b']),(0,a*s,0))
  for i in range(19):
   y=-.5+i*.232
   rod((X+s*(u-.128),y,5.126-(u-.128)*.67),(X+s*(u+.125),y,5.126-(u+.125)*.67),.079,C(['dc5230','da4527','eb5a31','dc492c','f06a38']),8,.099)
 for y in [-.58,3.75]:
  b(X+s*1.304,y,4.182,3.26,.13,.195,br,(0,a*s,0));b(X+s*1.304,y,4.226,3.26,.147,.055,'ffe6ac',(0,a*s,0))
rod((X,-.7,5.156),(X,3.88,5.156),.157,'a53026',12)
for j in range(19):disc(X,-.56+j*.24,5.16,.173,.046,'e55b39')
group('06_Clock')
disc(X,-.051,4.029,.48,.28,br,32);disc(X,-.22,4.029,.423,.093,teal,32);disc(X,-.278,4.029,.368,.037,cream,32)
for i in range(12):disc(X+.304*sin(i*pi/6),-.307,4.029+.304*cos(i*pi/6),.023,.018,br,6)
line([(.63,-.331,4.132),(.8,-.331,4.029),(1.01,-.331,4.16)],.022,ink)
group('07_Porch')
for x in [-1.36,2.96]:
 b(x,-.83,2.005,.12,.12,2.11,br);b(x,-.83,1.102,.213,.211,.31,'91847a')
 for s in (-1,1):rod((x,-.83,2.5),(x+s*.45,-.83,2.97),.06,ced,6)
b(X,-.83,2.979,4.72,.13,.13,ced)
for i in range(22):
 x=-1.62+i*.23
 b(x,-.47,3.157,.229,1.4,.093,C(['298681','31837f','227172'] ),(.213,0,0))
 b(x,-.47,3.205,.032,1.434,.057,'4a9a8a',(.213,0,0))
b(X,-1.17,3.03,5.09,.091,.146,'155967')
sign(.8,-1.27,3.143,1.98,.58)
for i in range(5):
 x=.18+i*.265;b(x,-.1,2.69,.255,.04,.638,'1a576a')
 disc(x,-.126,2.59,.08,.015,cream)
b(.72,-.05,1.371,1.37,.106,.83,teal)
for i in range(12):b(.115+i*.11,-.12,1.364,.044,.06,.73,'499282')
group('P2_Post')
x=-.7;y=-2.46
cyl(x,y,1.07,.339,.236,ink);cyl(x,y,1.5,.178,.74,'b3231b');cyl(x,y,1.94,.302,.81,red,24)
for z in [1.56,2.3]:cyl(x,y,z,.345,.082,'b9291a',24)
ball(x,y,2.344,.34,.34,.134,red,20,6)
b(x,y-.306,2.125,.414,.1,.139,br);b(x,y-.362,2.21,.49,.14,.047,red)
for z in [1.98,1.91]:b(x,y-.307,z,.205,.025,.026,cream)
b(x,y-.31,1.851,.03,.02,.125,cream)
group('P5_Drinks')
x=3.495;y=.27
b(x,y,1.946,.98,.78,1.988,'1783b9')
b(x,y,2.375,.882,.822,.975,white)
for j in range(3):
 for k in range(6):
  u=x+(k-2.5)*.136;z=2.09+j*.297
  cyl(u,y-.417,z,.05,.185,C([red,'4fb582',gold,'6ed1ee','ff7972']),8)
  cyl(u,y-.417,z+.098,.036,.03,ink);cyl(u,y-.417,z,.052,.051,cream)
  disc(u,y-.461,z-.133,.023,.025,red,8)
 b(x,y-.419,z-.109,.86,.131,.036,'8bcecf')
b(x,y-.4,1.644,.82,.06,.35,'115480');b(x+.23,y-.45,1.67,.201,.048,.12,ink)
b(x-.199,y-.45,1.641,.24,.04,.07,white);b(x,y-.404,1.19,.64,.068,.186,ink)
group('P3_Books')
for x in [.58,2.11]:
 for y in [-2.46,-1.99]:b(x,y,1.156,.088,.101,.402,teal)
 b(x,-1.99,1.593,.075,.079,.82,teal)
for j in range(4):b(1.34,-2.483+.145*j,1.398,1.952,.135,.078,oak)
for j in range(3):b(1.34,-2,1.597+j*.159,1.952,.074,.134,ced)
for j,c in enumerate([teal,red,'fd8aa0']):
 x=.88+j*.047;z=1.505+j*.132
 b(x,-2.33,z,.516,.349,.106,cream)
 for k in [-1,1]:b(x,-2.33,z+.056*k,.549,.372,.029,c)
 b(x-.263,-2.33,z,.04,.379,.122,c)
# Short-haired ginger tabby. Local coordinates: lateral, forward, height above bench.
x,y,z=.026,-3.362,1.34
fur='f5ae5d'; toasted='dc7f3e'; stripe='bf632e'; milk='fff6e3'; creamfur='ffd69b'; black='241a22'
def loc(p):return V((x+p[0],y-p[1],z+p[2]))
def cb(u,v,w,a,d,h,c,n=18):ball(*loc((u,v,w)),a,d,h,c,n,12)
def spline(P,steps):
 out=[]
 for j in range(len(P)-1):
  A,B,D,E=[V(P[k]) for k in (max(j-1,0),j,j+1,min(j+2,len(P)-1))]
  for k in range(steps):
   t=k/steps
   out.append(.5*(2*B+(-A+D)*t+(2*A-5*B+4*D-E)*t*t+(-A+3*B-3*D+E)*t**3))
 return out+[V(P[-1])]
def loft(rows,shader,n=40,steps=4):
 rings=spline([q[:4] for q in rows],steps)
 centers=spline([(q[4],0,0) for q in rows],steps)
 P=[];F=[];colors=[]
 for j,(h,w,d,v0) in enumerate(rings):
  for i in range(n):
   a=i*tau/n;u=w*sin(a);v=d*cos(a)
   P.append(loc((u+centers[j].x,v0+v,h)))
   colors.append(shader(h,sin(a),cos(a)) if callable(shader) else shader)
   if j:
    l=j*n+i;r=j*n+(i+1)%n
    F.extend([(l-n,r-n,r),(l-n,r,l)])
 F.extend([tuple(reversed(range(n))),tuple(range(len(P)-n,len(P)))])
 mesh(P,F,milk);cs[-len(P):]=colors
def cord(rows,col,n=10,steps=4):
 path=spline(rows,steps);P=[];F=[];colors=[]
 norm=V((1,0,0))
 for j,row in enumerate(path):
  center=loc(row);t=(loc(path[min(j+1,len(path)-1)])-loc(path[max(j-1,0)])).normalized()
  if abs(norm.dot(t))>.98:norm=V((0,0,1))
  side=t.cross(norm).normalized();norm=side.cross(t).normalized()
  for i in range(n):
   a=tau*i/n
   P.append(center+(norm*cos(a)+side*sin(a))*row[3])
   colors.append(col(j/(len(path)-1)) if callable(col) else col)
   if j:
    l=j*n+i;r=j*n+(i+1)%n;F.append((l-n,r-n,r,l))
 mesh(P,F,milk);cs[-len(P):]=colors
def coat(h,a,c):
 if c>.57+.115*sin(17*h) and h>.11:return milk
 if cos(h*67+c*2.6+abs(a)*1.36)>.69 and c<.14:return toasted
 return creamfur if c>.47 else fur
group('Cat')
# Hindquarters, tapering flank, rib cage, neck
loft([(.012,.091,.095,-.075,0),(.06,.146,.157,-.069,0),(.149,.151,.164,-.055,0),(.245,.136,.155,-.036,0),(.321,.117,.135,-.006,0),(.41,.125,.127,.03,0),(.482,.107,.111,.045,0),(.553,.087,.094,.063,0),(.627,.081,.077,.067,0)],coat,56,6)
for s in (-1,1):
 loft([(.004,.034,.055,-.056,.133*s),(.059,.065,.11,-.054,.125*s),(.138,.073,.114,-.061,.124*s),(.21,.058,.093,-.053,.127*s),(.273,.018,.041,-.056,.098*s)],lambda h,a,c:stripe if c<.36 and sin(h*65+c*2)>.64 else fur,40,7)
 cb(.128*s,.059,.033,.049,.093,.032,milk)
 # upper arm and elbow
 loft([(.205,.031,.04,.069,s*.074),(.249,.041,.048,.064,s*.075),(.32,.045,.055,.061,s*.081),(.395,.047,.052,.066,s*.076),(.447,.03,.03,.058,s*.068)],lambda h,a,c:milk if c>.1 else (toasted if h<.3 else fur))
for s,name in [(-1,'KitLeft'),(1,'KitRight')]:
 group(name)
 loft([(.031,.034,.034,.142,.064*s),(.079,.032,.033,.121,.063*s),(.172,.034,.042,.102,.068*s),(.23,.041,.046,.077,.075*s),(.275,.032,.036,.059,.078*s)],lambda h,a,c:milk if h<.16 or c>.36 else (toasted if .195<h<.218 else fur))
 cb(s*.064,.154,.034,.043,.061,.032,milk)
 for a in (-1,0,1):
  cb(s*.064+.021*a,.19-abs(a)*.005,.022,.019,.029,.022,milk,12)
group('KitHead')
def mask(h,a,c):
 if c>.01 and (h<.558+.022*abs(a) or (h<.718 and c>.31 and abs(a)<max(.04,.394-3.15*(h-.562)))):return milk
 if c>.31 and h>.666:
  if abs(a)<.105 and h>.675+.021*(a/.11)**2:return toasted
  if abs(abs(a)-.388+.7*(h-.7))<.091 and h>.695+.022*((abs(a)-.39)/.09)**2:return toasted
 if c<.59 and cos(96*h-2.8*c)>.56 and h<.71:return toasted
 if c>.28 and h<.617:return creamfur
 return fur
profile=[(.491,.018,.027,.112,0),(.504,.09,.094,.096,0),(.538,.155,.131,.078,0),(.58,.184,.146,.073,0),(.62,.19,.154,.071,0),(.674,.181,.151,.068,0),(.719,.159,.139,.063,0),(.756,.116,.109,.06,0),(.781,.061,.06,.058,0),(.788,.006,.006,.059,0)]
loft(profile,mask,112,8)
surface=spline([r[:4] for r in profile],8)
def face(u,h):
 for a,b1 in zip(surface,surface[1:]):
  if a.x<=h<=b1.x:
   _,w,d,v=a.lerp(b1,(h-a.x)/(b1.x-a.x))
   return v+d*math.sqrt(max(.001,1-(u/w)**2))
 return .19
def spot(u,h,w,r,c,depth,dome=0):
 P=[];F=[];n=40
 for i in range(7):
  k=i/6
  for j in range(n):
   a=j*tau/n;xx=u+w*k*cos(a);zz=h+r*k*sin(a)
   P.append(loc((xx,face(xx,zz)+depth+dome*(1-k*k),zz)))
   if i:
    v=i*n+j;l=i*n+(j+1)%n
    F.append((v-n,l-n,l,v))
 mesh(P,F,c)
# Soft muzzle, whiskers and a little pink nose
cb(0,.205,.537,.054,.034,.034,milk)
for s in (-1,1):
 cb(s*.031,.215,.562,.044,.03,.032,milk)
 for j in range(2):
  cord([(.112*s,.199,.56+j*.014,.0015),(.159*s,.207,.554+j*.022,.00125),(.218*s,.195,.54+j*.032,.0004)],'865032',7)
 cord([(0,.246,.561,.003),(.013*s,.246,.55,.0034),(.026*s,.246,.551,.0027),(.035*s,.245,.558,.001)],'733b2b',8)
 spot(s*.128,.579,.021,.009,'f49776',.002)
loft([(.564,.002,.002,.248,0),(.576,.014,.007,.248,0),(.582,.016,.007,.247,0),(.586,.01,.004,.245,0)],'ca6860',24,3)
for s in (-1,1):
 group('KitEarL' if s<0 else 'KitEarR')
 # A concave inner pinna, rounded shell and pale rim
 outlines=[(.054,.128,.718),(.133,.109,.802),(.164,.096,.831),(.183,.091,.829),(.19,.085,.803),(.191,.073,.742),(.164,.07,.653),(.096,.112,.679)]
 m=V((.142,.068,.735));P=[];F=[]
 for scale,offset in [(1,0),(.91,.009),(.75,.003),(.54,-.009),(.08,-.015)]:
  for q in outlines:
   a,b1,h=m+(V(q)-m)*scale
   P.append(loc((s*a,b1+offset,h)))
 for k,c in enumerate([fur,creamfur,'ffae9b','ed907e']):
  for j in range(8):
   i=k*8+j;l=k*8+(j+1)%8
   mesh([P[i],P[l],P[l+8],P[i+8]],[(0,1,2),(0,2,3)],c)
 for j in range(8):
  mesh([P[j],P[(j+1)%8],loc((.121*s,-.011,.738))],[(0,1,2)],toasted if j in [0,1] else fur)
 mesh(P[-8:],[tuple(range(8))],'d98b7f')
group('KitEyes')
for s in (-1,1):
 u=s*.084
 for w,r,h,c,d in [(.045,.047,.622,'492725',.0018),(.041,.042,.62,'ab6129',.003),(.037,.036,.618,'ffbe65',.004),(.036,.039,.624,'321f24',.006),(.032,.031,.63,'221921',.007)]:
  spot(u,h,w,r,c,d,.005)
 spot(u-.013,.64,.011,.0115,'fffef6',.014)
 spot(u+.012,.608,.005,.0052,'fffbd7',.014)
group('KitLids')
for s in (-1,1):
 p=[(.049,.623,.0015),(.064,.612,.005),(.086,.609,.0055),(.109,.614,.005),(.121,.623,.001)]
 cord([(s*u,face(u,h)+.003,h,r) for u,h,r in p],black,9)
group('KitTongue')
cb(0,.244,.536,.014,.013,.025,'ed7d80',14)
group('KitTail')
cord([(.066,-.166,.09,.033),(.202,-.141,.055,.039),(.272,-.048,.05,.042),(.305,.12,.059,.038),(.329,.225,.043,.038),(.349,.273,-.023,.034),(.372,.278,-.151,.033),(.412,.286,-.21,.029),(.46,.298,-.204,.024),(.481,.299,-.18,.003)],lambda f: milk if f>.834 else (stripe if cos(f*40)>.22 else fur),16,10)
group('P4_Camera')
x=3.05;y=-3.36
for dx,dy in [(-.47,-.26),(.47,-.26),(0,.4)]:
 rod((x+dx,y+dy,.966),(x+.04*dx,y+.04*dy,1.996),.041,ink,10,.073)
 rod((x+dx*.48,y+dy*.48,1.5),(x,y,1.995),.065,oak)
 ball(x+dx,y+dy,.969,.068,.069,.048,ink)
cyl(x,y,1.97,.168,.16,ink)
b(x,y,2.4,1.24,.536,.795,'ffbab4')
b(x,y,2.4,1.276,.55,.526,'d54b58')
b(x,y,2.848,.52,.43,.198,cream)
b(x,y-.23,2.846,.36,.065,.137,glass)
cyl(x-.437,y,2.848,.129,.124,ink)
cyl(x+.481,y,2.834,.079,.074,red)
for r,d,t,c in [(.36,.31,.15,cream),(.318,.409,.195,ink),(.278,.514,.066,'aab5bb'),(.232,.556,.072,ink),(.172,.598,.055,'285072')]:
 disc(x,y-d,2.376,r,t,c,36)
disc(x-.058,y-.632,2.429,.047,.024,white)
b(x-.467,y-.297,2.632,.186,.051,.117,cream)
disc(x+.493,y-.295,2.61,.05,.041,gold)
group('P0_Crossing')
x=-2.177;y=-3.032
cyl(x,y,1.025,.161,.388,ink)
for i in range(11):cyl(x,y,1.262+i*.178,.067,.181,[gold,ink][i%2])
for i in [-1,1]:
 b(x,y-.04,3.076,.112,.077,1.02,gold,(0,i*.84,0))
 for s in [-1,1]:b(x+s*.3,y-.085,3.076+i*s*.27,.123,.083,.166,ink,(0,i*.84,0))
 disc(x+i*.192,y,2.503,.174,.26,ink)
 disc(x+i*.192,y-.147,2.503,.124,.052,red if i==1 else '862131')
b(x,y,2.5,.55,.068,.062,ink)
group('08_Utility')
for x,y,h in [(-6.39,1.35,5.64),(5.52,3.31,5.73)]:
 cyl(x,y,h/2+.489,.086,h-.91,br,9,.061)
 for j in range(5):cyl(x,y,1.26+.216*j,.099,.212,[ink,gold][j%2])
 for j in range(2):
  z=h-.19*j;b(x,y,z,.105,1.27,.079,br)
  for s in [-1,1]:cyl(x,y+s*.49,z+.119,.074,.2,'405a65')
for k in [0,1,2]:
 line([(-6.39+11.91*i/30,1.35+1.96*i/30+[-.49,.49,.49][k],5.82+.09*i/30-[.41,.34,.36][k]*sin(pi*i/30)-(.19 if k==2 else 0)) for i in range(31)],.016,ink)
group('09_Garden')
def tree(x,y,h,pink):
 # Offset branching layers with folded leaves and blossom clusters
 bark='714537'
 line([(x,y,.8),(x-.17,y+.08,h-1.42),(x+.05,y,h-.57)],.184,bark)
 for j in range(6):
  a=j*2.4;rod((x-.06,y,1.18),(x+.51*cos(a),y+.56*sin(a),.86),.133,bark,7,.035)
 pal=['ad557e','e6829e','fe99b0','ffb2bf','ffc6cb','ffdee2','ffeff0'] if pink else ['155f50','278246','4a9a48','74b742','9dcc47','c1dc67','deed79']
 for i in range(15):
  a=i*2.4;r=(1.32-i*.064)*U(.88,1.24);u=x+cos(a)*r;v=y+sin(a)*r;z=h-.35+i*.095+U(-.3,.28)
  fork=(x+.64*(u-x),y+.57*(v-y),z-U(.49,.83))
  rod((x-.13,y,h-1.48+i*.056),fork,.096,bark,7,.057)
  for k in range(5):
   q=a+k*2.4;xx=u+cos(q)*U(.21,.54);yy=v+sin(q)*U(.19,.55);zz=z+U(-.13,.32)
   rod(fork,(xx,yy,zz),.038,bark,6,.011)
   w=U(.36,.583);depth=w*U(.62,.91)
   tone=min(4,max(1,int((zz-h+.62)*1.52+(xx-x)*.32+.8)))
   ball(xx,yy,zz,w,w*.92,depth,pal[tone],8,5)
   for j in range(31):
    a1=U(0,tau);d=U(-.81,1.33);l=U(.86,1.13)
    pt=V((xx+w*l*cos(d)*cos(a1),yy+w*l*cos(d)*sin(a1),zz+depth*l*sin(d)))
    shade=min(6,max(0,tone+int(1.72*sin(d)+U(-.5,1.68))))
    if pink and j%3==0:
     ball(*pt,.105,.102,.08,pal[shade],5,3)
    for side in [-1,1]:
     ang=a1+side*.65;ln=U(.103,.22) if not pink else U(.073,.132)
     tip=V((cos(ang),sin(ang),U(-.74,.48)))*ln
     wing=V((-sin(ang),cos(ang),.32))*ln*(.45 if pink else .31)
     mid=pt+tip*.51
     mesh([pt,mid-wing,mid+V((0,0,.038)),mid+wing,pt+tip],[(0,1,2),(0,2,3),(1,4,2),(2,4,3)],pal[shade])
group('Blossom')
tree(4.155,3.57,3.91,1)
group('Maple')
tree(-3.1,4.52,3.41,0)
group('09_Garden')
for j in range(72):
 a=U(0,tau);x=7.14*cos(a);y=5.88*sin(a)
 if abs(x+4.81)<.97 or abs(x-.4)<1.09 and y<0:continue
 for i in range(3):
  w=U(.126,.426)
  ball(x+U(-.18,.18),y+U(-.19,.19),.864+w*.32,w,w,w*.924,C(['427f47','639938','a4cd3a','87bc39','328857']),6,4)
 if j%2:
  for i in range(4):
   u=x+U(-.29,.29);v=y+U(-.22,.22);z=U(1.22,1.538)
   cyl(u,v,(z+.87)/2,.013,z-.87,'489444',5);ball(u,v,z,.083,.079,.073,C([gold,'ff7949',white,'fa8d9a']),5,3)
group('Pots')
for x,y in [(-1.84,.05),(2.48,.05),(4.41,.82),(-2.92,1.24)]:
 cyl(x,y,1.131,.153,.394,ced,10,.244);cyl(x,y,1.302,.262,.086,oak)
 for i in range(10):
  u=x+U(-.19,.19);v=y+U(-.19,.19)
  rod((x,y,1.27),(u,v,U(1.55,1.91)),.09,C(['218468','85bd38','549735']),6,.0)
  if i%2:ball(u,v,1.68,.103,.11,.107,C([white,'fc8942','ffd03c']),6,4)
group('10_Pier')
for j in range(10):b(2.94,-3.24-j*.244,.86,1.74,.232,.15,C([oak,'bc784c','df9756']))
for x in [2.18,3.69]:
 for y in [-3.84,-5.318]:
  cyl(x,y,.553,.098,1.23,br);cyl(x,y,1.125,.106,.112,cream)
 for j in range(2):line([(x,-3.84-i*.148,1.084-.18*sin(i*pi/10)+j*.043) for i in range(11)],.021,cream)
# Spacious plan
for name,(pts,_,__) in parts.items():
 sx,sy,dx,dy=1,1,0,0
 if name=='01_Breakwater':sx,sy=1.38,1.42
 if name[:2] in ('04','05','06','07','P6','P7'):dx,dy=-.46,1.15
 if name[:2] in ('03','P1'):dx,dy=-1.49,.66
 if name[:2]=='P0':dx,dy=-1.78,-.72
 if name[:2]=='P2':dx,dy=1.97,-1.09
 if name[:2]=='P5':dx,dy=2.04,.13
 if name[:2]=='P3':dx,dy=-1.656,-1.11
 if name[:2]=='10':dx,dy=-2.54,-2.94
 for i,(a,b0,c) in enumerate(pts):pts[i]=(a*sx+dx,b0*sy+dy,c)
group('12_Lawn')
for j in range(85):
 x=U(-6.7,6.7);y=U(-5.68,5.55)
 if (x/7.1)**2+(y/5.96)**2>1 or (-5.8<x<4.68 and -4.19<y<4.25):continue
 for i in range(3):
  u=x+U(-.14,.14)
  rod((u,y,.84),(u+U(-.08,.08),y+.045,U(.92,1.057)),.042,C(['71aa44','daeb76','7db23b']),4,.006)
for i in range(5):
 b(4.54+i*.398,.4,.886,.39,1.61,.12,'cd9661')
for i in range(13):
 b(-5.43+1.47*i/12,-3.79,.89,.113,.91,.089,oak)
for j in range(3):
 for k in range(2):b(.15+.48*k,-4.44-j*.384,.85,.45,.341,.062,'edca93')
# timber fence along the water
for x,y,a in [(5.95,-2.23,-1.06),(-1.93,-5.04,-.214),(1.0,5.15,-.081)]:
 for s in [-1,0,1]:
  cyl(x+s*cos(a),y+s*sin(a),1.18,.066,.712,ced,8)
  cyl(x+s*cos(a),y+s*sin(a),1.542,.076,.081,cream,8)
 for z in [1.31,1.044]:b(x,y,z,2.18,.067,.08,oak,(0,0,a))
group('13_Sunflowers')
for i in range(10):
 x=U(5.93,6.73);y=U(.42,1.79);h=U(1.47,2.05)
 cyl(x,y,(h+.84)/2,.023,h-.84,green,6)
 disc(x,y,h,.092,.079,'724222',10)
 for j in range(9):
  a=tau*j/9;ball(x+.123*cos(a),y,h+.123*sin(a),.064,.034,.065,gold,5,3)
group('14_Garland')
for i in range(11):
 x=2.31+i*.26;z=2.74-.31*sin(i*pi/10)
 if i>0:rod(prev,(x,1.05,z),.012,br,6)
 prev=(x,1.05,z)
 if i>0 and i<10:mesh([(x-.091,1.05,z),(x+.091,1.05,z),(x,1.05,z-.212)],[(0,2,1)],C([cream,'df6653','289b97','efb241']))
cyl(4.91,1.05,1.86,.043,1.89,br)
# Scale around individual contact points, preserving the extent of the island.
for name,(pts,_,__) in parts.items():
 h=.95
 if name[:2] in ('04','05','06','07','P6','P7'):u,v=.34,.16
 elif name[:2]=='P3':u,v=-.316,-3.38
 elif name[:2]=='P2':u,v=1.27,-3.55
 elif name[:2]=='P4':u,v=3.05,-3.36
 elif name[:2]=='P5':u,v=5.535,.4
 elif name[:2]=='P1':u,v,h=-4.81,.66,1.06
 elif name[:2]=='03':u,v,h=-4.81,.66,.84
 elif name[:2]=='P0':u,v,h=-3.96,-3.75,.85
 elif name.startswith('Blossom'):u,v,h=4.155,3.57,.8
 elif name.startswith('Maple'):u,v,h=-3.1,4.52,.8
 elif name=='13_Sunflowers':u,v,h=6.4,.75,.84
 elif name=='08_Utility':
  for i,(a,b0,c) in enumerate(pts):pts[i]=(a,b0,.85+.8*(c-.85))
  continue
 elif name=='Pots':
  for i,(a,b0,c) in enumerate(pts):
   px,py=min([(-1.84,.05),(2.48,.05),(4.41,.82),(-2.92,1.24)],key=lambda v:(a-v[0])**2+(b0-v[1])**2)
   pts[i]=(px+(a-px)*.8,py+(b0-py)*.8,h+(c-h)*.8)
  continue
 else:continue
 for i,(a,b0,c) in enumerate(pts):pts[i]=(u+(a-u)*.8,v+(b0-v)*.8,h+(c-h)*.8)

# A miniature paper shop and workshop away from the station entrance
group('P6_Workshop')
x=-2.34;y=-1.54
for a in [-1,1]:
 for j in [-1,1]:b(x+a*1.005,y+j*.34,1.26,.095,.095,.65,br)
 b(x+a*1.005,y,1.15,.08,.767,.081,ced)
b(x,y,1.26,2.09,.08,.076,br)
b(x,y,1.585,2.27,.95,.132,ced)
b(x,y,1.658,2.3,.979,.064,'e4ad67')
x-=.405
b(x,y,1.73,1.185,.664,.078,teal)
b(x,y,2.088,1.06,.562,.66,'ffda85')
for j in range(2):
 z=1.942+j*.318
 for m in range(-2,3):
  u=x+m*.194
  b(u,y-.288,z,.141,.026,.229,'258b79' if j else '99413c')
  b(u,y-.309,z+.04,.106,.019,.105,'bfe4cd' if j else 'f3a76e')
  b(u,y-.321,z+.04,.014,.02,.11,cream)
  b(u,y-.309,z-.077,.078,.02,.046,gold)
 for a in (-1,1):
  b(x+a*.529,y,z,.042,.613,.304,'c94738')
  b(x+a*.515,y-.3,z,.035,.046,.303,red)
 b(x,y,z+.14,1.17,.669,.068,'bd3636')
 b(x,y,z+.169,1.18,.672,.024,gold)
for a in (-1,1):
 b(x,y+a*.17,2.525,1.255,.404,.045,teal,(-a*.423,0,0))
 for m in range(-7,8):b(x+m*.082,y+a*.17,2.555,.017,.4,.016,'6cc2a2',(-a*.423,0,0))
b(x,y,2.63,1.29,.054,.051,gold)
b(x,y-.364,2.428,.54,.045,.144,br);b(x,y-.392,2.428,.51,.018,.119,cream)
for m in range(4):rod((x+.3+m*.036,y-.45,1.71),(x+.685+m*.044,y-.146,1.71),.012,cream,6)
group('P7_Panels')
x=-1.697
for a in (-1,1):b(x+a*.287,y+.06,1.818,.058,.061,.241,br)
b(x,y+.06,2.121,.707,.093,.823,br);b(x,y+.004,2.121,.65,.026,.756,white)
b(x,y,1.75,.756,.129,.047,oak)
for j,c in enumerate([teal,white,'ef9763']):b(x+.1,y-.306,1.707+j*.013,.485,.23,.014,c,(0,0,.05*j))
# Rubber ducks
for j,(x,y,s,a) in enumerate([(9.02,-3.87,1,-.86),(-8.39,-3.91,.86,1.08),(-8.48,4.18,.72,.91)]):
 group('Duck'+str(j))
 ball(0,0,.205,.339,.468,.245,'ffcb18',14,9)
 ball(0,-.248,.527,.293,.29,.287,'ffda2a',14,10)
 ball(0,-.531,.483,.176,.128,.069,'ff7615',12,7)
 ball(0,.378,.315,.169,.197,.135,'ffce26')
 for k in [-1,1]:
  ball(k*.298,.036,.25,.093,.245,.128,'ffae0d',10,6)
  ball(k*.184,-.459,.591,.046,.041,.054,'211731',9,6)
  ball(k*.184,-.489,.609,.017,.017,.017,white)
  ball(k*.234,-.401,.488,.04,.036,.022,'ff924a')
 for i,(u,v,w) in enumerate(vs):vs[i]=(x+s*(u*cos(a)-v*sin(a)),y+s*(v*cos(a)+u*sin(a)),w*s)
# assemble editable objects + GLB
mat=bpy.data.materials.new('Summer palette');mat.use_nodes=True
nt=mat.node_tree;node=nt.nodes.new('ShaderNodeVertexColor');node.layer_name='Color'
nt.links.new(node.outputs[0],nt.nodes.get('Principled BSDF').inputs[0])
def rgb(c):return [((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)]+[1]
for name,(v,f,c) in parts.items():
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update()
 if name in ('Cat','KitLeft','KitRight','KitHead','KitTail','KitTongue'):
  me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
 att=me.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
 att.data.foreach_set('color',[v for col in c for v in rgb(col)])
 ob=bpy.data.objects.new(name,me);sc.collection.objects.link(ob);me.materials.append(mat)
bpy.ops.export_scene.gltf(filepath=root+'/scene.glb',export_format='GLB',export_colors=True)
# Alternate facial meshes are animated in the web viewer. Start the Blender pose awake.
for key in ('KitLids','KitTongue'):
 parts_obj=bpy.data.objects[key]
 parts_obj.hide_render=True
 parts_obj.hide_set(True)
sc.world=bpy.data.worlds.new('Salt air');sc.world.color=(.43,.69,.95)
bpy.ops.mesh.primitive_plane_add(size=100);ob=bpy.context.object;ob.name='Water'
m=bpy.data.materials.new('Lagoon');m.diffuse_color=(.054,.661,.822,1);ob.data.materials.append(m)
bpy.ops.object.light_add(type='SUN',location=(4,-6,10));sun=bpy.context.object;sun.rotation_euler=(.56,.41,.18);sun.data.energy=2.45;sun.data.angle=.12
bpy.ops.object.camera_add(location=(7,-19,12));cam=bpy.context.object;cam.rotation_euler=(V((0,0,1.77))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=23;sc.camera=cam
sc.view_settings.view_transform='Standard';sc.eevee.use_gtao=False
sc.render.use_freestyle=True
inkset=bpy.context.view_layer.freestyle_settings.linesets[0]
if not inkset.linestyle:inkset.linestyle=bpy.data.linestyles.new('Black ink')
inkset.linestyle.thickness=1.55
inkset.select_crease=False
sun.rotation_euler=V((-.58,.45,-1)).to_track_quat('-Z','Y').to_euler()
# EEVEE two-tone material
nodes=nt.nodes;links=nt.links
diff=nodes.new('ShaderNodeBsdfDiffuse');diff.location=(-800,300)
lit=nodes.new('ShaderNodeShaderToRGB');lit.location=(-600,300);links.new(diff.outputs[0],lit.inputs[0])
bands=nodes.new('ShaderNodeValToRGB');bands.location=(-400,300);bands.color_ramp.interpolation='CONSTANT'
bands.color_ramp.elements[0].color=(.31,.37,.61,1);bands.color_ramp.elements[1].position=.26;bands.color_ramp.elements[1].color=(1,.94,.78,1)
links.new(lit.outputs[0],bands.inputs[0])
mix=nodes.new('ShaderNodeMixRGB');mix.location=(-80,300);mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
node.location=(-390,550);links.new(node.outputs[0],mix.inputs[1]);links.new(bands.outputs[0],mix.inputs[2])
out=nodes.new('ShaderNodeEmission');out.location=(160,300);links.new(mix.outputs[0],out.inputs[0]);links.new(out.outputs[0],nodes.get('Material Output').inputs[0])
nodes.remove(nodes.get('Principled BSDF'))
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  area.spaces.active.shading.color_type='VERTEX';area.spaces.active.overlay.show_overlays=False;area.spaces.active.region_3d.view_perspective='CAMERA'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=root+'/../model/Lee-Hoi-Ching-v7.blend',compress=True)
