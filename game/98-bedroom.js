// Berta's rooms. The clock, sewing, both shutters and the penny belong to
// this journey. The camera, which hand is controlling it and the temporary
// instructions belong only to the current shot.
const seaView=(()=>{
 const W=1672,H=941;
 const seam=[[877,507],[823,522],[770,542],[722,581],[674,604],[618,619]];
 const firstReply=[[0,.31],[.73,.99]];
 const lip=[[737,526],[985,282],[1110,320],[1152,576],[799,400],[880,360],[1028,274],[1124,405],[831,571]];
 const fresh=()=>({
   t:0,drop:-1,nextDrop:3,knockAt:-10,noise:0,knocked:false,rag:false,quiet:false,
   home:true,away:false,answered:false,replyAt:-1,leftAt:-100,rightAt:-100,
   pulses:[[],[]],saved:false,mine:false,moon:false,hole:false,thimble:false,
   stitch:0,sewAt:-1,prick:false,porcelain:false,flower:false,rested:false
 });
 function valid(n,call){
   if(call!==undefined&&(!call||!Number.isFinite(call.time)||call.time< -washingRun.grace-.01||call.time>7.1||
     !Number.isFinite(call.street)||call.street< -1||call.street>6||
     call.lift!=null&&(!Number.isFinite(call.lift)||call.lift<0||call.lift>call.street)))return false;
   if(n===undefined)return true;
   if(!n||typeof n!=='object'||!Number.isInteger(n.stitch)||n.stitch<0||n.stitch>6)return false;
   for(const [k,v] of Object.entries(fresh())){
     if(typeof v==='boolean'&&typeof n[k]!=='boolean'||typeof v==='number'&&(!Number.isFinite(n[k])||abs(n[k])>1e9))return false
   }
   for(const k of ['changed','thanks','knockDue'])if(k in n&&(!Number.isFinite(n[k])||abs(n[k])>1e9))return false;
   for(const k of ['ends','eaten'])if(k in n&&typeof n[k]!=='boolean')return false;
   if(n.eaten&&!n.ends)return false;
   return Array.isArray(n.pulses)&&n.pulses.length===2&&n.pulses.every(row=>Array.isArray(row)&&row.length<=8&&
     row.every((p,i)=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=n.t&&
       (i===0||p[0]>=row[i-1][0])&&(p[1]===-1||p[1]>=p[0]&&p[1]<=n.t)))
 }
 let scene='',index=0,age=0,night,heading='',until=0,heldCoin=false,cx=540,cy=525,r=141,drag=null;
 let focusX=836;
 let relay=[],relayAt=0,relaySide=0,neighbour=0,aim=0;
 const state=()=>bertaBook().window??=fresh();
 const speak=(s,seconds=3.4)=>{heading=s;until=age+seconds};
 const sound=(id,side=0,distance=0)=>SFX.play(id,{side,distance});
 function shutter(n,side){
   const key=side?'away':'home',on=n[key]=!n[key],row=n.pulses[side];
   sound('latch',side?.2:-.4,.4);
   if(!side)n.changed=n.t;
   if(!side&&!n.answered)n.replyAt=on?-1:n.t+1.16;
   if(row.length&&n.t-row.at(-1)[0]>4.6)row.length=0;
   if(on){row.push([n.t,-1]);if(row.length>8)row.shift()}
   else if(row.length&&row.at(-1)[1]===-1)row.at(-1)[1]=n.t
 }
 function replay(side){
   const row=night.pulses[side],base=row[0]?.[0]||0;
   relay=row.map(([a,b])=>[a-base,Math.max(a+.06,b<0?a+.43:b)-base]);
   if(!relay.length&&side&&night.answered)relay=firstReply;
   relaySide=side;relayAt=night.t+.76
 }
 function light(side){
   const n=night;
   if(side&&!n.answered)return 0;
   const t=n.t-relayAt;
   if(relay.length&&relaySide===side&&t<=relay.at(-1)[1]+.5)return relay.some(([a,b])=>t>=a&&t<b);
   if(!side)return n.home;
   if(n.pulses[1].length)return n.away;
   const d=(n.t-n.replyAt)%4.6;
   return firstReply.some(([a,b])=>d>=a&&d<b)
 }
 // Transient gestures leave the locomotion clock alone. Save the
 // object change once and allow an immediate interruption by movement.
 let job=null,chirp=null;
 function startGesture(id,x){
   if(!hero.ground||!livingCelia()||hero.dash||hero.attack||hero.wet)return;
   job={id,p:hero,x:x*bertaK,at:T,time:0};
   hero.face=hero.x>job.x?-1:1;hero.vx=0
 }
 function gesture(){
   if(place==='berta'&&job?.p===hero&&livingCelia()&&hero.ground&&abs(hero.vx)<1&&
     T>=job.at&&T-job.at<(job.id==='pan'?1.62:1.08))return job
 }
 function street(dt){
   const n=arc.journey?.berta?.window;
   if(n)runClock(n,dt,false);
   if(!chirp||chirp.p!==hero)return;
   const a=T-chirp.start;
   if(a<0||a>chirp.calls.at(-1)[1]+.2){chirp=null;return}
   for(const [t,to] of chirp.calls)if(a>=t&&a-dt<t)SFX.play('canary',{duration:to-t})
 }
 function pan(){
   startGesture('pan',1234);
   const n=state();
   n.rag=!n.rag;n.noise=0;sound(n.rag?'tearRind':'cupDown',.4);
   if(n.rag&&n.knocked&&!n.quiet){n.quiet=true;n.thanks=n.t+1.4}
 }
 function runClock(n,dt,inside){
   const t=n.t+=dt;
   if(!n.answered&&n.replyAt>0&&t>=n.replyAt){
     n.answered=true;
     if(scene==='bay')speak('Two flashes. Just under the lip.')
   }
   if(bertaDawn())return;
   if(t>=n.nextDrop){
     n.drop=t;n.nextDrop=t+2.46+.22*Math.cos(t*4.2);
     if(inside){
       sound(n.rag?'eveningStep':'spoonNote',.56,n.rag?.84:.62);
       if(!n.knocked&&!n.rag&&++n.noise>=4)n.knockDue=t+.58
     }
   }
   if(n.knockDue&&t>=n.knockDue){
     n.knockDue=0;
     if(inside&&!n.rag){n.knocked=true;n.knockAt=t;sound('knuckle',.3,.24)}
   }
   if(inside&&n.knocked&&t-dt<n.knockAt+.23&&t>=n.knockAt+.23)sound('knuckle',.3,.4);
   if(n.thanks&&t>=n.thanks){
     n.thanks=0;
     if(n.rag&&inside){sound('breadBoard',.42,.45);if(!scene)hint('From below    “Leave it in, miss. I’m up at four.”',3.3)}
   }
 }
 function sew(){
   const n=night;
   if(n.stitch===seam.length||n.t-n.sewAt<.29)return;
   if(!n.thimble&&n.stitch===2&&!n.prick){
     n.prick=true;beep('latch');speak('“Oh, damn.”');return
   }
   n.stitch++;n.sewAt=n.t;sound('tearRind',-.08,.2);
   if(n.stitch===6)speak(n.prick?'“Four.”':'“There. Now try and come loose.”')
 }
 function go(to){
   scene=to;focusX=to==='desk'?676:836;age=index=until=0;heldCoin=false;drag=null;heading='';aim=0;
   if(to==='desk')sound('cupDown',-.33);
   if(to==='hem')sound('tearRind');
   if(to==='bay'){
     if(!night.home&&!night.answered&&night.replyAt<0)night.replyAt=night.t+1.2;
     replay(1);
     if(!night.mine&&!night.saved)speak('“I used to be able to cover it with a penny.”')
   }
   if(to==='kitchen'){neighbour=0;replay(0)}
   if(to==='hill'){neighbour=0;replay(0);beep('chairDrag')}
   if(to==='shore')sound('yardWater')
 }
 function begin(to){
   night=state();hero.vx=0;hero.dash=0;tipTime=toastTime=0;
   cx=540;cy=525;r=141;relay=[];neighbour=0;
   tale.act='window';tale.t=0;go(to);setMode('tale')
 }
 function close(){
   scene='';night=null;drag=null;heldCoin=false;tale.act=null;taleTouch=false;
   setMode('play')
 }
 function back(){
   if(heldCoin){heldCoin=false;index=0;drag=null;return}
   if(scene==='hill'){go('kitchen');return}
   if(scene==='kitchen'){go('bay');return}
   close()
 }
 function raise(){
   if(night.saved){go('desk');return}
   heldCoin=true;until=0;index=0;beep('coin')
 }
 function move(dx,dy,dr){
   const crop=frame();
   cx=clamp(cx+dx,(-crop.x+9)/crop.s,(frameWidth()-crop.x-9)/crop.s);
   cy=clamp(cy+dy,0,888);r=clamp(r+dr,59,377)
 }
 function throughStar(){return Math.hypot(cx-.319*r-848,cy-.595*r-528)<Math.max(17,r*.034+13)}
 function answer(){
   const n=night;
   if(neighbour){
     n[neighbour<0?'leftAt':'rightAt']=n.t;
     sound('latch',neighbour*.58);
   }else shutter(n,1)
 }
 function options(){
   const n=night;
   switch(scene){
   case 'sill':return [['Look out',()=>go('bay')]];
   case 'shore':return [['Step inside',close]];
   case 'desk':return [
     [n.saved?'Take penny':'Bank penny',()=>{n.saved=!n.saved;beep('coin');speak(n.saved?'One penny towards the crossing.':'“For the sea.”')},[320,115,625,665]],
     [n.thimble?'Put it back':'Thimble',()=>{n.thimble=!n.thimble;sound('cupDown');speak(n.thimble?'She works it over the knuckle.':'It leaves a pale ring.')},[1192,591,445,233]],
     ['Lid',()=>{n.porcelain=!n.porcelain;beep('cupDown');speak('Two iron staples. One still has the barb on it.')},[969,237,515,356]],
     ['Flower',()=>{n.flower=!n.flower;beep('tearRind');speak(n.flower?'“Gave me the flower. Charged me twice for the peaches.”':'“I went back the next Sunday.”')},[1193,45,464,187]],
     ['Red silk',()=>go('hem')]
   ];
   case 'hem':return [
     [n.stitch===6?'Hem mended':'Pull through',n.stitch===6?close:sew,[440,315,714,437]],
     [n.prick?'Four marks':'Three marks',()=>speak(n.prick?'“Four. All in the same thumb.”':'“I took it up myself. Three stitches into my thumb.”'),[732,282,231,192]],
     ['Desk',()=>go('desk')],
     ...(n.stitch===6?[['Wardrobe',()=>{close();openWardrobe()}]]:[])
   ];
   case 'bay':return [
     [n.saved?'To the jar':'Penny',raise],
     [n.home?'Shut lamp':'Open lamp',()=>shutter(n,0)],
     ...(n.answered?[['Under the Bell',()=>go('kitchen'),[747,247,424,355]]]:[]),
     ...(n.pulses[1].length?[['Again',()=>replay(1)]]:[])
   ];
   case 'kitchen':return [['Stand on the chair',()=>go('hill'),[621,455,392,452]],
     ['Lantern',()=>speak('The light falls short of the sill.'),[412,274,144,210]]];
   case 'hill':return [[neighbour?'Flash':n.away?'Shut lantern':'Open lantern',answer],
     ['Shirt',()=>{neighbour=-1;index=0},[252,318,208,178]],
     ['Home',()=>{neighbour=0;replay(0);index=0},[653,263,355,275]],
     ['Canary',()=>{neighbour=1;index=0},[1105,299,184,188]]];
   }
 }
 function step(dt){
   age+=dt;tale.t+=dt;
   focusX=lerp(focusX,aimX(),1-Math.exp(-dt*13));
   const n=night;runClock(n,dt,scene==='hem'||scene==='desk');
   if(any('pause','dash')){back();return}
   if(heldCoin){
     const x=Number(held('right'))-Number(held('left')),y=Number(held('down'))-Number(held('up'));
     aim=x||y?Math.min(1,aim+dt*2.45):0;
     move(x*(149+aim*402)*dt,y*(149+aim*402)*dt,(Number(held('attack'))-Number(held('shoot')))*224*dt);
     if(!n.mine&&lip.every(([x,y])=>Math.hypot(cx-x,cy-y)<r*.967)){n.mine=true;beep('bell');speak('“Mine.”',2.2)}
     if(!n.moon&&Math.hypot(cx-524,cy-118)+69<r*.99){n.moon=true;sound('cupDown');speak(n.mine?'“That too.”':'The light stays on the water.')}
     if(!n.hole&&throughStar()&&light(1)){n.hole=true;beep('cup');speak('A spark in the star above his nose.')}
     if(any('jump','use'))back();
     return
   }
   if(scene==='sill'&&age>2.25){go('bay');return}
   const a=options(),dir=Number(any('right','down'))-Number(any('left','up'));
   if(dir){index=(index+dir+a.length)%a.length;beep('move')}
   if(age>.1&&confirm())a[index][1]()
 }
 // A single 16:9 lens. At 4:3 the right edge comes into frame for the
 // thimble and the window behind the raised penny follows the player's hand.
 function aimX(){
   return scene==='desk'?([676,1230,1220,1350,800][index]||836):
     scene==='hill'?836+neighbour*288:scene==='bay'&&heldCoin?cx:836
 }
 function frame(){
   const fw=frameWidth(),s=Math.max(fw/W,720/H);
   return {x:clamp(fw*.5-focusX*s,fw-W*s,0),y:(720-H*s)/2,s}
 }
 function tabs(){
   const fw=frameWidth();
   const a=heldCoin?['Farther','Closer','Lower']:options().map(q=>q[0]);
   const cell=Math.min(221,(fw-104)/a.length);
   return a.map((text,i)=>({text,x:fw*.5+cell*(i-a.length*.5),w:cell}))
 }
 function point(x,y,id){
   if(age<.08)return;
   if(y>636){
     if(x>frameWidth()-56){back();return}
     const i=tabs().findIndex(t=>x>=t.x&&x<t.x+t.w);
     if(i<0)return;
     if(heldCoin){if(i===2)back();else move(0,0,i?34:-34);return}
     index=i;options()[i][1]();return
   }
   const f=frame(),u=(x-f.x)/f.s,v=(y-f.y)/f.s;
   if(heldCoin){drag=id;move(u-cx,v-cy,0);return}
   const a=options(),i=a.findIndex(([,fn,r])=>r&&u>=r[0]&&u<r[0]+r[2]&&v>=r[1]&&v<r[1]+r[3]);
   if(i>=0){index=i;a[i][1]()}
   else if(scene==='sill'||scene==='shore')a[0][1]();
   else if(scene==='bay')raise()
 }
 c.addEventListener('pointermove',e=>{
   if(drag!==e.pointerId||mode!=='tale'||tale.act!=='window')return;
   const [x,y]=pointer(e),f=frame();
   move((x+uiOrigin()-f.x)/f.s-cx,(y-f.y)/f.s-cy,0)
 });
 for(const event of ['pointerup','pointercancel'])addEventListener(event,e=>{if(e.pointerId===drag)drag=null});
 c.addEventListener('wheel',e=>{
   if(mode!=='tale'||tale.act!=='window'||!heldCoin)return;
   e.preventDefault();move(0,0,-Math.sign(e.deltaY)*16)
 },{passive:false});
 function paint(fw){
   const {x,y,s}=frame(),n=night,t=n.t;
   g.save();g.translate(x,y);g.scale(s,s);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   if(scene==='bay')bayScene(t);
   else if(scene==='desk'||scene==='hem')closeShot(t);
   else if(scene==='kitchen')kitchenScene(t);
   else if(scene==='hill')closeWindows(t);
   else if(scene==='shore'){picture(scene);tide(12,837,W-35,95,t,152)}
   else{
     const z=1+.028*smooth01(age/2.25);
     g.translate(1130,421);g.scale(z,z);g.translate(-1130,-421);picture('sill');
     tide(132,580,639,157,t,168);boat(148,695,655,124,t);glow(1566,99,'255,167,44',141,.3+.08*Math.sin(9*t))
   }
   g.restore();
   const legend=age<until?heading:heldCoin?(wasTouch?'Drag the penny':controller?'Stick   Move     X / LB   Distance':'Arrows   Move     X / Z   Distance'):
    scene==='bay'&&!n.answered?'Watch the kitchen when the lamp goes out.':
    scene==='hem'&&n.stitch<6?(n.thimble?'Thimble on':n.prick?'There’s a thimble on the desk.':''):
    scene==='hill'?(neighbour===0?'The room above the oven':neighbour>0?'The canary':'The white shirt'):'';
   const veil=g.createLinearGradient(0,558,0,720);
   veil.addColorStop(0,'#08042200');veil.addColorStop(.65,'#080422c9');veil.addColorStop(1,'#08031bfd');
   box(0,558,fw,162,veil);
   if(legend)write(legend,fw/2,622,23,cream,'center',fw-110);
   if(scene!=='sill'){
     line(45,649,fw-45,649,'#a6825a99');
     tabs().forEach(({text,x,w},i)=>{
       const active=!heldCoin&&index===i;
       if(active){
         box(x+12,648,w-24,2,'#f8c270');
         spark(x+w*.5,649,4)
       }
       write(text,x+w/2,678,22,active?gold:cream,'center',w-14)
     });
     pix('X',fw-30,669,2,dim)
   }
   taleBlack(.55*(1-smooth01(age/.21)))
 }
 const plate={bay:'bayNight',hill:'luceroWater',shore:'luceroDawn',desk:'seaJar',kitchen:'bellKitchen',hem:'roomHem',sill:'celiaSill'};
 // Detail painting and registration from The Living Figure, One Bed, Sea View.
 const TAU=Math.PI*2
 function box(x,y,w,h,colour){g.fillStyle=colour;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function oval(x,y,w,h,colour,angle=0){
  g.fillStyle=colour;g.beginPath();g.ellipse(x,y,w,h,angle,0,TAU);g.fill()
 }
 function line(x,y,u,v,c,w=1){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 function glow(x,y,rgb,r,a=.8){
  const k=g.createRadialGradient(x,y,0,x,y,r)
  k.addColorStop(0,'rgba('+rgb+','+a+')')
  k.addColorStop(1,'rgba('+rgb+',0)')
  box(x-r,y-r,r*2,r*2,k)
 }
 function ring(x,y,r,c,w=2){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()
 }
 function spark(x,y,r=4){
  const d='#fff6bd'
  box(x-r,y-1,r*2,2,d);box(x-1,y-r,2,r*2,d);box(x-2,y-2,4,4,'#fff')
  glow(x,y,'255,184,94',18,.44)
 }
 function tide(x,y,w,h,t,count){
  for(let i=0;i<count;i++){
    const q=(i*.618034)%1,phase=i*11.2+t*(1.3+i%9*.19)
    const v=Math.sin(phase)
    if(v<.27)continue
    const xx=x+q*w+Math.sin(t+i)*3,yy=y+h*((i*.4383)%1)
    g.globalAlpha=(v-.27)*.7
    box(xx,yy,2+i%16,1+i%2,i%5?'#91a9ff':'#fff2c1')
  }
  g.globalAlpha=1
 }
 function picture(img){
  const a=openingLight.get(plate[img]),s=Math.max(W/a.width,H/a.height)
  g.drawImage(a,(W-s*a.width)/2,(H-s*a.height)/2,a.width*s,a.height*s)
 }
 function boat(x1,x2,y,w,t,reverse=false){
  // Shared trip in all three sight lines. The other shore sees the red pennant recede to its left.
  const u=((t+11)%44)/44,f=u<.5?u*2:2-u*2
  const a=reverse?1-f:f,dir=(u<.5?1:-1)*(reverse?-1:1)
  const x=x1+(x2-x1)*(.5-.5*Math.cos(a*Math.PI)),h=w/3
  g.save();g.translate(x,y+.006*w*Math.sin(t*2.4));g.scale(dir,1)
  const speed=Math.sin(a*Math.PI)
  for(let i=0;i<25;i++){
    const j=(i*.43+t*.55)%1
    g.globalAlpha=(1-j)*.69*speed
    box((-j*.62-.34)*w,h*.11*j+Math.sin(t*4+i)*2,1+w*(.02+.047*j),1.4,'#c2d5ff')
  }
  g.globalAlpha=1;g.drawImage(art.nightFerry,-w/2,-h*.812,w,h)
  for(let i=0;i<7;i++){
    const lx=(i-3.25)*w*.06
    for(let j=0;j<7;j++){
      const v=Math.sin(6*t+i*6+j*4)
      g.globalAlpha=(.81-j*.105)*(.6+v*.4)
      box(lx+v*3,j*h*.068+3,Math.max(1,w*(.02+j*.006)),1.5,i%3?'#ffc775':'#ffe3ce')
    }
  }
  g.restore()
 }
 function signal(x,y,water,size,lit,t){
  const r=size
  if(!lit){dimWindow(x-r*.88,y-r*.66,1.7*r,1.4*r,.94);return}
  glow(x,y,'255,146,41',r*4,.92)
  glow(x,y,'255,226,100',r*2,.9)
  box(x-r*.59,y-r*.52,r*1.18,r*1.04,'#fff8cb');spark(x,y,r*1.55)
  for(let i=0;i<15;i++){
    g.globalAlpha=.8-i*.043
    const f=Math.cos(i*453+t*4)
    box(x+f*r*.5-r*.4,water+i*r*.33,(.87+f*.41)*r,1+r*.093,'#ffdf83')
  }
  g.globalAlpha=1
 }
 function lamp(x,y,intensity,t,scale){
  if(intensity){
    glow(x,y,'255,174,47',87*scale,.18+.08*Math.cos(t*5)+.05*Math.sin(t*19))
    glow(x,y,'255,228,140',19*scale,.4+.16*Math.cos(t*4.2))
  }else{
    oval(x,y,22*scale,18*scale,'#211831f0')
    oval(x,y,20*scale,16*scale,'#31325a')
    oval(x-10*scale,y-2*scale,2.1*scale,7*scale,'#b096976b',.2)
    line(x-17*scale,y+11*scale,x+17*scale,y+11*scale,'#976b58',3)
  }
 }
 function penny(x,y,r){
  g.save()
  g.shadowColor='#140414b3';g.shadowBlur=13;g.shadowOffsetY=6
  g.drawImage(art.roomPenny,x-r,y-r,r*2,r*2)
  g.restore()
 }
 function bayScene(t){
  const n=night
  picture('bay')
  tide(0,581,1650,345,t,420)
  for(let i=0;i<23;i++){
    const l=Math.sin(t*1.46+i*72.5)
    if(l>.74){g.globalAlpha=(l-.74)*2.7;box(85+(i*281)%1480,49+(i*137)%162,2,2,'#fff2dd')}
  }
  g.globalAlpha=1
  boat(127,1507,699,220,t)
  signal(848,528,578,19,light(1),t)
  if(n.home)glow(0,H,'255,121,52',570,.28)
  if(heldCoin){
    const x=cx,y=cy
    penny(x,y,r)
    if(throughStar()&&light(1))spark(x-.319*r,y-.595*r,Math.round(r*.026))
  }
 }
 function dimWindow(x,y,w,h,alpha){
  g.save();g.globalCompositeOperation='multiply';g.globalAlpha=alpha
  box(x,y,w,h,'#3a4498')
  g.restore()
 }
 function closeWindows(t){
  const n=night
  picture('hill')
  tide(4,837,W-28,92,t,210)
  const f=light(0),a=t-n.leftAt,b=t-n.rightAt
  if(!f){
    // The lit bed behind the curtains goes with the lamp.
    g.save()
    g.globalCompositeOperation='multiply'
    g.fillStyle='#2f4593'
    g.beginPath();g.moveTo(687,454);g.lineTo(687,343);g.quadraticCurveTo(828,213,984,338);g.lineTo(984,454);g.fill()
    g.restore()
  }else glow(759,424,'255,190,69',113,.54)
  if(n.leftAt>0){
    if(a<.55||a>1.67&&a<2.76)glow(370,424,'255,211,95',91,.8)
    if(a>2.76)dimWindow(302,344,109,122,Math.min(1,(a-2.76)*3))
  }
  if(n.rightAt>0){
     if(b<.55||b>1.15&&b<1.4||b>1.64&&b<1.89||b>2.11&&b<2.36){
       glow(1178,371,'168,231,255',70,.94)
       spark(1179,374,9)
     }else if(b>2.36)dimWindow(1146,324,93,142,.58)
  }
  const x=neighbour<0?361:neighbour>0?1181:759
  if(neighbour===0?n.away:Math.min(a,b)<.55){
    glow(x,849,'255,160,62',279,.28)
    for(let i=0;i<10;i++)box(x+Math.sin(t*7+i)*15,841+9*i,6+1.4*i,2,'#ffd479cc')
  }
  for(let i=0;i<9;i++){
    const age=(t*1.62+i*.357)%1
    box(790+18*i,724-((i*7)%45)+age*age*77,1.5,5,'#acf1ffdb')
  }
  glow(349,687,'255,136,33',89,.21+.08*Math.sin(t*8.7))
 }
 function kitchenScene(t){
  const n=night,flash=light(0)
  picture('kitchen')
  tide(546,373,654,80,t,160)
  boat(603,1161,413,108,t,true)
  if(!flash){
    box(849,281,21,14,'#1e1b3e')
    oval(859,281,10,9,'#1e1b3e')
    line(859,272,859,295,'#09072b',2)
  }
  signal(859,284,357,11,flash,t)
  for(let j=0;j<3;j++){
    const age=(t+j*.74)%2.2
    g.globalAlpha=(1-age/2.2)*.23
    glow(1545+Math.sin(2*age+j)*13,387-age*37,'234,205,206',10+age*12,.86)
  }
  g.globalAlpha=1
  const f=t*1.43%1
  box(1277,693+f*f*91,2,5,'#d9ccff')
  glow(1417,710,'255,100,15',146,.14+Math.sin(t*10)*.049)
  if(!n.away){
    g.save()
    g.globalCompositeOperation='multiply'
    const shade=g.createRadialGradient(493,384,19,493,384,76)
    shade.addColorStop(0,'#231641');shade.addColorStop(.55,'#523b72');shade.addColorStop(1,'white')
    box(430,310,138,146,shade);g.restore()
    line(485,376,483,392,'#a5879380',2)
  }else glow(490,396,'255,179,54',221,.47)
  // A second lodger has an appointment of their own.
  const phase=(t+1)%15
  if(phase<1.6)signal(1117,272,358,7,phase<.45||phase>.98,t)
 }
 function closeShot(t){
  const n=night
  picture(scene)
  if(scene==='desk'){
    if(!n.home)box(0,0,W,H,'#100b354a')
    if(n.saved)penny(642,373,79)
    if(n.thimble){
      // In this insert, darken the selected place and pick out the brass foot of the thimble.
      glow(1326,693,'255,185,78',119,.29);spark(1306,711,8)
    }
    if(n.flower)glow(1410,180,'156,154,253',98,.31)
    if(n.porcelain)glow(1204,520,'251,181,92',103,.36)
    if(!n.thimble&&t%4<.42)spark(1333,636)
  }else{
    if(n.prick)oval(730,536,7,6,'#730c1c')
    for(let i=0;i<n.stitch;i++){
      const [x,y]=seam[i]
      const edge=i===n.stitch-1?clamp((t-n.sewAt)/.3,0,1):1
      // Three short stitches along the curve. The loose loop draws taut at contact.
      const [px,py]=seam[i-1]||[937,478]
      for(let j=0;j<3;j++){
        const q=j/3,a=x+(px-x)*q,b=y+(py-y)*q,slack=clamp(1-3*edge+j,0,1)
        oval(a-7,b-13,4,3,'#3c0829')
        oval(a+4,b+9,4,3,'#200624')
        for(const [col,w,k] of [['#560930',6,1],['#ffaf9e',3.7,0],['#ffecd2',1.7,-1]]){
          g.beginPath();g.moveTo(a-7+k,b-13);g.quadraticCurveTo(a+slack*32+Math.sin(i*7+j)*6+k,b-slack*52,a+4+k,b+9)
          g.strokeStyle=col;g.lineWidth=w;g.stroke()
        }
      }
    }
    if(n.stitch<seam.length){
      const [x,y]=seam[n.stitch]
      ring(x,y,28+3*Math.sin(3*t),'#390823',5)
      ring(x,y,28+3*Math.sin(3*t),'#ffe4bb',2)
      spark(x,y)
    }
  }
 }
 // Overlay registered to bertaRoom's 1671 x 941. The distant ferry and
 // its reverse have a single timebase even when the player works a shutter.
 function fittings(b){
   const n=b?.window;if(!n||b.dawn)return;
   const t=n.t;
   g.save();g.translate(-leftEdge(),-scrollYpx);g.scale(bertaK,bertaK);
   g.imageSmoothingEnabled=true;
   const a=gesture(),pull=a?.id==='lamp',lit=pull&&a.time<.39?!n.home:n.home;
   if(!lit){
     const shade=g.createRadialGradient(810,563,197,827,520,869);
     shade.addColorStop(0,'#07093a08');shade.addColorStop(.5,'#07083f50');shade.addColorStop(1,'#000626cb');
     box(0,0,W,H,shade)
   }
   lamp(312,525,lit,t,1);
   const tug=pull?settle01((a.time-.25)/.15)*settle01((.71-a.time)/.19):0;
   const knob=673+tug*18;
   line(311,555,311,knob,'#2a0f28',3);
   line(310,555,310,knob,'#dea859',1);
   oval(311,knob,5,7,'#502038');oval(311,knob-2,3,5,'#ffdd73');
   glow(1269,668,'255,158,47',67+8*Math.sin(5*t),.38);
   tide(628,589,407,58,t,88);
   boat(675,1044,614,77,t);
   if(n.answered)signal(904,544,566,7,n.pulses[1].length?n.away:firstReply.some(([a,b])=>{
     const u=(t-n.replyAt)%4.6;return u>=a&&u<b
   }),t);
   const lead=clamp(1-(n.nextDrop-t)/.5,0,1);
   if(lead>0){
     const y=488+lead*lead*304;oval(1234,y,2.5,4.5,'#ecf5ff');box(1234,y-8,1,7,'#eefbffae')
   }
   if(a?.id==='pan'&&a.time<.61?!n.rag:n.rag){
     oval(1234,793,31,5,'#745679');
     for(let i=0;i<6;i++)line(1206+i*9,794,1218+i*9,787+i%2*4,i%2?'#b8898b':'#efd2a3',4)
   }else if(t-n.drop<.49){
     g.save();g.globalAlpha=1-2*(t-n.drop);g.translate(1234,792);g.scale(1,.16);
     ring(0,0,(t-n.drop)*70,'#fff1cc',3);g.restore()
   }
   if(t-n.knockAt<.5){
     const f=(t-n.knockAt)%.23;
     for(let i=0;i<6;i++)box(1124+i*14,862-14*Math.sin(f*13+i*.08),3,2,'#ffedcda1')
   }
   if(t%6<.38)spark(425,655,3);
   if(n.stitch===6)for(let i=0;i<5;i++)line(1330+i*6,791,1333+i*6,794,'#ffda9e',2);
   // A warm lamp, an open window, a gust when the door swings.
   const l=Math.min(1,Math.max(0,t-(n.changed??-30))*.68);
   const u=n.home?1-l:l;
   const x=lerp(312,1269,u)+Math.cos(t*2.1)*37+18*Math.sin(t*4.8),y=lerp(467,614,u)-Math.sin(u*Math.PI)*223+Math.sin(t*3.3)*22;
   g.save();g.translate(x,y);g.rotate(.4*Math.cos(t*4.9));
   const m=mothCut[Math.floor(t*27)%32];
   if(art.lampMoth)g.drawImage(art.lampMoth,m[0],m[1],m[2],m[3],m[4]*.56,m[5]*.56,m[2]*.56,m[3]*.56);
   g.restore();g.restore()
 }
 function tick(dt){
   const n=state();runClock(n,dt,true);
   if(!gesture()||held('left')||held('right')||hero.dash||hero.face!==(hero.x>job.x?-1:1))job=null;
   else job.time=T-job.at
 }
 function outside(){
   const n=arc.journey?.berta?.window;
   if(!n)return;
   g.save();g.translate(-leftEdge(),-scrollYpx);
   if(!n.home&&!bertaDawn()){
     g.beginPath();g.moveTo(687,454);g.lineTo(687,343);g.quadraticCurveTo(828,213,984,338);g.lineTo(984,454);
     g.fillStyle='#0b114eaa';g.fill()
   }
   if(n.leftAt>0&&!bertaDawn())dimWindow(302,344,109,122,.78);
   if(n.rightAt>0&&!bertaDawn())dimWindow(1146,324,93,142,.58);
   if(chirp?.p===hero){
     const a=T-chirp.start;
     if(chirp.calls.some(([t,to])=>a>=t&&a<to))spark(1179,374,8)
   }
   g.restore()
 }
 return {begin,step,paint,point,tick,pan,fittings,outside,valid,
   gesture,street,canary(){
     // The bird copies the rhythm that came from Celia’s window. Long
     // pauses compress to a breath. Retain short and long syllables.
     const sent=state().pulses[0];
     let last=0,now=.27;
     const calls=(sent.length?sent:firstReply).map(([a,b],i)=>{
       if(i)now+=clamp(a-last,.1,.62);
       const on=now;
       now+=clamp(b<0?.19:b-a,.08,.38);last=b;return [on,now]
     });
     chirp={p:hero,start:T,calls}
   },
   lamp(){startGesture('lamp',311);const n=state();shutter(n,0)}}
})();
