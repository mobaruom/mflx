/* Animations des exercices — Mon Coach Sport
   Repère de dessin : sol à y=270, personnage tourné vers la droite en vue de profil.
   Angles en degrés : 0 = vers la droite, 90 = vers le bas, -90 = vers le haut. */
'use strict';
const Anim=(()=>{
const TORSO=68,UA=38,FA=36,TH=56,SH=54,FLOOR=270,RAD=Math.PI/180;
const C={skin:'#dcab89',skinD:'#9d745a',shirt:'#31465a',shirtD:'#223240',pants:'#263442',pantsD:'#1a242f',
 hair:'#2a2320',shoe:'#c8ff43',steel:'#3b4b5d',steelD:'#0a0f16',pad:'#1b2530',acc:'#c8ff43',chrome:'#b9c6d3',
 main:'255,82,70',sec:'255,181,71'};

/* ---------- géométrie ---------- */
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const dir=(ang,len)=>[Math.cos(ang*RAD)*len,Math.sin(ang*RAD)*len];
const mix=(a,b,u)=>a+(b-a)*u;
const pm=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
function ik(a,t,l1,l2,s){
 const dx=t[0]-a[0],dy=t[1]-a[1];
 const d=Math.min(Math.max(Math.hypot(dx,dy),Math.abs(l1-l2)+.5),l1+l2-.01);
 const base=Math.atan2(dy,dx),A=Math.acos(Math.min(1,Math.max(-1,(l1*l1+d*d-l2*l2)/(2*l1*d))));
 const j=[a[0]+l1*Math.cos(base+s*A),a[1]+l1*Math.sin(base+s*A)];
 const k=Math.atan2(t[1]-j[1],t[0]-j[0]);
 return [j,[j[0]+l2*Math.cos(k),j[1]+l2*Math.sin(k)]];
}
/* interpolation champ par champ entre la pose de départ et la pose d'arrivée */
const tween=(a,b)=>u=>{const o={};for(const k in a){const x=a[k],y=b&&k in b?b[k]:x;
 o[k]=typeof x==='number'?mix(x,y,u):Array.isArray(x)?pm(x,y,u):x}return o};

/* ---------- squelette de profil ---------- */
function sideJoints(p){
 const hip=p.hip,lean=p.lean||0;
 const neck=add(hip,dir(lean-90,TORSO)),sh=add(hip,dir(lean-90,TORSO*.9));
 const head=add(neck,dir(lean-90+(p.tilt||0),17));
 const arm=suf=>{
  const a=p['arm'+suf]??p.arm,f=p['fore'+suf]??p.fore;
  let h=p['hand'+suf]??p.hand;
  if(p.elbow){const e=p['elbow'+suf]??p.elbow;return [e,f!=null?add(e,dir(f,FA)):h]}
  if(a!=null){const e=add(sh,dir(a,UA));return [e,add(e,dir(f??a,FA))]}
  if(h==='head')h=add(head,[3,-3]);
  return ik(sh,h,UA,FA,p.es||1);
 };
 const leg=suf=>{
  const k=p['knee'+suf]??p.knee,s=p['shin'+suf]??p.shin,t=p['thigh'+suf]??p.thigh;
  if(k)return [k,add(k,dir(s,SH))];
  if(t!=null){const kn=add(hip,dir(t,TH));return [kn,add(kn,dir(s??t,SH))]}
  return ik(hip,p['foot'+suf]??p.foot,TH,SH,p.ks||-1);
 };
 const [el,hand]=arm(''),[el2,hand2]=arm('2'),[knee,foot]=leg(''),[knee2,foot2]=leg('2');
 return {hip,neck,sh,head,lean,el,hand,el2,hand2,knee,foot,knee2,foot2};
}
/* squelette de face : seul le côté droit est décrit, le gauche est en miroir */
function frontJoints(p){
 const cx=200,m=(q,s)=>[cx+s*q[0],q[1]],o={front:true,cx};
 for(const [s,n] of [[1,''],[-1,'2']]){
  o['sh'+n]=m([25,p.neckY+7],s);o['hp'+n]=m([13,p.hipY],s);
  o['el'+n]=m(p.el,s);o['hand'+n]=m(p.hand,s);o['knee'+n]=m(p.knee,s);o['foot'+n]=m(p.foot,s);
 }
 o.neck=[cx,p.neckY];o.hip=[cx,p.hipY];o.head=[cx,p.neckY-17];
 return o;
}

/* ---------- pinceaux ---------- */
function painter(x){
 const d={x};
 d.line=(pts,col,w,dash)=>{x.save();x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));
  x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';if(dash)x.setLineDash(dash);x.stroke();x.restore()};
 d.disc=(p,r,col)=>{x.beginPath();x.arc(p[0],p[1],r,0,Math.PI*2);x.fillStyle=col;x.fill()};
 d.cap=(a,b,r1,r2,col,edge)=>{const g=Math.atan2(b[1]-a[1],b[0]-a[0]),H=Math.PI/2;x.beginPath();
  x.arc(a[0],a[1],r1,g+H,g-H);x.arc(b[0],b[1],r2,g-H,g+H);x.closePath();x.fillStyle=col;x.fill();
  if(edge){x.strokeStyle=edge;x.lineWidth=.8;x.stroke()}};
 d.poly=(pts,col,edge)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();
  x.fillStyle=col;x.fill();if(edge){x.strokeStyle=edge;x.lineWidth=1;x.stroke()}};
 d.tube=(a,b,w=10,col=C.steel)=>{d.line([a,b],C.steelD,w+3);d.line([a,b],col,w);d.line([a,b],'rgba(190,210,230,.16)',w*.3)};
 d.pad=(a,b,w=13)=>{d.line([a,b],C.steelD,w+3);d.line([a,b],C.pad,w);d.line([a,b],'rgba(200,255,67,.55)',1.2,[3,4])};
 d.bolt=(p,r=7)=>{d.disc(p,r,C.steelD);d.disc(p,r-2,C.steel);d.disc(p,2.5,C.acc)};
 d.grip=p=>{d.disc(p,7,C.steelD);d.disc(p,5,C.acc)};
 d.cable=pts=>d.line(pts,C.chrome,1.6);
 d.pulley=p=>{d.disc(p,8,C.steelD);d.disc(p,6,C.steel);d.disc(p,2,C.chrome)};
 /* pile de plaques : les plaques du haut montent avec l'effort */
 d.stack=(cx,u)=>{const lift=u*26;
  d.tube([cx-22,FLOOR-4],[cx-22,70],6);d.tube([cx+22,FLOOR-4],[cx+22,70],6);d.tube([cx-22,70],[cx+22,70],6);
  d.line([[cx,FLOOR-12],[cx,76]],C.chrome,1.5);
  for(let i=0;i<9;i++){const on=i<4,y=FLOOR-96+i*9.6-(on?lift:0);
   x.fillStyle=on?'#4a5b6e':'#222d39';x.fillRect(cx-16,y,32,8);
   if(i===3){x.fillStyle=C.acc;x.fillRect(cx+4,y+2.5,17,3)}}
 };
 d.box=(px,py,w,h,col='#24313e')=>{x.fillStyle=col;x.fillRect(px,py,w,h);x.fillStyle='rgba(200,255,67,.35)';x.fillRect(px,py,w,2)};
 d.mat=(a=50,b=350)=>{x.fillStyle='#1f3a38';x.fillRect(a,FLOOR-3,b-a,5)};
 d.bench=(px,py,w)=>{d.tube([px+8,py+6],[px+8,FLOOR-3],6);d.tube([px+w-8,py+6],[px+w-8,FLOOR-3],6);d.pad([px,py],[px+w,py],11)};
 d.bag=p=>{d.line([[p[0]-6,p[1]+6],[p[0],p[1]],[p[0]+6,p[1]+6]],C.chrome,2);
  d.poly([[p[0]-13,p[1]+7],[p[0]+13,p[1]+7],[p[0]+15,p[1]+30],[p[0]-15,p[1]+30]],'#4b6a8f','#0a0f16');
  d.line([[p[0]-8,p[1]+19],[p[0]+8,p[1]+19]],C.acc,1.5)};
 d.bottle=p=>{d.cap([p[0],p[1]-9],[p[0],p[1]+9],5,5,'rgba(110,200,255,.85)','#0a0f16');d.disc([p[0],p[1]-15],2.5,C.acc)};
 return d;
}

