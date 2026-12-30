// Gaspar's lifeline. Distance runs from the fist (0) to the intake (1).
// The boy sends two small checks up the rope. Gaspar gives a longer draw
// back. They meet at the same beats as the catches in lockTick.
const haulCycle=8.4,haulCalls=[1.13,1.49,2.29];
function haulLoad(t,d){
 const tug=(start,rise,fall)=>{
   const age=t-start;
   return settle01(age/rise)*settle01((rise+fall-age)/fall)
 };
 const first=tug(haulCalls[0]-.29*d,.087,.213);
 const second=tug(haulCalls[1]-.29*d,.111,.293);
 const reply=tug(haulCalls[2]+.29*d,.223,.676);
 return {take:first*.78+second,reply,load:first*.73+second*.88+reply}
}
function tenderPose(p,now){
 const t=now%haulCycle,{take,reply}=haulLoad(t,0);
 const follow=haulLoad(t-.077,0);
 const bend=settle01((t-1.76)/.43)*settle01((2.42-t)/.22);
 const hold=settle01((t-1.12)/.28)*settle01((3.48-t)/.51);
 // Listen for a swimmer coming up beside the western jet. Look after
 // them on the ascent. A man minding a diver still puts the line first.
 const near=settle01((p.x-595)/155)*settle01((1490-p.x)/265);
 const returning=near*settle01((1430-p.y)/165);
 const surfaced=now-(p.reboundAt??-10);
 const flight=returning*settle01((1170-p.y)/272)*settle01((1.69-surfaced)/.49);
 const visitor=settle01((213-abs(p.x-563))/137)*settle01((1370-p.y)/174);
 const glance=settle01((t-4.13)/.51)*settle01((6.4-t)/.7);
 // A short nod as the boots come down on his side of the quay.
 const landed=now-(p.impactAt??-10);
 const nod=p.ground&&p.y===1160&&p.x<=992&&surfaced<2.95&&landed<surfaced?
   (1-hold)*settle01((landed-.046)/.153)*settle01((.53-landed)/.31):0;
 const look=(1-hold)*Math.max(visitor*.55,glance*.58,returning*.39+flight*.61)*(1-nod);
 const breath=Math.sin(now*2.19)*1.9;
 // Author in the native 512-pixel painting. The belt moves over planted
 // boots. His far elbow opens before the shoulder takes the strain.
 const lean=.012*breath+.083*follow.take+.167*bend-.153*follow.reply+.048*returning+.051*nod;
 const dx=6*follow.take+9*bend-14*follow.reply,dy=4*follow.take+14*bend+7*follow.reply;
 const arm=.19*take+.26*bend-.84*reply+.04*breath;
 const c=Math.cos(lean),s=Math.sin(lean);
 const point=(x,y)=>[222+dx+(x-222)*c-(y-235)*s,235+dy+(x-222)*s+(y-235)*c];
 const [ex,ey]=point(323,208);
 const a=lean+arm;
 const grip=[ex+65*Math.cos(a)-12*Math.sin(a),ey+65*Math.sin(a)+12*Math.cos(a)];
 const slack=haulLoad(t-.148,0);
 const swing=.15*(take-slack.take)+.21*(slack.reply-reply)+.021*Math.sin(now*2.51);
 return {look,dx,dy,lean,arm,grip,swing,point,nod}
}
const tenderScale=.328;
// Cut once at native scale. A second alpha pass removes the faint grey
// field outside the painting, including on file: loads without readback.
const tenderParts=(()=>{
 let plates;
 return ()=>{
   if(plates)return plates;
   function cut(x,y,w,h,path,index=1){
     const tile=document.createElement('canvas');
     tile.width=w;tile.height=h;
     const ctx=tile.getContext('2d');
     ctx.translate(-x,-y);ctx.clip(new Path2D(path));
     for(const op of ['source-over','destination-in']){
       ctx.globalCompositeOperation=op;
       ctx.drawImage(art.haulyard,index*512,0,512,508,0,0,512,508)
     }
     return ()=>g.drawImage(tile,x,y)
   }
   const head='M209 0H328V99L300 120L257 105L214 78Z';
   return plates={
     boots:cut(130,398,232,110,'M130 398H362V508H130Z'),
     legs:cut(122,231,190,184,'M122 231H312V415H122Z'),
     arm:cut(291,176,119,66,'M299 176H410V219L400 226L397 242H355L322 235H291Z'),
     coat:cut(107,33,243,267,'M107 33H219L234 74L284 100L320 94L350 176L325 198L307 207L303 239H286L276 267H244L222 251L217 300H132Z'),
     coil:cut(222,247,81,115,'M249 249L275 247L302 270L303 332L277 362L242 360L222 331V279Z'),
     down:cut(209,0,119,120,head),up:cut(209,0,119,120,head,2)
   }
 }
})();
function paintTender(body){
 const {dx,dy,lean,arm,grip,look,swing,point}=body;
 g.save();g.translate(481,996);g.scale(tenderScale,tenderScale);
 g.fillStyle='#120326a8';g.beginPath();g.ellipse(245,493,131,15,0,0,rad);g.fill();
 const part=tenderParts();
 // The boot tops overlap the gaiters. Allow the knee to fold with the
 // weight shift, tapering the translation to zero at the cuffs.
 part.boots();
 g.save();g.translate(0,403);
 g.transform(1,0,-dx/168,1-dy/168,0,0);g.translate(0,-403);
 part.legs();
 // Back the moving coil with a patch of the trousers.
 poly([[222,253],[299,252],[300,344],[270,364],[227,351]],'#221c29');
 g.restore();
 // Return bight between the two hands, behind the palm.
 const [x,y]=point(269,240);
 g.save();g.lineCap='round';
 for(const [size,color] of [[9,'#1a1022'],[5,'#b46d3e'],[2,'#ffd586']]){
   g.lineWidth=size;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);
   g.quadraticCurveTo(x+76+18*swing,280+dy+24*swing,grip[0],grip[1]);g.stroke()
 }
 g.restore();
 g.translate(222+dx,235+dy);g.rotate(lean);g.translate(-222,-235);
 // Far forearm, the last knot of the painted rope ending in his fist.
 g.save();g.translate(323,208);g.rotate(arm);g.translate(-323,-208);
 part.arm();
 g.restore();
 part.coat();
 g.save();g.translate(260,249);g.rotate(swing);g.translate(-260,-249);
 part.coil();
 g.restore();
 // Tilt around the visible ear. Change the profile at the turn of the
 // chin, while the gorget stays fixed to his shoulders.
 g.save();g.translate(249,73);g.rotate(-look*.55+(look>.48?.50:0)+body.nod*.18);g.translate(-249,-73);
 if(look>.48)part.up();else part.down();
 g.restore();g.restore()
}
function turningBlock(travel){
 // Riveted to the coping, the lower stay passes behind the drum.
 const bronze=g.createLinearGradient(960,1136,969,1154);
 for(const [pos,ink] of [[0,'#30122b'],[.36,'#7d3923'],[.5,'#e7ac54'],[.6,'#955234'],[1,'#30122b']])
   bronze.addColorStop(pos,ink);
 poly([[934,1161],[934,1152],[976,1126],[989,1148],[958,1161]],'#160c29');
 poly([[939,1158],[939,1151],[976,1129],[987,1147],[953,1160]],bronze);
 line(938,1151,971,1130,'#f4c669',1.5);
 line(939,1156,970,1136,'#381426',2.5);
 clockWheel(976,1139,19,travel/19);
 line(936,1159,956,1159,'#281127',7);
 line(936,1157,956,1157,'#f5ba62',1.5);
 for(const x of [939,948,955]){
   line(x,1158,x,1160,'#321527',3);
   line(x,1158,x,1159,'#ffdf84',1.5)
 }
}
function workingLine(paper){
 const body=tenderPose(hero,T),t=T%haulCycle;
 const [x,y]=body.grip;
 const handX=481+x*tenderScale,handY=996+y*tenderScale;
 const atWheel=haulLoad(t,.29);
 const travel=12*atWheel.take-26*atWheel.reply;
 const deck=u=>{
   const slack=1-haulLoad(t,.29*u).load;
   return [lerp(handX,976,u),lerp(handY,1119,u)+u*(1-u)*(13+129*slack)]
 };
 const over=u=>{
   const slack=1-haulLoad(t,.29+.26*u).load;
   const swell=surfaceAt(996)-surface;
   return [996+(7+swell*.29+3*Math.cos(3*T))*slack*Math.sin(Math.PI*u),lerp(1139,1450,u)]
 };
 const deep=u=>{
   const slack=1-haulLoad(t,.55+.45*u).load;
   let x=996-608*u*u,y=1450+500*u*(1.46-.46*u);
   const [flow]=dockFlow(x,y);
   const wake=hero.wet?settle01(1-dist(hero.x-x,hero.y-60-y)/170):0;
   const bow=4*u*(1-u)*slack;
   x+=bow*(Math.cos(T+u*6)*10+clamp(flow*.09,-36,48)+wake*clamp(hero.vx*.07,-38,38));
   y+=bow*(53+wake*clamp(hero.vy*.06,-40,40));
   return [x,y]
 };
 g.save();g.imageSmoothingEnabled=true;g.lineJoin='round';g.lineCap='round';
 const wet=surfaceAt(1000);
 const rope=new Path2D();
 rope.moveTo(handX,handY);
 for(let j=1;j<=24;j++)rope.lineTo(...deck(j/24));
 rope.arc(976,1139,20,-Math.PI/2,0);
 for(let j=1;j<=16;j++)rope.lineTo(...over(j/16));
 for(let j=1;j<=36;j++)rope.lineTo(...deep(j/36));
 const hemp=g.createLinearGradient(0,wet-8,0,wet+18);
 hemp.addColorStop(0,'#fac178');hemp.addColorStop(1,'#99d6c2');
 for(const [size,ink] of [[5,'#100d26'],[3.1,'#955238'],[1.75,hemp]]){
   g.lineWidth=size;g.strokeStyle=ink;g.stroke(rope)
 }
 g.save();g.setLineDash([1,5]);g.lineDashOffset=-travel;g.lineWidth=1.5;
 g.strokeStyle='#ffecbf99';g.translate(-.45,-.55);g.stroke(rope);g.restore();
 if(scrollYpx<1170){
   turningBlock(travel);
   paintTender(body);
   if(paper)for(let i=0;i<11;i++){
     const u=(i+3)/19,h=16+i*7%6;
     g.save();g.translate(...deck(u));g.rotate(.083*Math.cos(T*5+i)+travel*.012);
     g.fillStyle='#2b1124';g.fillRect(-6,0,13,h+1);
     const leaf=g.createLinearGradient(-6,0,6,h);
     leaf.addColorStop(0,'#ffdc81');leaf.addColorStop(.45,'#faf0bf');leaf.addColorStop(1,'#ce7443');
     g.fillStyle=leaf;g.fillRect(-5,0,11,h);
     for(let j=0;j<3;j++)line(-3,5+j*3,2-j,5+j*3,'#844022',1);
     line(0,-2,0,2,'#582322',3);line(0,-2,0,0,'#ffda7a',1);
     g.restore()
   }
 }
 if(scrollYpx+H>1880){
   // At the mouth the line vanishes down the throat, behind the moving
   // wheel. A small exhalation escapes after each check on the line.
   const [x,y]=deep(1);
   for(let i=0;i<4;i++){
     line(x+3*i,y-3,x+3*i+1,y+3,'#3c1929',3.5);
     line(x+3*i-1,y-3,x+3*i,y+2,'#ffb867',1.5)
   }
   for(let i=0;i<14;i++){
     const rise=t-(haulCalls[i%2]-.29)-Math.floor(i/2)*.022;
     if(rise<=0||rise>1.22)continue;
     const h=rise*(69+i*5),u=x+10*Math.sin(i*6.93+h*.05)+rise*(flags.divingMain?99:12);
     g.globalAlpha=settle01((1.22-rise)/.49)*.79;g.strokeStyle='#a9fafb';g.lineWidth=1.1;
     g.beginPath();g.arc(u,y-h,1+i%4,0,rad);g.stroke()
   }
 }
 // The line troubles the surface where it actually meets the tide.
 const [cross]=over((wet-1139)/311);
 const water=haulLoad(t,.43);
 for(let i=0;i<3;i++){
   const f=(T*1.32+i/3)%1,r=5+f*(21+water.load*24);
   g.globalAlpha=(1-f)*.84;g.strokeStyle='#cbfff9';g.lineWidth=1.5;
   g.beginPath();g.ellipse(cross,wet,r,r*.16,0,0,rad);g.stroke()
 }
 g.globalAlpha=1;
 for(let i=0;i<10;i++){
   const a=i*9.37,lift=water.load*(1+i%4);
   if(lift>.3)line(cross+lift*3*Math.cos(a),wet-lift*4,cross+lift*4*Math.cos(a),wet-lift*5,'#9afcf4da',1.4)
 }
 g.restore()
}
