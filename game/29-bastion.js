function fortBackdrop(){
 const cam=leftEdge();
 const a=art[place];
 g.save();g.imageSmoothingEnabled=true;
 // Register the quay and both pans against their actual walkable surfaces.
 if(pans()){
   g.drawImage(a,-cam,-47,1920,850);
   // The brazier in the pelican crown is visible from both approaches.
   cinder(1299-cam,29,79,'#ff40004c');
   // The foreground wash rises every 9.6 seconds. Its sound masks feet.
   const tide=T%9.6;
   for(let j=0;j<88;j++){
     const x=(j*257+T*42)%(frameWidth()+73)-31,y=672+Math.sin(j+T*2)*3+j*71%47;
     g.fillStyle=j%2?'#ebb5ec99':'#8cb9ff86';g.fillRect(Math.floor(x),Math.round(y),j%14+2,1)
   }
   if(tide>6.8)for(let i=0;i<210;i++){
     const h=clamp(1-abs(tide-8.18)/1.37,0,1),x=(i*173+T*90)%(frameWidth()+50);
     const y=684-h*(49+11*Math.cos(x*.04-T*6)+i*13%38);
     g.fillStyle=i%2?'#96d6fb96':'#e0ffff98';g.fillRect(x|0,y|0,i%12+1,3)
   }
 }else{
   g.drawImage(a,-cam,2,1920,764);
   // Incandescent grit from the working scales travels down the shaft.
   for(let i=0;i<33;i++){
     const phase=(T*.23+i*.237)%1;
     const x=(i%2?1346:574)+Math.sin(T+i)*61-cam,y=362+phase*31;
     g.fillStyle=phase<.51?'#fff3c488':'#ffb3296a';g.fillRect(x|0,y|0,2,2)
   }
   for(const x of [574,1346])shine(x-cam,374,74+10*Math.sin(T*2),'#ff662735')
 }
 g.fillStyle=pans()?'#0d0b3526':'#08072034';g.fillRect(0,0,frameWidth(),H);g.restore()
}
function peg(x,y,w,h,c){
 g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function fortDeck(x,y,w){
 const l=Math.round(x-w/2);
 for(const side of [-1,1]){
   const u=x+side*(w/2-14);
   for(let i=0;i<36;i++){
     const v=u-side*i;
     peg(v,y+16,side*3,39-i,'#0d102a');
     peg(v,y+48-i,side*3,3,'#946357')
   }
   for(let j=0;j<3;j++)peg(u+j*4-7,y+14,3,41,'#554054');
   peg(u-7,y+50,15,4,'#ce944e');peg(u-4,y+54,9,6,ink)
 }
 peg(l-4,y,w+8,25,'#05071c');peg(l,y+2,w,21,'#484366');
 for(let i=0;i<w-8;i+=29){
   const len=Math.min(w-i-2,28);
   peg(l+i,y+3,len,4,'#bb9681');peg(l+i,y+9,len,9,'#201b35');
   peg(l+i+4,y+11,len-7,2,'#745468');peg(l+i+5,y+11,2,2,gold)
 }
 peg(l,y,w,3,'#ffe3a6');peg(l+4,y+19,w-6,2,'#a76545')
}
function saltCover(x,y){
 g.save();g.translate(x,y);
 for(const [dx,dy,w,h] of [[-71,-65,65,65],[1,-67,69,67],[-37,-104,69,41]]){
   peg(dx-2,dy-2,w+4,h+3,ink);peg(dx,dy,w,h,'#805653');
   for(let j=4;j<h-3;j+=7){
     peg(dx+3,dy+j,w-6,6,j%2?'#47283c':'#60343b');
     peg(dx+8+(j*21%16),dy+j,w-30,1,'#9a5f4b')
   }
   line(dx+3,dy+h-5,dx+w-3,dy+4,'#b48462',5);
   for(let u of [dx+4,dx+w-10]){
     peg(u,dy,7,h,'#111c3d');peg(u+1,dy,3,h,'#47708e');
     for(let i of [5,h-8])peg(u+2,dy+i,3,3,'#fee188')
   }
   peg(dx,dy,w,2,'#ffc591')
 }
 // Blue sashes are the physical sign for waist-high concealment.
 for(let i=-44;i<44;i++){
   const v=i+44,edge=Math.round(Math.sin(v*.07)*2);
   peg(i,-107+edge,1,18+(45-abs(i))*.44,'#061c4f');
   peg(i,-105+edge,1,14+(45-abs(i))*.43,i%6?'#11568c':'#2175a9');
   peg(i,-105+edge,1,3,'#73deef');peg(i,-93+edge+(45-abs(i))*.43,1,2,'#53badb')
 }
 line(-10,-89,0,-82,cold,3);line(0,-82,10,-89,cold,3);
 g.restore()
}
function saltRail(x){
 peg(x-7,125,14,484,'#0b102c');peg(x-3,125,8,484,'#70414b');peg(x-2,125,2,484,'#ce8a57');
 for(let y=133;y<587;y+=36){
   peg(x-10,y-2,20,13,'#14102d');peg(x-8,y,16,7,'#bb6e3d');peg(x-8,y,13,2,'#ffcf70');
   peg(x-5,y+3,3,3,'#ffe2a1')
 }
 gem(x,125,11,gold)
}
function drawSaltMooring(){
 const open=arc.fort?.charter;
 peg(1139,415,6,152,ink);peg(1141,415,2,152,'#edc081');gem(1142,418,7,cream);
 for(let j=0;j<66;j++){
   const y=431+Math.round(3*Math.sin(T*3-j*.1));
   peg(1145+j,y,1,40-j*.27,open?'#2d839b':'#9e192e');
   peg(1145+j,y,1,2,open?cold:'#ffac71');peg(1145+j,y+36-j*.27,1,2,cream)
 }
 line(1156,444,1166,454,cream,4);line(1166,454,1187,437,cream,3);
 if(open){
   saltCover(1080,571);
   saltIcon('salt',1076,451,1.1)
 }
}
function fortFittings(objects){
 const cam=leftEdge();
 for(const x of railX())if(x>cam-20&&x<cam+frameWidth()+20)saltRail(x);
 for(const [x,y,w] of rooms[place].ledges){
   if(!pans()&&y===401){line(x-w/2,y+1,x+w/2,y+1,'#ffdc92',3);continue}
   fortDeck(x,y,w)
 }
 drawPursuitLadders();
 for(const [x,y]of shelters())if(x>cam-90&&x<cam+frameWidth()+90)saltCover(x,y);
 const f=arc.fort;
 reliefProps();
 if(!pans()&&flags.pelican){
   // The mechanism now holds replacement salt or an empty brass pan.
   g.save();g.translate(1347,398);
   for(let i=-38;i<39;i++){
     const h=Math.min(50,(39-abs(i))*2);
     peg(i,-h,1,h,'#341626');
     if(f.swapped)peg(i,-h*.74,1,h*.74,['#fad0aa','#faf2d2','#b88b89'][abs(i)%3])
   }
   g.restore()
 }
 if(f.charter){
   if(pans()){drawLirian('nico',850,390,1);drawLirian('inez',510,610,1)}
   else{drawLirian('alma',780,610,1);drawLirian('nico',1470,610,-1)}
 }
 for(const z of objects){
   const x=z.x,y=z.y+65;
   if(x<cam-100||x>cam+frameWidth()+100)continue;
   if(z.tag==='east'||z.tag==='west'){
     for(let j of [0,16]){
       const d=z.tag==='east'?1:-1;
       for(let [r,col] of [[11,ink],[5,gold]]){
         line(x+d*(j-8),y-65,x+d*(j+4),y-51,col,r);
         line(x+d*(j-8),y-37,x+d*(j+4),y-51,col,r)
       }
     }
     continue
   }
   if(z.tag==='cord'){
     for(let v=0;v<y-65;v+=9){peg(x-3,v,6,9,ink);peg(x-1,v,3,7,'#ff4546')}
     shine(x,y-80,48,'#ff391d6e');saltIcon('bell',x,y-75,1.55);
     peg(x-1,y-53,3,32,red);gem(x,y-19,8,red)
   }else if(z.tag==='felt'){
     prop('chest',x,y,96);saltIcon('felt',x,y-88,1.22)
   }else if(z.tag==='sack'&&pans())saltIcon('salt',x,y-30,1.6);
   else if(z.tag==='charter'){
     peg(x-52,y-62,102,62,'#241326');peg(x-52,y-62,102,5,gold);
     for(let i=0;i<3;i++)peg(x-42,y-49+i*15,84,12,'#693431');
     peg(x-34,y-79,66,16,'#d6aa74');peg(x-38,y-82,76,9,cream);
     gem(x,y-73,7,red);
     if(f.charter)saltIcon('coin',x,y-105)
   }
   if(mode==='play'&&focus!==z)gem(x,y-(z.tag==='felt'?124:z.tag==='charter'?134:109)+3*Math.sin(T*3),7,cold)
 }
 for(const e of list)if(!e.dead&&!e.bound&&e.phase!=='climb'){
   const u=e.x-leftEdge();if(u< -430||u>frameWidth()+430)continue;
   const d=e.face,r=saltRange(e),x=e.x,y=e.floor;
   const c=e.darkUntil>T?'#82afff':e.phase==='call'||e.phase==='hunt'||e.phase==='wind'?'#ff403c':e.suspicion>.08?'#ff9814':'#ffde80';
   if(e.phase==='wind'){
     if(e.volley){
       for(const a of saltVolley(e))drawWake(x,e.y,a,657,1-e.cool/e.span)
     }else{
       // The light travels to the end of the thrust as the guard commits.
       const t=1-e.cool/e.span;
       peg(x,y-12,d*211,5,'#250923');
       peg(x,y-11,d*t*211,3,t<.6?gold:red);gem(x+d*211,y-10,6,t<.6?gold:red)
     }
     continue
   }
   if(e.phase==='strike'||e.phase==='recover')continue;
   const {state,p}=watchPose(e);
   const lamp=saltLamp({x,y,face:d,captain:e.captain},state,p);
   const [lx,ly]=lamp||[x+d*25,y-80];
   const a=g.createLinearGradient(lx,ly,x+d*r,y);
   a.addColorStop(0,c+'56');a.addColorStop(.7,c+'32');a.addColorStop(1,c+'1c');
   poly([[lx,ly-4],[x+d*r,y-158],[x+d*r,y-5],[lx,ly+4]],a);
   for(let i=1;i<12;i++)peg(x+d*r,y-i*13,2,6,c+'9b');
 }
}
function watchPose(e){
 const b=e.bound&&hero.bind,grip=b?1-b.left/b.duration:0;
 const state=e.dead||grip>.84?'down':grip>.21||e.phase==='free'?'wind':e.phase==='wind'?'wind':e.phase==='strike'?'attack':
   e.walk?'walk':e.bound||e.suspicion>.09||e.phase==='search'||e.phase==='call'?'look':'idle';
 return {state,p:e.walk?e.pace:e.bound?.58:(T*.68+e.id)%1,grip}
}
function paintSalt(e){
 if(e.home)return;
 if(e.phase==='climb')return drawPursuitClimb(e);
 const y=e.floor,x=e.x,{state,p,grip}=watchPose(e),s={x,y,face:e.face,captain:e.captain};
 g.save();
 if(e.dead)g.globalAlpha=inCover(x,y)?.22:.70;
 if(e.stun>0)g.globalAlpha=.66;
 if(grip>.21&&grip<.84){
   g.translate(x,y);g.rotate(e.face*(.07*Math.sin(grip*31)-.22*grip));
   g.scale(1,1-grip*.18);g.translate(-x,-y)
 }
 drawSalt(s,state,p);
 const lamp=saltLamp(s,state,p);
 if(lamp&&e.darkUntil>T){
   const [u,v]=lamp;
   peg(u-6,v-7,13,15,'#0f2242');peg(u-4,v-6,8,10,'#335774');peg(u-3,v-6,2,8,cold);
   peg(u,v+10+Math.floor(T*32%20),2,4,cold);peg(x-20,y-8,40,4,ink);
   peg(x-20,y-8,40*clamp((e.darkUntil-T)/6.8,0,1),3,cold)
 }else if(lamp)shine(lamp[0],lamp[1],42,'#ff9e3967');
 g.restore();
 if(e.dead||e.bound)return;
 const h=y-(e.captain?169:151),warn=e.phase==='call',saving=e.phase==='free',combat=['hunt','wind','strike','recover'].includes(e.phase);
 const turn=e.phase==='patrol'&&e.linger>0&&e.linger<.46;
 if(turn){
   const side=-e.face;
   for(let i of [0,7]){
     line(x+side*i,h-10,x+side*(i+7),h-5,gold,3);
     line(x+side*i,h,x+side*(i+7),h-5,gold,3)
   }
 }
 if(saving||warn||combat||e.suspicion>.07||e.phase==='search'){
   const tone=warn||combat?red:gold;
   const cue={missing:'Late',coin:'1 G',body:'Body',trick:'Trap',shot:'Shot',struggle:'Noise',step:'Steps',dash:'Rush',fall:'Thud'};
   const text=saving?'Untie':warn?'Call!':combat?'!':e.phase==='search'&&e.suspicion<.15?cue[e.kind]||'?':'?';
   const w=text.length*12+14;
   peg(x-w/2,h-16,w,21,ink);pix(text,x,h-13,2,tone);
   if(warn||saving||e.suspicion>.07){
     peg(x-25,h+5,50,6,ink);peg(x-24,h+6,48*(warn||saving?1-e.cool/e.span:clamp(e.suspicion,0,1)),4,tone)
   }
 }
 if(e.hp<e.max){peg(x-25,h+12,50,6,ink);peg(x-24,h+13,48*e.hp/e.max,4,red)}
}
function fortForeground(){
 const cam=leftEdge();
 reliefCaption();
 const f=arc.fort,p=hero,n=f.noise,target=quietTarget();
 if(f.coin?.water)waterTrail(f.coin);
 else if(f.coin)saltIcon('coin',f.coin.x,f.coin.y,.51);
 if(n&&T-n.at<.44&&n.r>32){
   const k=(T-n.at)/.44;
   g.save();g.strokeStyle=n.kind==='coin'?gold:cold;g.lineWidth=2;g.globalAlpha=(1-k)*.51;
   g.beginPath();g.ellipse(n.x,n.y-14,n.r*k,45*k,0,0,rad);g.stroke();g.restore()
 }
 if(mode!=='play')return;
 const key=wasTouch?'Use':controller?'Y':'E';
 if(p.bind){
   const b=p.bind,x=clamp(p.x+p.face*21,cam+76,cam+frameWidth()-76),y=list[b.id].floor-179;
   const fill=1-b.left/b.duration;
   peg(x-66,y-10,132,36,ink);pix('Hold '+key,x,y-6,2,cream);
   peg(x-59,y+13,118,7,'#413654');peg(x-59,y+13,118*fill,7,cold);
   gem(x-59+118*fill,y+16,5,gold);return
 }
 const msg=target?(target.locked?'Wait for surf':!target.ready?'Crouch':target.above?'Hold '+key+' Drop':'Hold '+key+' Subdue'):
   p.drag!=null?'Dragging':p.sneak&&list.some(e=>e.dead&&!e.home&&abs(e.x-p.x)<82&&e.floor===p.y)?'Hold '+key+' Drag':
   p.sneak&&inCover(p.x,p.y)?'Concealed':'';
 if(msg&&(target||!focus)){
   const x=clamp(p.x,cam+112,cam+frameWidth()-112),y=clamp((target?target.e.floor:p.y)-191,105,505),w=msg.length*12+26;
   const col=target?.ready?gold:cold;
   box(x-w/2,y-11,w,35,ink,col);pix(msg,x,y,2,col)
 }
}
function drawPelican(p){
 if(p.wet||p.dash||p.sneak||p.wall||p.bind)return;
 const x=p.x-p.face*9,y=p.y-p.h*.68;
 shine(x,y,13,'#ff421677');gem(x,y,6,'#fa323d');
 for(let i=0;i<flags.returns;i++)star(x-4+i*8,y+10,2,gold)
}