/* ---------- personnage ---------- */
function muscleBand(d,a,b,side,w,rgb,k,from=.14,to=.86){
 const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,n=[dy/l*side,-dx/l*side];
 const at=t=>[a[0]+dx*t+n[0]*w*.45,a[1]+dy*t+n[1]*w*.45];
 d.x.save();d.x.shadowColor=`rgb(${rgb})`;d.x.shadowBlur=10*k;
 d.line([at(from),at(to)],`rgba(${rgb},${.35+.6*k})`,w);d.x.restore();
}
function glowDisc(d,p,r,rgb,k){d.x.save();d.x.shadowColor=`rgb(${rgb})`;d.x.shadowBlur=12*k;d.disc(p,r,`rgba(${rgb},${.35+.6*k})`);d.x.restore()}
function foot(d,knee,f,dim){
 const g=Math.atan2(f[1]-knee[1],f[0]-knee[0]),t=[f[0]+Math.sin(g)*15,f[1]-Math.cos(g)*15];
 d.cap(f,t,6,4.5,dim?'#7d9c37':C.shoe,C.steelD);
}
function drawSide(d,j,heat){
 const m=(n)=>heat[n];
 const band=(n,a,b,side,w,from,to)=>{const h=m(n);if(h)muscleBand(d,a,b,side,w,h[0],h[1],from,to)};
 /* membres éloignés */
 const o=[-5,-3],A=q=>add(q,o);
 d.cap(A(j.hip),A(j.knee2),11,8,C.pantsD);d.cap(A(j.knee2),A(j.foot2),8,5,C.skinD);foot(d,A(j.knee2),A(j.foot2),true);
 d.cap(A(j.sh),A(j.el2),8,6,C.skinD);d.cap(A(j.el2),A(j.hand2),6,4,C.skinD);d.disc(A(j.hand2),4.5,C.skinD);
 /* tronc */
 d.cap(j.hip,j.sh,14,17,C.shirt,C.steelD);
 band('lats',j.hip,j.neck,-1,12,.3,.82);band('lower',j.hip,j.neck,-1,10,.05,.38);
 band('abs',j.hip,j.neck,1,11,.06,.54);band('pecs',j.hip,j.neck,1,13,.6,.88);
 band('traps',j.sh,add(j.neck,dir(j.lean-90,6)),-1,9,.1,1);
 /* tête */
 d.cap(j.neck,j.head,6,6,C.skin);d.disc(j.head,12.5,C.skin);
 const up=j.lean-90;
 d.x.beginPath();d.x.arc(j.head[0],j.head[1],13,(up-125)*RAD,(up+55)*RAD);d.x.fillStyle=C.hair;d.x.fill();
 d.disc(add(j.head,dir(up+78,8)),1.4,C.hair);
 /* jambe proche */
 d.cap(j.hip,j.knee,13,9,C.pants,C.steelD);d.cap(j.knee,j.foot,9,5.5,C.skin,C.skinD);foot(d,j.knee,j.foot);
 band('quads',j.hip,j.knee,1,11);band('hams',j.hip,j.knee,-1,10);band('calves',j.knee,j.foot,-1,7,.08,.6);
 if(m('glutes'))glowDisc(d,add(j.hip,dir(j.lean+150,6)),11,...m('glutes'));
 /* bras proche */
 d.cap(j.sh,j.el,9,6.5,C.skin,C.skinD);
 band('biceps',j.sh,j.el,1,7,.25,.9);band('triceps',j.sh,j.el,-1,7,.2,.9);
 d.cap(j.el,j.hand,6.5,4,C.skin,C.skinD);
 band('forearms',j.el,j.hand,1,5,.08,.6);
 d.disc(j.sh,9,C.shirt);
 if(m('delts'))glowDisc(d,j.sh,9.5,...m('delts'));
 d.disc(j.hand,5,C.skin);
}
function drawFront(d,j,heat){
 const both=f=>{f('',1);f('2',-1)};
 const h=n=>heat[n];
 both(n=>{d.cap(j['hp'+n],j['knee'+n],13,9,C.pants,C.steelD);d.cap(j['knee'+n],j['foot'+n],8.5,5.5,C.skin,C.skinD);
  const f=j['foot'+n];d.cap(f,[f[0]+(n?-7:7),f[1]+2],6,5,C.shoe,C.steelD)});
 d.poly([j.sh2.map((v,i)=>v+[-2,-5][i]),[j.neck[0],j.neck[1]-2],add(j.sh,[2,-5]),add(j.hp,[5,4]),add(j.hp2,[-5,4])],C.shirt,C.steelD);
 both((n,s)=>{
  const sh=j['sh'+n],hp=j['hp'+n];
  if(h('quads'))muscleBand(d,hp,j['knee'+n],0,11,...h('quads'));
  if(h('abductors'))glowDisc(d,add(hp,[s*5,3]),8,...h('abductors'));
  if(h('glutes'))glowDisc(d,add(hp,[s*2,0]),8,...h('glutes'));
  if(h('pecs'))muscleBand(d,[j.cx+s*3,sh[1]+12],[sh[0]-s*3,sh[1]+6],0,13,...h('pecs'),0,1);
  if(h('lats'))muscleBand(d,[sh[0]-s*5,sh[1]+12],[hp[0],hp[1]-22],0,10,...h('lats'),0,1);
  if(h('traps'))muscleBand(d,[j.cx+s*3,j.neck[1]-1],[sh[0]-s*5,sh[1]-5],0,8,...h('traps'),0,1);
 });
 if(h('abs'))muscleBand(d,[j.cx,j.sh[1]+26],[j.cx,j.hip[1]-6],0,14,...h('abs'),0,1);
 d.cap(j.neck,j.head,7,7,C.skin);d.disc(j.head,13,C.skin);
 d.x.beginPath();d.x.arc(j.head[0],j.head[1]-2,13.5,Math.PI*1.02,Math.PI*1.98);d.x.fillStyle=C.hair;d.x.fill();
 both(n=>{const sh=j['sh'+n],el=j['el'+n],hd=j['hand'+n];
  d.cap(sh,el,9,6.5,C.skin,C.skinD);
  for(const k of ['biceps','triceps'])if(h(k))muscleBand(d,sh,el,0,6,...h(k),.3,.9);
  d.cap(el,hd,6.5,4,C.skin,C.skinD);d.disc(hd,5,C.skin);
  d.disc(sh,8.5,C.shirt);if(h('delts'))glowDisc(d,sh,9.5,...h('delts'));
 });
}

/* ---------- équipements réutilisables ---------- */
const chair=(d,px,py,w=46)=>{d.bench(px,py,w);d.tube([px+3,py],[px+3,py-52],6)};
const seat=(d,j,back=true)=>{const h=j.hip,c=[h[0]+8,h[1]+17];
 d.tube([c[0],c[1]],[c[0],FLOOR-4],9);d.tube([c[0]-55,FLOOR-4],[c[0]+60,FLOOR-4],9);
 d.pad([h[0]-18,c[1]-2],[h[0]+30,c[1]-2]);
 if(back){const n=dir(j.lean+180,21);d.pad(add(add(h,n),[0,-2]),add(add(j.neck,n),[0,2]),12)}};
