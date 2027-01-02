// One table on each shore. The actor, camera and contact clock are local to
// this room. Only the intervals between his taps travel into the saved world.
const beforeSupper=(()=>{
 const spots=[{x:404,at:270,y:464,name:'Water'},{x:742,at:632,y:481,name:'Knock'},
   {x:1330,at:1194,y:581,name:'Sit down'}];
 let p;
 function begin(){
   p={x:410,v:0,face:-1,travel:66,rest:0,cam:560,task:null,dest:null,action:'',age:0,
      tap:0,knocks:[],last:-9,pressed:-9,idle:0,queue:[],walkIn:0};
   SFX.scene('otherKitchen');SFX.wet(false)
 }
 const here=()=>p.x<542?0:p.x<936?1:2;
 const close=()=>Math.abs(p.x-spots[here()].x)<(here()===2?212:144);
 function frame(fw){
   const push=p.action==='sit'?smooth01((p.age-.22)/.88):0;
   return taleLook(art.supperTiles,lerp(p.cam,1130,push),lerp(475,592,push),1+push*.38)
 }
 function point(x){
   if(p.action==='sit')return;
   const v=frame(frameWidth()),wx=(x-v.x)/v.s;
   send(wx<455?0:wx<865?1:2)
 }
 function send(i){
   // If the first knock takes a step to reach the door, play the whole
   // phrase with the same delay. Don't swallow the second press on the way.
   if(i===1 && (p.task===1||p.queue.length)){
     if(p.queue.length<7)p.queue.push(tale.t);
     return
   }
   p.queue=i===1?[tale.t]:[];
   p.walkIn=Number(held('right'))-Number(held('left'));
   p.dest=spots[i].x;p.task=i;p.idle=0
 }
 function perform(i,t){
   p.dest=null;p.task=null;p.face=-1;p.age=0;p.rest=0;p.v=0;
   if(i===0){p.action='wash';p.tap=1.65;beep('latch')}
   if(i===1){
     p.action='knock';beep('knuckle');
     const at=p.queue.shift();
     p.pressed=at;
     if(t-p.last>1.72||p.knocks.length===7)p.knocks=[];
     p.knocks.push(p.knocks.length?Math.round((t-p.last)*120):0);p.last=t
   }
   if(i===2){p.action='sit';beep('chairDrag')}
 }
 function step(dt,t,go){
   const a=p.age;p.age+=dt;p.tap=Math.max(0,p.tap-dt);
   if(t-dt<1.6&&t>=1.6)beep('cupDown');
   if(t-dt<4.2&&t>=4.2)beep('spoon');
   if(p.action==='sit'){
     if(a<.54&&p.age>=.54)beep('chair');
     if(p.age>=1.1)taleNext();return
   }
   if(p.action==='wash'){
     if(a<.24&&p.age>=.24)beep('yardWater');
     if(a<1.1&&p.age>=1.1)beep('cupDown');
     if(p.age<.5)return;
     if(p.age>1.45)p.action=''
   }
   if(p.action==='knock'&&p.age>.42)p.action='';
   const dir=Number(held('right'))-Number(held('left'));
   if(!dir)p.walkIn=0;
   if(dir&&dir!==p.walkIn){p.task=null;p.dest=null;p.action='';p.queue=[]}
   if(t>.19&&(go||hit('down'))){
     if(close())send(here());
     else send(p.x>841?2:p.x<556?0:1)
   }
   if(p.queue.length&&p.dest==null){p.task=1;p.dest=spots[1].x}
   const dx=p.dest==null?0:p.dest-p.x;
   if(p.dest!=null&&abs(dx)<5){
     if(p.task===1 && p.queue[0]-p.pressed<1.72 && t-p.last+.001<Math.max(.1,p.queue[0]-p.pressed))return;
     p.x=p.dest;perform(p.task,t);return
   }
   if(p.action==='knock'&&!dir&&p.dest==null)return;
   const walk=p.dest==null?dir:Math.sign(dx),prev=p.x;
   const target=p.dest==null?walk*310:walk*Math.min(302,abs(dx)*11+22);
   p.v=lerp(p.v,target,1-Math.exp(-dt*(walk?18:26)));
   p.x=clamp(p.x+p.v*dt,265,1490);
   if(p.dest!=null&&(p.dest-p.x)*dx<0)p.x=p.dest;
   if(walk)p.face=walk;
   const d=abs(p.x-prev),was=p.travel;
   if(d>.05){p.action='';p.rest=0;p.travel+=d;p.idle=0}
   else {p.rest+=dt;p.idle+=dt}
   if(Math.floor(was/182)!==Math.floor(p.travel/182)){
     SFX.play('eveningStep',{left:!!(Math.floor(p.travel/182)%2),side:(p.x-836)/1260})
   }
   p.cam=lerp(p.cam,clamp(p.x+p.v*.42,490,1180),1-Math.exp(-dt*5))
 }
 // Each exposure carries its own registration. x bounds, centre of
 // weight, planted sole. The stride and the pause share the same model.
 const poses=[
   [22,278,162,467],[312,517,413,467],[566,756,665,468],[818,982,906,466],
   [1045,1232,1145,468],[1261,1515,1396,469],
   [32,278,152,974],[309,502,393,974],[552,716,639,972],[772,966,881,972],
   [1034,1185,1112,975],[1214,1496,1407,974]
 ].map(([l,r,x,y],i)=>[l,i<6?25:526,r-l,i<6?457:460,x,y,.987]);
 const contacts=[[58,39,324,815,256,837,.543],[397,39,429,815,705,837,.543],
   [906,39,358,815,1161,837,.543],[1404,39,308,815,1559,837,.543]];
 // Expose for the distance travelled by the planted boot. Slow down at
 // double support, keep the shoulder line steady through the two passes.
 const exposure=[0,.14,.226,.298,.394,.483,.543,.67,.783,.876];
 function man(t){
   const moving=p.rest<.056&&p.travel>66&&!p.action;
   const phase=(p.travel%364)/364;
   let i=moving?exposure.findLastIndex(start=>phase>=start):10;
   if(p.action==='sit'&&p.age>.25)i=11;
   const hand=p.action==='wash'&&p.age<1.27?2:p.action==='knock'?(p.age<.115?1:0):
     !moving&&!p.action&&Math.abs(p.x-715)<94&&p.rest>.52?3:-1;
   const [x,y,w,h,hip,foot,k]=hand<0?poses[i]:contacts[hand];
   const sheet=hand<0?art.supperStride:art.supperActs;
   if(!sheet)return;
   g.save();g.translate(p.x,841);
   const shade=g.createRadialGradient(0,0,1,0,0,131);
   shade.addColorStop(0,'#04031ceb');shade.addColorStop(1,'#0d021000');
   g.save();g.scale(1,.113);g.fillStyle=shade;g.fillRect(-132,-132,264,264);g.restore();
   g.scale(-p.face*k,k);
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(sheet,x,y,w,h,x-hip,y-foot,w,h);g.restore()
 }
 function paint(fw,t){
   const img=openingLight.get('supperTiles'),{x,y,s}=frame(fw);
   g.save();g.translate(x,y);g.scale(s,s);
   g.drawImage(img,0,0);
   // Let the walls recede. Keep the latch and the drawing on the lit side.
   const pool=g.createRadialGradient(906,556,102,883,555,1012);
   pool.addColorStop(0,'#06022108');pool.addColorStop(.54,'#0807293f');pool.addColorStop(1,'#05032c88');
   g.fillStyle=pool;g.fillRect(0,0,1672,941);
   for(let i=0;i<62;i++){
     const u=987+(i*39)%235,v=457+(i*31)%65;
     if(u>1083&&u<1113)continue;
     g.fillStyle='rgba(196,225,255,'+(.25+.24*Math.sin(3*t+i*3.4))+')';
     g.fillRect(u,v,4+i%10,1.5)
   }
   // A line of lamplight coming to rest under the door.
   const hush=clamp((t-p.last-.45)/1.8,0,1);
   if(p.knocks.length&&hush<1){
     g.fillStyle='rgba(4,4,27,'+Math.sin(Math.PI*hush)*.84+')';
     g.fillRect(533+65*hush,786,57,9);g.fillRect(631-27*hush,786,48,9)
   }
   if(p.tap>0){
     for(let i=0;i<9;i++){
       const d=(t*4+i*.114)%1;g.fillStyle='rgba(188,229,255,'+(.35+.26*Math.sin(t*22+i*5))+')';
       g.fillRect(295+i%3,501+43*d*d,2,7)
     }
   }else{
     const d=(t*.62)%1;
     g.fillStyle='#c4ddff';g.fillRect(296,501+42*d**8,2,4)
   }
   const light=g.createRadialGradient(945,534,7,945,534,270);
   light.addColorStop(0,'rgba(255,170,78,'+(.19+.05*Math.sin(t*9)+.02*Math.cos(t*21))+')');
   light.addColorStop(1,'rgba(255,106,30,0)');g.globalCompositeOperation='lighter';
   g.fillStyle=light;g.fillRect(668,262,560,550);g.globalCompositeOperation='source-over';
   for(let i=0;i<21;i++){
     const d=(i*.17+t*.075)%1;g.fillStyle='rgba(254,215,145,'+(.45*Math.sin(d*Math.PI))+')';
     g.fillRect(860+i*27%202+Math.sin(t+i)*8,660-d*287,i%3+1,2)
   }
   bowlRings(1044,575,57,7,t,2,1,.72);
   man(t);
   if(p.action==='wash'&&p.age<1.27){
     for(let i=0;i<6;i++){
       const d=(t*3+i*.4)%1;
       g.fillStyle='rgba(213,238,255,'+(.78*(1-d))+')';
       g.fillRect(295+(i%2?1:-1)*(5+i*2)*d,527-37*d*(1-d)+d*8,2,3)
     }
   }
   g.restore();
   if(!p.action&&p.idle>.56&&p.dest==null){
     const spot=spots[here()],byTable=here()===2&&close();
     const msg=p.idle>3.7&&!byTable?'To the table  >':close()?spot.name:'';
     if(msg){
       const xx=clamp(msg===spot.name?x+spot.at*s:fw*.79,135,fw-135);
       g.save();g.globalAlpha=smooth01((p.idle-.56)/.46);
       pix(msg,xx,668,2,cream);g.restore()
     }
   }
   taleBlack(1-smooth01(t/.72));
   if(p.action==='sit')taleBlack(smooth01((p.age-.87)/.23))
 }
 function reply(){
   return p?.knocks.length?{rap:p.knocks.slice(),heard:0,due:Math.round(basinReveal.sound*120)}:null
 }
 function carry(r){
   if(p?.knocks.length&&tale.hero===0){
     const b=bertaBook();
     // Each knock travels only once. A long phrase or a skipped shot can
     // finish on the playable side. World time stands still in the portrait.
     b.rap=p.knocks.slice();b.heard=r?.heard||0;
     b.due=b.heard?r.due:274;
     if(b.heard)b.wave=T-(clock-r.glint)
   }
   p=null
 }
 return {begin,step,point,paint,carry,reply,clear:()=>{p=null}}
})();

// Echo is a small household event, timed in fixed steps, including across a save.
function answerAtBertas(b){
 if(!Array.isArray(b.rap)||!Number.isInteger(b.heard)||b.heard<0||b.heard>=b.rap.length||b.rap.length>7||!Number.isInteger(b.due))return;
 if(--b.due>0)return;
 SFX.play('knuckle',{distance:.54,side:.15});
 if(b===tale.answer)b.glint=clock;
 b.wave=T;b.due=clamp(b.rap[++b.heard]||0,12,207)
}
