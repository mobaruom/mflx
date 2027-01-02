/* Détecteur de pompes — logique pure (sans DOM), à partir des 33 points MediaPipe.
   update(points, points3D, largeur, hauteur, temps en ms) -> {rep, msg, angle, progress, calibrated} */
'use strict';
const Pompes=(()=>{
const ARM={L:[11,13,15],R:[12,14,16]}, LINE={L:[11,23,27,25],R:[12,24,28,26]}; // épaule, hanche, cheville, genou
const DEFAUT={up:155,down:95};
const VIS_ARM=.6, VIS_LINE=.5;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const angle3=(a,b,c)=>{
 const u=[a.x-b.x,a.y-b.y,(a.z||0)-(b.z||0)],v=[c.x-b.x,c.y-b.y,(c.z||0)-(b.z||0)];
 const n=Math.hypot(...u)*Math.hypot(...v)||1;
 return Math.acos(clamp((u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/n,-1,1))*180/Math.PI;
};
const vis=(lm,ids)=>Math.min(...ids.map(i=>lm[i].visibility??0));

function create({calib=null,onCalib=()=>{}}={}){
 let th=calib&&calib.up>calib.down?{...calib}:null;
 let state='ready',hist=[],smooth=null,side=null,lostSince=null,start=0,peak=0,frames=0,badLow=0,badHigh=0,note='',noteUntil=0;
 const cal={max:0,min:180,phase:'top',n:0,lows:[],highs:[]};
 const reset=()=>{state='ready';hist=[];smooth=null;frames=badLow=badHigh=0;cal.phase='top';cal.max=0;cal.min=180};
 const say=(m,now,ms=1600)=>{note=m;noteUntil=now+ms};

 function update(lm,world,w,h,now){
  const out=(msg,extra={})=>({rep:false,msg,calibrated:!!th,progress:cal.n,...extra});
  const lost=msg=>{lostSince??=now;if(now-lostSince>900)reset();return out(msg)};
  if(!lm)return lost('Je ne te vois pas');
  // points en pixels : sans cela, le format de l'image déforme tous les angles
  const px=lm.map(p=>({x:p.x*w,y:p.y*h,z:(p.z||0)*w,visibility:p.visibility}));
  const P=world&&world.length?world:px;

  /* bras : les deux si bien visibles, moyenne pondérée par la visibilité */
  const arms=Object.entries(ARM).map(([k,ids])=>({k,v:vis(lm,ids),a:angle3(...ids.map(i=>P[i]))}));
  const good=arms.filter(a=>a.v>=VIS_ARM);
  if(!good.length)return lost('Montre au moins un bras en entier');
  const total=good.reduce((s,a)=>s+a.v**2,0);
  const raw=good.reduce((s,a)=>s+a.a*a.v**2,0)/total;
  const asym=good.length===2?Math.abs(good[0].a-good[1].a):0;

  /* corps : côté le mieux vu, sans changer de côté pour un écart minime ; genou si pieds cachés */
  const score=k=>vis(lm,[LINE[k][0],LINE[k][1]])+Math.max(lm[LINE[k][2]].visibility,lm[LINE[k][3]].visibility);
  const other=side==='L'?'R':'L';
  if(!side)side=score('L')>=score('R')?'L':'R';else if(score(other)>score(side)+.25)side=other;
  const [sh,hp,an,kn]=LINE[side];
  const end=lm[an].visibility>=VIS_LINE?an:lm[kn].visibility>=VIS_LINE?kn:null;
  if(end===null||vis(lm,[sh,hp])<VIS_LINE)return lost('Recule : je dois voir épaules, hanches et pieds');
  lostSince=null;

  const dx=px[end].x-px[sh].x,dy=px[end].y-px[sh].y;
  if(Math.abs(Math.atan2(dy,Math.abs(dx)))*180/Math.PI>55){reset();return out('Mets-toi en position de pompe')}
  const body=angle3(P[sh],P[hp],P[end]);
  const lineY=px[sh].y+dy*(Math.abs(dx)>1?clamp((px[hp].x-px[sh].x)/dx,0,1):.5);
  const sag=body<155?(px[hp].y>lineY?'low':'high'):null;

  /* lissage : médiane de 3 images puis moyenne glissante */
  hist.push(raw);if(hist.length>3)hist.shift();
  const med=[...hist].sort((a,b)=>a-b)[hist.length>>1];
  smooth=smooth===null?med:smooth+(med-smooth)*.6;
  const e=smooth,info={angle:e,arms:good.length};

  /* calibrage sur deux pompes d'essai */
  if(!th){
   if(cal.phase==='top'){
    cal.max=Math.max(cal.max,e);
    if(cal.max>135&&e<cal.max-40){cal.phase='bottom';cal.min=e}
   }else{
    cal.min=Math.min(cal.min,e);
    if(e>Math.max(135,cal.min+45)){
     cal.highs.push(cal.max);cal.lows.push(cal.min);cal.n++;cal.phase='top';cal.max=e;
     if(cal.n===2){
      th={up:Math.round(clamp(Math.min(...cal.highs)-12,140,165)),down:Math.round(clamp(Math.max(...cal.lows)+12,75,110))};
      onCalib(th);state='up';say('Réglage terminé, à toi !',now,2500);
     }
    }
   }
   return out(th?note:`Réglage : fais 2 pompes complètes (${cal.n}/2)`,info);
  }

  /* comptage */
  const {up,down}=th;
  if(state!=='ready'&&state!=='up'){frames++;if(sag==='low')badLow++;if(sag==='high')badHigh++}
  let rep=false;
  if(state==='ready'){if(e>=up)state='up'}
  else if(state==='up'){if(e<up-15){state='desc';start=now;frames=1;badLow=sag==='low'?1:0;badHigh=sag==='high'?1:0}}
  else if(state==='desc'){
   if(e<=down){state='down';peak=e}
   else if(e>=up){state='up';say('Descends plus bas',now)}
  }else if(state==='down'){
   peak=Math.max(peak,e);
   if(e>=up){
    state='up';
    if(badLow+badHigh>frames*.3)say(badLow>=badHigh?'Non comptée : hanches trop basses':'Non comptée : hanches trop hautes',now,2200);
    else if(now-start>500){rep=true;say('Bien joué !',now,900)}
    else say('Non comptée : trop rapide',now);
   }else if(peak>down+35&&e<peak-25){say('Tends les bras en haut',now);peak=e}
  }
  const live=sag?(sag==='low'?'Remonte les hanches':'Baisse les hanches')
   :asym>25?'Pousse autant des deux bras'
   :state==='down'?'Remonte !':state==='ready'?'Tends les bras pour commencer':'Descends';
  return out(now<noteUntil?note:live,{...info,rep});
 }
 return {update,skipCalib(){th={...DEFAUT};reset()},get thresholds(){return th}};
}
return {create,DEFAUT};
})();
if(typeof module!=='undefined')module.exports=Pompes;