const frontSeat=(d,j)=>{d.tube([140,FLOOR-4],[260,FLOOR-4],9);d.tube([200,FLOOR-4],[200,j.hip[1]+16],10);
 d.pad([174,j.hip[1]+15],[226,j.hip[1]+15]);d.x.fillStyle=C.pad;d.x.fillRect(164,j.neck[1]-6,72,j.hip[1]-j.neck[1]+14)};
const lever=(d,piv,h,post=true)=>{if(post)d.tube(piv,[piv[0],FLOOR-4],9);d.tube(piv,h,7);d.bolt(piv)};
const pulleyTo=(d,h,p,stackX)=>{d.tube([stackX,70],[stackX,p[1]-12],6);d.tube([stackX,p[1]-12],[p[0],p[1]-12],6);d.tube([p[0],p[1]-12],p,4);
 d.cable([h,p,[stackX,p[1]-10],[stackX,80]]);d.pulley(p)};
const floorPulley=(d,h,p,stackX)=>{d.tube([stackX,FLOOR-4],[p[0]+8,FLOOR-4],7);d.tube([p[0],FLOOR-4],p,6);d.cable([h,p,[stackX,FLOOR-14]]);d.pulley(p)};

/* ---------- constructeurs de poses ---------- */
/* corps gainé qui pivote autour des chevilles ; face=1 ventre vers le sol, -1 dos vers le sol */
const plank=(ankle,y,face=1)=>{const dy=ankle[1]-y,L=TH+SH+TORSO*.9,a=Math.asin(Math.max(-1,Math.min(1,dy/L)))/RAD;
 const ax=face>0?-a:180+a,hip=add(ankle,dir(ax,TH+SH));
 return {hip,lean:face*(90-a),thigh:ax+180,shin:ax+180}};
const pushup=(ankle,y0,y1,hx,extra)=>u=>({...plank(ankle,mix(y0,y1,u)),hand:[hx,264],...extra});
const bridge=(neck,a0,a1,foot,extra)=>u=>{const a=mix(a0,a1,u),hip=add(neck,dir(a,TORSO));
 return {hip,lean:a-90,foot,...extra}};
const stand={hipY:156,neckY:88,el:[33,130],hand:[37,165],knee:[17,210],foot:[20,263]};
const sitF={hipY:200,neckY:132,el:[38,172],hand:[40,204],knee:[24,214],foot:[30,263]};
const F=(base,o)=>({...base,...o});

/* ---------- bibliothèque des 47 exercices ---------- */
const GO={push:['Pousse','Expire'],pull:['Tire','Expire'],up:['Monte','Expire'],down:['Descends','Inspire'],curl:['Fléchis','Expire'],close:['Resserre','Expire'],open:['Écarte','Expire']};
const BK={ret:['Reviens en contrôlant','Inspire'],down:['Redescends en contrôlant','Inspire'],push:['Remonte en poussant','Expire'],pull:['Tire-toi vers le haut','Expire']};
const E={};
const def=(name,o)=>{E[name]={go:GO.push,back:BK.ret,trace:'hand',...o}};
const side=(a,b)=>({pose:tween(a,b)});
const front=(a,b)=>({front:true,pose:tween(a,b)});

/* Pectoraux */
def('Chest Press',{...side({hip:[170,202],lean:-8,hand:[186,152],foot:[233,262]},{hip:[170,202],lean:-8,hand:[232,148],foot:[233,262]}),
 main:['pecs'],sec:['triceps','delts'],tips:['Poignées à mi-poitrine : règle le siège avant de charger.','Omoplates serrées contre le dossier, coudes sans verrouiller.'],
 back:undefined,eq:(d,j,u)=>{d.stack(88,u);seat(d,j);lever(d,[262,80],j.hand);d.cable([[262,80],[88,70]])}});
def('Pompes',{pose:pushup([92,254],196,238,262),go:GO.down,back:BK.push,trace:'sh',main:['pecs'],sec:['triceps','delts','abs'],mirrorEffort:true,
 tips:['Un seul bloc de la tête aux talons : serre ventre et fessiers.','Coudes à environ 45° du buste, poitrine près du sol.'],eq:d=>d.mat()});
def('Incline Chest Press',{...side({hip:[168,204],lean:-30,hand:[166,140],foot:[232,262]},{hip:[168,204],lean:-30,hand:[192,100],foot:[232,262]}),
 main:['pecs'],sec:['delts','triceps'],tips:['Dossier incliné : pousse vers le haut et l’avant.','Garde les épaules basses, sans les enrouler en fin de poussée.'],
 eq:(d,j,u)=>{d.stack(82,u);seat(d,j);lever(d,[250,62],j.hand);d.cable([[250,62],[82,70]])}});
def('Pompes pieds surélevés',{pose:pushup([88,208],192,238,262),go:GO.down,back:BK.push,trace:'sh',main:['pecs'],sec:['delts','triceps','abs'],mirrorEffort:true,
 tips:['Chaise stable, calée contre un mur.','Ne laisse pas le bas du dos se creuser.'],eq:d=>{d.mat();d.bench(62,220,44)}});
def('Pec Deck (butterfly)',{...front(F(sitF,{el:[62,144],hand:[64,108]}),F(sitF,{el:[32,162],hand:[7,130]})),go:GO.close,trace:'hand',both:true,
 main:['pecs'],sec:['delts'],tips:['Coudes à hauteur de poitrine, dos collé au dossier.','Ouvre jusqu’à sentir un étirement, jamais de douleur à l’épaule.'],
 eq:(d,j)=>{frontSeat(d,j);d.tube([130,56],[270,56],9);for(const [s,h,e] of [[-1,j.hand2,j.el2],[1,j.hand,j.el]]){d.tube([200+s*62,56],[h[0],h[1]-14],6);d.pad([h[0],h[1]-12],[e[0],e[1]],8);d.bolt([200+s*62,56])}}});
def('Pompes mains larges',{pose:pushup([92,254],200,240,266),go:GO.down,back:BK.push,trace:'sh',main:['pecs'],sec:['delts','triceps'],mirrorEffort:true,inset:1.75,
 tips:['Mains nettement plus larges que les épaules.','Descends seulement tant que les épaules restent confortables.'],eq:d=>d.mat()});

/* Dos */
const pullSide=u=>({hip:pm([166,204],[166,204],u),lean:mix(-10,-14,u),hand:pm([186,76],[176,140],u),
 elbow:add(pm([170,108],[146,176],u),[Math.sin(Math.PI*u)*15,0]),foot:[230,262]});
const pullEq=(d,j,u)=>{if(j.front){frontSeat(d,j);d.tube([200,24],[200,40],7);d.pulley([200,40]);d.cable([[200,40],[200,j.hand[1]]]);d.tube([j.hand2[0]-12,j.hand[1]],[j.hand[0]+12,j.hand[1]],5,C.chrome);return}
 d.stack(85,u);seat(d,j,false);pulleyTo(d,j.hand,[198,40],85);d.tube([j.knee[0]-10,j.knee[1]+40],[j.knee[0]-6,j.knee[1]-15],6);d.pad([j.knee[0]-18,j.knee[1]-16],[j.knee[0]+2,j.knee[1]-16],10)};
def('Lat Pulldown (tirage vertical)',{...front(F(sitF,{el:[45,112],hand:[54,78]}),F(sitF,{el:[46,176],hand:[36,145]})),both:true,
 alt:{front:false,both:false,pose:pullSide},go:GO.pull,main:['lats'],sec:['biceps','traps','delts'],
 tips:['Tire les coudes vers les hanches, barre vers le haut de la poitrine.','Buste presque droit, sans élan.'],
 eq:pullEq,front2:(d,j)=>{d.grip(j.hand);if(j.front)d.grip(j.hand2)}});
def('Tirage avec sac à dos (buste penché)',{...side({hip:[166,166],lean:55,hand:[226,200],foot:[196,263]},{hip:[166,166],lean:55,hand:[196,164],foot:[196,263]}),
 go:GO.pull,main:['lats'],sec:['biceps','traps','lower'],tips:['Dos plat, genoux légèrement fléchis, regard vers le sol.','Coudes près du corps, serre les omoplates en haut.'],front2:(d,j)=>d.bag(j.hand)});
def('Seated Row (rowing assis)',{...side({hip:[136,218],lean:8,hand:[208,178],foot:[234,238]},{hip:[136,218],lean:-6,hand:[150,188],foot:[234,238]}),
 go:GO.pull,main:['lats','traps'],sec:['biceps','delts','lower'],tips:['Buste droit : ce sont les bras et les omoplates qui travaillent.','Poignée vers le bas du ventre, coudes le long du corps.'],
 eq:(d,j,u)=>{d.stack(330,u);d.bench(104,234,62);d.pad([248,216],[240,256],9);d.tube([244,240],[244,FLOOR-4],7);floorPulley(d,j.hand,[284,190],330)},front2:(d,j)=>d.grip(j.hand)});
def('Superman',{...side({hip:[180,256],lean:90,arm:2,fore:2,thigh:180,shin:180},{hip:[180,256],lean:70,arm:-20,fore:-18,thigh:194,shin:196,tilt:-8}),
 go:GO.up,back:BK.down,hold:.18,main:['lower','glutes'],sec:['delts','traps','hams'],tips:['Décolle bras et jambes de quelques centimètres, sans à-coup.','Regard vers le sol pour garder la nuque alignée.'],eq:d=>d.mat()});
def('Iso-Lateral Row',{...side({hip:[160,202],lean:8,hand:[240,146],foot:[224,262]},{hip:[160,202],lean:4,hand:[182,156],foot:[224,262]}),
 go:GO.pull,main:['lats'],sec:['biceps','traps','delts'],tips:['Poitrine calée contre l’appui du début à la fin.','Termine avec le coude près des côtes.'],
 eq:(d,j,u)=>{d.stack(85,u);seat(d,j,false);d.tube([207,190],[207,FLOOR-4],8);d.pad([188,140],[190,182],13);d.tube([188,162],[207,190],7);lever(d,[272,92],j.hand)},front2:(d,j)=>d.grip(j.hand)});
def('Rowing sous une table solide',{pose:u=>({...plank([288,258],mix(242,204,u),-1),hand:[124,172]}),go:BK.pull,back:BK.down,trace:'sh',main:['lats','traps'],sec:['biceps','abs'],
 tips:['Teste d’abord la table : elle doit être lourde et ne pas basculer.','Corps droit, amène la poitrine vers le plateau.'],
 eq:d=>{d.mat();d.box(62,160,94,9,'#5a4632');d.tube([70,168],[70,FLOOR-4],8,'#5a4632')}});

/* Jambes */
def('Leg Press',{...side({hip:[150,226],lean:-48,hand:[170,232],foot:[247,163]},{hip:[150,226],lean:-48,hand:[170,232],foot:[208,190]}),
 go:GO.down,back:BK.push,trace:'foot',mirrorEffort:true,main:['quads','glutes'],sec:['hams','calves'],tips:['Bas du dos collé au siège pendant toute la descente.','Pousse par les talons, genoux jamais verrouillés.'],
 eq:(d,j,u)=>{d.tube([60,FLOOR-4],[330,FLOOR-4],9);d.tube([196,FLOOR-4],[316,92],8);d.pad([104,184],[150,241],13);d.pad([132,244],[176,244],12);d.tube([150,250],[150,FLOOR-4],8);
  const f=j.foot;d.tube([f[0]+1,f[1]-26],[f[0]+27,f[1]+14],11,'#546a80');d.disc([f[0]+24,f[1]-14],15,C.steelD);d.disc([f[0]+24,f[1]-14],10,'#4a5b6e')}});
def('Squats',{...side({hip:[190,158],lean:4,arm:20,fore:0,foot:[199,263]},{hip:[158,208],lean:36,arm:0,fore:-4,foot:[199,263]}),
 alt:front(F(stand,{el:[30,126],hand:[14,122]}),{hipY:206,neckY:142,el:[32,176],hand:[10,170],knee:[44,214],foot:[30,263]}),
 go:GO.down,back:BK.push,trace:'hip',mirrorEffort:true,main:['quads','glutes'],sec:['hams','abs','lower'],tips:['Pieds largeur d’épaules, talons au sol.','Genoux dans l’axe des orteils, dos droit.'],eq:()=>{}});
def('Hack Squat',{...side({hip:[170,166],lean:-26,hand:[164,112],foot:[220,257]},{hip:[146,210],lean:-26,hand:[140,154],foot:[220,257]}),
 go:GO.down,back:BK.push,trace:'hip',mirrorEffort:true,main:['quads'],sec:['glutes','calves'],tips:['Dos et épaules plaqués contre le chariot.','Descends jusqu’où le bas du dos reste en appui.'],
 eq:(d,j)=>{d.tube([74,FLOOR-4],[290,FLOOR-4],9);d.tube([70,FLOOR-8],[158,50],8);const n=dir(j.lean+180,22);d.pad(add(j.hip,n),add(j.neck,n),14);d.bolt(add(j.sh,dir(j.lean+180,33)),9);d.tube([198,FLOOR-6],[250,248],10,'#546a80')}});
def('Fentes avant',{...side({hip:[190,159],lean:2,hand:[194,166],foot:[194,263],foot2:[188,263]},{hip:[192,209],lean:6,hand:[198,214],foot:[250,263],foot2:[138,258]}),
 go:['Avance et descends','Inspire'],back:BK.push,trace:'hip',mirrorEffort:true,main:['quads','glutes'],sec:['hams','calves','abs'],tips:['Grand pas, genou arrière vers le sol sans le taper.','Buste droit ; alterne les deux jambes.'],eq:d=>d.mat()});
def('Leg extension',{...side({hip:[170,200],lean:-14,hand:[178,214],knee:[226,201],shin:94},{hip:[170,200],lean:-14,hand:[178,214],knee:[226,201],shin:6}),
 go:['Tends les jambes','Expire'],back:BK.down,trace:'foot',main:['quads'],sec:[],tips:['Axe de la machine aligné avec tes genoux.','Marque un temps en haut, redescends lentement.'],
 eq:(d,j,u)=>{d.stack(85,u);seat(d,j)},front2:(d,j)=>{d.tube(j.knee,j.foot.map((v,i)=>v+[10,6][i]),5);d.bolt(j.knee,6);d.disc(add(j.foot,dir(mix(4,-84,(94-Math.atan2(j.foot[1]-j.knee[1],j.foot[0]-j.knee[0])/RAD)/88),9)),8,C.pad)}});
def('Squats bulgares (chaise)',{...side({hip:[193,164],lean:6,hand:[197,170],foot:[234,263],foot2:[132,214]},{hip:[182,210],lean:14,hand:[190,214],foot:[234,263],foot2:[132,214]}),
 go:GO.down,back:BK.push,trace:'hip',mirrorEffort:true,main:['quads','glutes'],sec:['hams','abs'],tips:['Dessus du pied arrière posé sur une chaise stable.','Le poids reste sur le talon avant ; fais les deux côtés.'],eq:d=>{d.mat();chair(d,86,224,50)}});
def('Leg curl',{...side({hip:[170,200],lean:-14,hand:[178,214],knee:[226,201],shin:8},{hip:[170,200],lean:-14,hand:[178,214],knee:[226,201],shin:112}),
 go:GO.curl,back:['Reviens jambes tendues','Inspire'],trace:'foot',main:['hams'],sec:['calves'],tips:['Bloque les cuisses sous le boudin, dos au dossier.','Ramène les talons sous le siège sans décoller les hanches.'],
 eq:(d,j,u)=>{d.stack(85,u);seat(d,j);d.pad([204,184],[228,184],10)},front2:(d,j)=>{d.bolt(j.knee,6);const g=Math.atan2(j.foot[1]-j.knee[1],j.foot[0]-j.knee[0])/RAD;d.disc(add(j.foot,dir(g+90,9)),8,C.pad)}});
def('Pont fessier',{pose:bridge([112,256],0,-30,[226,263],{hand:[172,263]}),go:GO.up,back:BK.down,trace:'hip',main:['glutes'],sec:['hams','abs'],
 tips:['Pieds à plat, près des fessiers.','En haut, aligne épaules, hanches et genoux sans cambrer.'],eq:d=>d.mat()});
def('Pont fessier une jambe',{pose:u=>{const o=bridge([112,256],0,-30,[226,263],{hand:[172,263]})(u);o.thigh2=mix(-34,-36,u);o.shin2=o.thigh2;return o},go:GO.up,back:BK.down,trace:'hip',
 main:['glutes'],sec:['hams','abs'],tips:['Bassin bien horizontal pendant la montée.','Même nombre de répétitions de chaque côté.'],eq:d=>d.mat()});
def('Glute Drive (hip thrust machine)',{pose:bridge([122,196],46,0,[238,263],{hand:[186,214]}),go:GO.up,back:BK.down,trace:'hip',main:['glutes'],sec:['hams','quads'],
 tips:['Haut du dos sur l’appui, menton légèrement rentré.','Serre les fessiers en haut, sans creuser le dos.'],
 eq:d=>{d.tube([70,FLOOR-4],[300,FLOOR-4],9);d.tube([96,214],[96,FLOOR-4],10);d.pad([86,202],[122,214],15)},
 front2:(d,j)=>{d.pad([j.hip[0]-2,j.hip[1]-17],[j.hip[0]+16,j.hip[1]-14],12);d.tube([j.hip[0]+6,j.hip[1]-14],[300,FLOOR-8],5)}});
def('Hip thrust sur canapé',{pose:bridge([124,200],44,0,[238,263],{hand:[186,218]}),go:GO.up,back:BK.down,trace:'hip',main:['glutes'],sec:['hams','quads'],
 tips:['Canapé calé pour qu’il ne recule pas.','Pousse dans les talons et marque un temps en haut.'],eq:d=>{d.mat();d.box(56,208,66,62,'#384a63');d.box(46,168,26,102,'#30405a')}});
def('Abductor (machine à abducteurs)',{...front(F(sitF,{el:[38,170],hand:[38,198],knee:[13,216],foot:[17,262]}),F(sitF,{el:[38,170],hand:[38,198],knee:[56,212],foot:[62,262]})),
 go:GO.open,trace:'knee',both:true,main:['abductors','glutes'],sec:[],tips:['Dos au dossier, mains sur les poignées.','Écarte sans élan, retiens le retour.'],
 eq:(d,j)=>{frontSeat(d,j);for(const h of [j.hand,j.hand2])d.grip(h)},front2:(d,j)=>{for(const [k,s] of [[j.knee,1],[j.knee2,-1]])d.pad([k[0]+s*11,k[1]-14],[k[0]+s*11,k[1]+14],10)}});

/* Épaules */
def('Shoulder Press',{...side({hip:[176,202],lean:-6,hand:[188,134],foot:[239,262]},{hip:[176,202],lean:-6,hand:[182,69],foot:[239,262]}),
 alt:front(F(sitF,{el:[56,156],hand:[58,120]}),F(sitF,{el:[40,104],hand:[27,72]})),
 go:GO.push,back:BK.down,main:['delts'],sec:['triceps','traps'],tips:['Poignées au départ à hauteur d’oreilles ou d’épaules.','Bas du dos contre le dossier, sans verrouiller les coudes.'],
 eq:(d,j,u)=>{if(j.front){frontSeat(d,j);for(const [s,h] of [[-1,j.hand2],[1,j.hand]]){d.tube([200+s*46,48],h,7);d.bolt([200+s*46,48])}d.tube([154,48],[246,48],9);return}
  d.stack(85,u);seat(d,j);lever(d,[110,92],j.hand,true);d.cable([[110,92],[85,70]])},front2:(d,j)=>{d.grip(j.hand);if(j.front)d.grip(j.hand2)}});
def('Pompes piquées',{pose:u=>({hip:pm([178,166],[188,172],u),lean:mix(134,147,u),foot:[120,261],ks:-1,hand:[262,264],tilt:mix(0,-16,u)}),go:GO.down,back:BK.push,trace:'sh',mirrorEffort:true,
 main:['delts'],sec:['triceps','traps'],tips:['Hanches hautes : ton corps forme un V inversé.','Descends la tête entre et un peu devant les mains, avec contrôle.'],eq:d=>d.mat()});
def('Lateral Raise (machine)',{...front(F(sitF,{el:[34,176],hand:[36,208]}),F(sitF,{el:[63,140],hand:[97,141]})),go:GO.up,back:BK.down,both:true,main:['delts'],sec:['traps'],
 tips:['Monte jusqu’à hauteur d’épaules, pas plus haut.','Garde les épaules loin des oreilles.'],eq:(d,j)=>frontSeat(d,j),
 front2:(d,j)=>{for(const [e,s] of [[j.el,1],[j.el2,-1]]){d.tube([200+s*40,152],e,5);d.bolt([200+s*40,152],6);d.disc(e,8,C.pad)}}});
def('Élévations latérales (bouteilles)',{...front(F(stand,{el:[33,132],hand:[36,167]}),F(stand,{el:[63,96],hand:[98,97]})),go:GO.up,back:BK.down,both:true,main:['delts'],sec:['traps'],
 tips:['Coudes souples, monte jusqu’à l’horizontale.','Sans balancer le buste.'],eq:()=>{},front2:(d,j)=>{d.bottle(j.hand);d.bottle(j.hand2)}});
def('Reverse Pec Deck (arrière d’épaule)',{...front(F(sitF,{el:[32,154],hand:[9,148]}),F(sitF,{el:[63,141],hand:[97,139]})),go:GO.open,both:true,main:['delts'],sec:['traps','lats'],
 tips:['Vue de dos : poitrine contre l’appui, bras presque tendus.','Ouvre en arc de cercle sans hausser les épaules.'],
 eq:(d,j)=>{d.tube([140,FLOOR-4],[260,FLOOR-4],9);d.tube([200,FLOOR-4],[200,60],10);d.pad([176,215],[224,215]);d.tube([150,64],[250,64],9)},
 front2:(d,j)=>{for(const [h,s] of [[j.hand,1],[j.hand2,-1]]){d.tube([200+s*50,64],h,5);d.bolt([200+s*50,64]);d.grip(h)}}});
const ytw=[{el:[52,72],hand:[76,44]},{el:[63,97],hand:[99,97]},{el:[53,118],hand:[64,84]}];
def('Y-T-W au sol',{front:true,top:true,cycle:9,pose:(u,t)=>{const k=t*3,i=Math.floor(k)%3,f=k%1,a=ytw[i],b=ytw[(i+1)%3],s=f<.65?0:(f-.65)/.35;
  return F(stand,{el:pm(a.el,b.el,s),hand:pm(a.hand,b.hand,s),knee:[14,210],foot:[15,262]})},
 label:t=>[['Forme un Y','Expire'],['Forme un T','Respire'],['Forme un W','Respire']][Math.floor(t*3)%3],main:['delts','traps'],sec:['lats'],
 tips:['Vue de dessus : allongé sur le ventre, front près du sol.','Pouces vers le plafond, petits mouvements contrôlés.'],eq:d=>{d.x.fillStyle='#1c3432';d.x.fillRect(80,28,240,250)}});

/* Biceps */
def('Biceps Curl (machine)',{...side({hip:[166,204],lean:12,elbow:[205,172],fore:18,foot:[230,262]},{hip:[166,204],lean:12,elbow:[205,172],fore:-108,foot:[230,262]}),
 go:GO.curl,back:BK.down,main:['biceps'],sec:['forearms'],tips:['Coudes posés et alignés avec l’axe de la machine.','Tends presque entièrement le bras en bas.'],
 eq:(d,j,u)=>{d.stack(85,u);seat(d,j,false);d.pad([188,167],[220,191],12);d.tube([208,188],[208,FLOOR-4],9)},front2:(d,j)=>{d.tube(j.el,j.hand,4);d.bolt(j.el,6);d.grip(j.hand)}});
def('Curl avec sac à dos',{...side({hip:[190,158],lean:1,arm:86,fore:74,foot:[196,263]},{hip:[190,158],lean:-1,arm:92,fore:-46,foot:[196,263]}),go:GO.curl,back:BK.down,main:['biceps'],sec:['forearms','abs'],
 tips:['Tiens le sac par la poignée, coudes collés au corps.','Aucun élan avec le dos.'],eq:d=>d.mat(),front2:(d,j)=>d.bag(j.hand)});
def('Curl à la poulie basse',{...side({hip:[170,158],lean:0,arm:86,fore:60,foot:[176,263]},{hip:[170,158],lean:0,arm:90,fore:-52,foot:[176,263]}),go:GO.curl,back:BK.down,main:['biceps'],sec:['forearms'],
 tips:['Debout face à la poulie, coudes fixes le long du corps.','Redescends lentement, le câble reste tendu.'],eq:(d,j,u)=>{d.stack(312,u);floorPulley(d,j.hand,[262,250],312)},front2:(d,j)=>d.grip(j.hand)});
def('Curl marteau (bouteilles)',{...side({hip:[190,158],lean:0,arm:88,fore:82,foot:[196,263]},{hip:[190,158],lean:0,arm:92,fore:-50,foot:[196,263]}),go:GO.curl,back:BK.down,main:['biceps','forearms'],sec:[],
 tips:['Pouces vers le haut du début à la fin.','Coudes immobiles contre les côtes.'],eq:d=>d.mat(),front2:(d,j)=>d.bottle(j.hand)});

/* Triceps */
def('Triceps Extension (machine)',{...side({hip:[166,204],lean:8,elbow:[206,166],fore:-96,foot:[230,262]},{hip:[166,204],lean:8,elbow:[206,166],fore:22,foot:[230,262]}),
 go:['Tends les bras','Expire'],main:['triceps'],sec:[],tips:['Coudes calés sur le pupitre, ils ne bougent pas.','Tends sans claquer, reviens lentement.'],
 eq:(d,j,u)=>{d.stack(85,u);seat(d,j);d.pad([192,168],[222,182],11);d.tube([210,180],[210,FLOOR-4],9)},front2:(d,j)=>{d.tube(j.el,j.hand,4);d.bolt(j.el,6);d.grip(j.hand)}});
def('Dips sur chaise',{...side({hip:[170,204],lean:-4,hand:[150,213],foot:[262,261],tilt:4},{hip:[170,236],lean:-4,hand:[150,213],foot:[262,261],tilt:4}),
 go:GO.down,back:BK.push,trace:'sh',mirrorEffort:true,main:['triceps'],sec:['delts','pecs'],tips:['Chaise calée contre un mur, mains au bord.','Fesses près de la chaise, coudes vers l’arrière.'],eq:d=>{d.mat();chair(d,108,219,48)}});
def('Assisted Dip (dips assistés)',{...side({hip:[182,162],lean:8,hand:[192,168],knee:[190,218],shin:178},{hip:[178,192],lean:14,hand:[192,168],knee:[186,248],shin:178}),
 go:GO.down,back:BK.push,trace:'sh',mirrorEffort:true,main:['triceps','pecs'],sec:['delts'],tips:['Plus la charge d’assistance est lourde, plus c’est facile.','Épaules basses ; arrête la descente avant toute gêne.'],
 eq:(d,j,u)=>{d.stack(85,1-u);d.tube([232,FLOOR-4],[232,168],9);d.tube([172,170],[232,170],6,C.chrome);d.pad([j.knee[0]-42,j.knee[1]+13],[j.knee[0]+6,j.knee[1]+13],11);d.tube([j.knee[0]-20,j.knee[1]+18],[232,j.knee[1]+18],6);d.cable([[232,80],[85,70]])},front2:(d,j)=>d.grip(j.hand)});
def('Pompes serrées',{pose:pushup([92,254],196,238,258),go:GO.down,back:BK.push,trace:'sh',mirrorEffort:true,main:['triceps'],sec:['pecs','delts','abs'],inset:.65,
 tips:['Mains sous la poitrine, à peine moins larges que les épaules.','Coudes le long du corps.'],eq:d=>d.mat()});

/* Abdominaux */
def('Gainage',{pose:u=>({...plank([92,254],mix(229,227,u)),elbow:[260,262],hand:[296,262]}),iso:true,trace:null,main:['abs'],sec:['delts','glutes','quads','lower'],
 tips:['Coudes sous les épaules, tête dans l’alignement.','Serre abdos et fessiers et respire sans bloquer.'],eq:d=>d.mat()});
def('Abdominal Crunch (machine)',{...side({hip:[170,204],lean:-8,hand:'head',foot:[232,262]},{hip:[170,204],lean:36,hand:'head',foot:[232,262],tilt:10}),
 go:['Enroule le buste','Expire'],trace:'head',main:['abs'],sec:[],tips:['Enroule la colonne : rapproche les côtes du bassin.','Les bras guident, ils ne tirent pas.'],
 eq:(d,j,u)=>{d.stack(85,u);seat(d,j,false);d.pad([148,150],[146,208],12);lever(d,[170,204],j.hand,false)},front2:(d,j)=>d.grip(j.hand)});
def('Crunchs',{pose:u=>({hip:[206,256],lean:mix(-90,-58,u),hand:'head',es:-1,foot:[258,263],tilt:mix(0,14,u)}),go:['Enroule le buste','Expire'],back:BK.down,trace:'head',main:['abs'],sec:[],
 tips:['Bas du dos au sol, seules les épaules décollent.','Ne tire pas sur la nuque.'],eq:d=>d.mat()});
def('Relevés de genoux (chaise romaine)',{...side({hip:[168,176],lean:1,elbow:[170,148],fore:0,thigh:88,shin:92},{hip:[170,174],lean:-6,elbow:[170,148],fore:0,thigh:-14,shin:94}),
 go:['Monte les genoux','Expire'],back:BK.down,trace:'knee',main:['abs'],sec:['quads','forearms'],tips:['Avant-bras sur les appuis, épaules basses.','Enroule le bassin en haut, sans balancer.'],
 eq:d=>{d.tube([110,FLOOR-4],[250,FLOOR-4],9);d.tube([132,FLOOR-4],[132,58],10);d.pad([146,98],[146,172],13);d.tube([132,154],[200,154],7)},front2:(d,j)=>{d.pad([164,156],[194,156],9);d.grip(j.hand)}});
def('Relevés de jambes au sol',{...side({hip:[194,256],lean:-90,hand:[198,263],thigh:-6,shin:-6},{hip:[194,254],lean:-90,hand:[198,263],thigh:-84,shin:-84}),
 go:['Monte les jambes','Expire'],back:BK.down,trace:'foot',main:['abs'],sec:['quads'],tips:['Plaque le bas du dos au sol.','Arrête la descente avant que le dos se creuse, ou plie les genoux.'],eq:d=>d.mat()});

/* Cardio */
def('Rameur ou elliptique',{pose:tween({hip:[190,232],lean:24,hand:[274,198],foot:[232,238]},{hip:[136,232],lean:-18,hand:[144,200],foot:[232,238]}),
 go:['Pousse puis tire','Expire'],back:['Bras, buste, puis jambes','Inspire'],trace:'hand',main:['quads','lats'],sec:['glutes','hams','biceps','abs'],
 tips:['Pousse d’abord avec les jambes, les bras finissent.','Dos droit à l’aller comme au retour.'],
 eq:(d,j)=>{d.tube([70,252],[300,252],8);d.tube([84,252],[84,FLOOR-2],7);d.tube([292,252],[292,FLOOR-2],7);d.disc([308,214],30,C.steelD);d.disc([308,214],25,'#33485b');d.bolt([308,214]);d.cable([j.hand,[292,204]]);d.pad([j.hip[0]-12,246],[j.hip[0]+10,246],9);d.pad([240,222],[234,252],8)},front2:(d,j)=>d.grip(j.hand)});
def('Jumping jacks',{...front(F(stand,{el:[33,130],hand:[36,165],foot:[11,263],knee:[12,210]}),F(stand,{el:[46,66],hand:[20,32],knee:[34,209],foot:[54,260]})),
 go:['Saute et ouvre','Respire'],back:['Referme','Respire'],both:true,fast:.55,trace:null,main:['delts','calves','abductors'],sec:['quads','glutes'],tips:['Atterris souplement sur l’avant du pied.','Genoux légèrement fléchis.'],eq:d=>d.mat(90,310)});
def('Tapis de course incliné',{cycle:1.5,pose:(u,t)=>{const a=t*2*Math.PI,belt=x=>250-(x-190)*.17,f=p=>{const x=196+34*Math.cos(p);return [x,belt(x)-7-Math.max(0,-Math.sin(p))*15]};
  return {hip:[190,145-Math.abs(Math.sin(a))*3],lean:10,foot:f(a),foot2:f(a+Math.PI),arm:90+30*Math.cos(a),fore:45+30*Math.cos(a),arm2:90-30*Math.cos(a),fore2:45-30*Math.cos(a)}},
 label:()=>['Marche active','Respire régulièrement'],trace:null,main:['glutes','calves'],sec:['quads','hams'],tips:['Buste droit, sans t’accrocher aux poignées.','Choisis une pente qui te laisse parler en phrases courtes.'],
 eq:d=>{d.tube([112,267],[282,238],13);d.line([[118,261],[278,233]],C.acc,1.5,[8,8]);d.tube([272,240],[290,148],7);d.tube([290,148],[256,142],6);d.tube([130,264],[130,FLOOR],7)}});
def('Mountain climbers',{cycle:1.1,pose:(u,t)=>{const a=t*2*Math.PI,k=v=>[92+Math.max(0,v)*96,254-Math.max(0,v)*6];
  return {...plank([92,254],196),thigh:null,shin:null,foot:k(Math.sin(a)),foot2:k(-Math.sin(a)),hand:[262,264]}},
 label:()=>['Alterne les genoux','Respire'],trace:null,main:['abs','quads'],sec:['delts','triceps','glutes'],tips:['Mains sous les épaules, hanches basses et stables.','Accélère seulement si le bassin ne bouge pas.'],eq:d=>d.mat()});

/* points des machines à garder dans le cadre */
const STACK=[60,66];
const EXTRA={'Chest Press':[STACK,[264,72]],'Incline Chest Press':[[56,66],[252,54]],'Lat Pulldown (tirage vertical)':[[200,22]],
 'Seated Row (rowing assis)':[[358,66]],'Iso-Lateral Row':[STACK,[274,84]],'Leg Press':[[60,270],[330,86]],'Hack Squat':[[62,270],[290,46]],
 'Leg extension':[STACK],'Leg curl':[STACK],'Shoulder Press':[STACK,[110,84]],'Pec Deck (butterfly)':[[128,48],[272,48]],
 'Reverse Pec Deck (arrière d’épaule)':[[146,56],[254,56]],'Biceps Curl (machine)':[STACK],'Triceps Extension (machine)':[STACK],
 'Abdominal Crunch (machine)':[STACK],'Curl à la poulie basse':[[338,66]],'Assisted Dip (dips assistés)':[STACK],
 'Rameur ou elliptique':[[340,214],[66,270]],'Tapis de course incliné':[[298,136],[106,270]],'Rowing sous une table solide':[[60,158]],
 'Relevés de genoux (chaise romaine)':[[108,56]],'Glute Drive (hip thrust machine)':[[68,270],[304,270]],'Hip thrust sur canapé':[[44,168]],
 'Y-T-W au sol':[[80,30],[320,262]],'Pompes mains larges':[[200,120]],'Pompes serrées':[[200,120]]};
for(const n in EXTRA)E[n].extra=EXTRA[n];
E['Lat Pulldown (tirage vertical)'].altExtra=[STACK,[200,28]];
E['Shoulder Press'].altExtra=[[146,40],[254,40]];
const MUSCLE={pecs:'Pectoraux',lats:'Grand dorsal',traps:'Trapèzes',lower:'Lombaires',delts:'Épaules',biceps:'Biceps',triceps:'Triceps',forearms:'Avant-bras',abs:'Abdominaux',glutes:'Fessiers',quads:'Quadriceps',hams:'Ischio-jambiers',calves:'Mollets',abductors:'Abducteurs'};
/* nom inconnu (programme importé) : aucune animation plutôt qu'un mouvement faux */
const find=name=>E[name]||E[Object.keys(E).find(k=>k.toLowerCase()===String(name).trim().toLowerCase())]||null;

/* ---------- temps d'une répétition ---------- */
const ease=t=>.5-.5*Math.cos(Math.PI*t);
function phaseOf(x,t){
 if(x.cycle){const [l,b]=x.label(t);return {u:.6,eff:.8,label:l,breath:b,kind:0}}
 if(x.iso){const u=ease(t<.5?t*2:2-t*2);return {u,eff:.85+.15*u,label:'Tiens la position',breath:t<.5?'Inspire':'Expire',kind:1}}
 const h=x.hold||.1,go=.38,back=1-go-h-.06;
 let u,k;
 if(t<go){u=ease(t/go);k=0}else if(t<go+h){u=1;k=1}else if(t<go+h+back){u=1-ease((t-go-h)/back);k=2}else{u=0;k=3}
 const [label,breath]=k===0?x.go:k===1?['Marque l’arrêt','Reste gainé']:k===2?x.back:['Prépare la suivante','Respire'];
 const eff=x.mirrorEffort?(k===2?.65+.35*u:.4+.5*u):.4+.6*u;
 return {u,eff,label,breath,kind:k};
}
const heatFor=(x,eff)=>{const h={};(x.sec||[]).forEach(m=>h[m]=[C.sec,eff*.55]);(x.main||[]).forEach(m=>h[m]=[C.main,eff]);return h};
const joints=(x,u,t)=>{const p=x.pose(u,t);return x.front?frontJoints(p):sideJoints(p)};

/* cadrage : boîte englobant le mouvement complet */
function bounds(x,thumb){
 let a=1e9,b=1e9,c=-1e9,d=-1e9;
 for(let i=0;i<=8;i++){const j=joints(x,i/8,i/9);
  for(const k of ['head','hand','hand2','el','foot','foot2','knee','knee2','hip','sh']){const p=j[k];if(!p)continue;a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}}
 if(!thumb)for(const p of x.extra||[]){a=Math.min(a,p[0]+30);b=Math.min(b,p[1]+30);c=Math.max(c,p[0]-30);d=Math.max(d,p[1])}
 const m=thumb?20:34;return [a-m,b-m-(thumb?0:6),c+m,Math.max(d+14,thumb?d+14:FLOOR+10)];
}
function scene(ctx,x,j,u,heat,guides,box){
 const d=painter(ctx);
 x.eq&&x.eq(d,j,u);
 if(guides&&x.trace){
  const keys=x.both?[x.trace,x.trace+'2']:[x.trace];
  for(const key of keys){const pts=[];for(let i=0;i<=20;i++){const p=joints(x,i/20,0)[key];pts.push(p)}
   const a=pts[0],b=pts[20];if(Math.hypot(b[0]-a[0],b[1]-a[1])<6)continue;
   d.line(pts,'rgba(200,255,67,.6)',2,[4,5]);d.disc(a,3,'rgba(200,255,67,.6)');
   const q=pts[17],g=Math.atan2(b[1]-q[1],b[0]-q[0])/RAD;d.poly([add(b,dir(g,6)),add(b,dir(g+140,6)),add(b,dir(g-140,6))],C.acc)}
 }
 (x.front?drawFront:drawSide)(d,j,heat);
 x.front2&&x.front2(d,j,u);
}
function inset(ctx,ratio,W){
 ctx.save();ctx.translate(W-78,8);ctx.fillStyle='rgba(8,13,18,.82)';ctx.fillRect(0,0,70,52);
 const d=painter(ctx);d.line([[22,26],[48,26]],C.shirt,9);d.disc([35,17],6,C.skin);
 for(const s of [-1,1]){const h=[35+s*13*ratio,36];d.line([[35+s*13,26],h],C.skin,4);d.disc(h,4,C.acc)}
 ctx.fillStyle='#b7c4ca';ctx.font='700 7px system-ui';ctx.textAlign='center';ctx.fillText(ratio>1?'MAINS LARGES':'MAINS SERRÉES',35,48);ctx.restore();
}
function fit(ctx,box,W,H){
 const [a,b,c,d]=box,s=Math.min(W/(c-a),H/(d-b));
 ctx.translate((W-(c-a)*s)/2-a*s,(H-(d-b)*s)/2-b*s);ctx.scale(s,s);
}
function render(canvas,x,t,{guides=true,thumb=false,u:fixed}={}){
 const W=canvas.clientWidth||320,H=canvas.clientHeight||240,dpr=Math.min(window.devicePixelRatio||1,2.5);
 if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
 const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 const ph=phaseOf(x,t);if(fixed!=null)ph.u=fixed;
 const box=x._box?.[thumb]||((x._box||(x._box={}))[thumb]=bounds(x,thumb));
 ctx.save();fit(ctx,box,W,H);
 if(!thumb&&!x.top){ctx.strokeStyle='rgba(148,175,196,.09)';ctx.lineWidth=1;
  for(let g=-200;g<=600;g+=32){ctx.beginPath();ctx.moveTo(g,-200);ctx.lineTo(g,FLOOR);ctx.stroke()}
  for(let g=FLOOR-32;g>-200;g-=32){ctx.beginPath();ctx.moveTo(-200,g);ctx.lineTo(600,g);ctx.stroke()}
  ctx.fillStyle='#0b1117';ctx.fillRect(-300,FLOOR,1000,300);ctx.fillStyle='#2b3a46';ctx.fillRect(-300,FLOOR,1000,1.5)}
 scene(ctx,x,joints(x,ph.u,t),ph.u,thumb?heatFor({main:x.main},1):heatFor(x,ph.eff),guides&&!thumb,box);
 ctx.restore();
 if(x.inset&&!thumb)inset(ctx,x.inset,W);
 return ph;
}

/* ---------- composant affiché dans la séance ---------- */
let raf=0;
function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function html(name){
 const x=find(name);
 if(!x)return '<div class="anim anim-none">Pas d’animation pour cet exercice.</div>';
 const chips=(l,c)=>(l||[]).map(m=>`<span class="chip ${c}">${MUSCLE[m]}</span>`).join('');
 return `<div class="anim" data-anim="${esc(name)}">
 <div class="anim-stage"><canvas role="img" aria-label="Animation du mouvement : ${esc(name)}"></canvas>
  <div class="anim-hud"><span class="anim-phase"></span><span class="anim-breath"></span></div></div>
 <div class="anim-track"><i></i></div>
 <div class="anim-ctrl"><button data-a="play"></button><button data-a="slow" aria-pressed="false">Ralenti</button><button data-a="guide" aria-pressed="true">Trajectoire</button>${x.alt?'<button data-a="view"></button>':''}</div>
 <div class="anim-muscles">${chips(x.main,'m1')}${chips(x.sec,'m2')}</div>
 <ul class="anim-tips">${x.tips.map(s=>`<li>${s}</li>`).join('')}</ul></div>`;
}
function mount(root){
 stop();
 const el=root.querySelector('[data-anim]');if(!el)return;
 const base=find(el.dataset.anim),canvas=el.querySelector('canvas');
 const q=s=>el.querySelector(s),phase=q('.anim-phase'),breath=q('.anim-breath'),track=q('.anim-track i');
 let playing=!matchMedia('(prefers-reduced-motion:reduce)').matches,speed=1,guides=true,alt=false,t=playing?0:.42,last=performance.now();
 let altX=null;
 const cur=()=>alt?altX||(altX={...base,...base.alt,_box:null,extra:base.altExtra,trace:base.alt.trace===undefined?'hand':base.alt.trace,both:base.alt.both??true}):base;
 const paint=()=>{
  const x=cur(),ph=render(canvas,x,t,{guides});
  if(phase.textContent!==ph.label)phase.textContent=ph.label;
  if(breath.textContent!==ph.breath)breath.textContent=ph.breath;
  phase.dataset.k=ph.kind;track.style.width=t*100+'%';
 };
 const labels=()=>{q('[data-a=play]').textContent=playing?'❚❚ Pause':'▶ Lecture';const v=q('[data-a=view]');if(v)v.textContent=cur().front?'Voir de profil':'Voir de face'};
 el.querySelector('.anim-ctrl').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
  if(a==='play')playing=!playing;
  if(a==='slow'){speed=speed===1?.5:1;b.setAttribute('aria-pressed',speed<1)}
  if(a==='guide'){guides=!guides;b.setAttribute('aria-pressed',guides)}
  if(a==='view')alt=!alt;
  labels();paint();
 };
 const loop=now=>{
  if(!canvas.isConnected){raf=0;return}
  const dt=Math.min((now-last)/1000,.1);last=now;
  if(playing){const x=cur(),dur=x.cycle||(x.iso?5:x.fast?x.fast*2.4:4.2);t=(t+dt*speed/dur)%1}
  paint();raf=requestAnimationFrame(loop);
 };
 labels();paint();raf=requestAnimationFrame(loop);
}
/* vignettes fixes de la liste du programme */
function thumbs(root){
 root.querySelectorAll('canvas[data-thumb]').forEach(c=>{const x=find(c.dataset.thumb);if(x)render(c,x,0,{thumb:true,u:x.iso?0:.7})});
}
const thumb=name=>`<canvas class="anim-thumb" data-thumb="${esc(name)}" aria-hidden="true"></canvas>`;

return {html,mount,stop,thumb,thumbs,render,names:Object.keys(E),get:find};
})();
