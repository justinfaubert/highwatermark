// The same split-tail flying fish are pressed into the bell and both
// sides of the loft arch. Their wings fold flat at the waterline.
// These little scenes read the saved clocks and ledger only. A player
// coming back to a save should see the same delivery halfway up the wall.
function seaDot(x,y,w,h,c){
 g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)
}
function seaRing(x,y,r,k){
 g.save();g.globalAlpha*=.8*(1-k);
 for(let i=0;i<12;i++){
  const a=i*rad/12;
  seaDot(x+r*Math.cos(a)-2,y+r*.19*Math.sin(a),4,1,i%4?'#7eefff':'#fff3b8')
 }
 g.restore()
}
function wingSpray(x,y,time,dir){
 if(time<0||time>.8)return;
 seaRing(x,y,time*36,time/.8);
 for(let i=0;i<11;i++){
  const u=time*(1.85+i%5*.48);
  if(u>=1)continue;
  const h=u*(1-u)*(70-(i%4)*13);
  seaDot(x+u*dir*(i*5-21),y-h,i%3?1:2,2,i%3?'#94e9ff':'#ffedc4')
 }
}
function skipSchool(x,y,reach,rise,delay){
 const cycle=12.4,t=T+delay+cycle*2,back=Math.floor(t/cycle)%2;
 const dir=back?-1:1,at=back?x+reach:x;
 if(t%cycle>5.5)return;
 for(let i=0;i<3;i++){
   const clock=t%cycle-[1.5,2.05,3.1][i],duration=1.6-.16*i;
   const a=at+dir*i*12,b=at+dir*(reach-19*i),h=rise*(1-i*.19);
   wingSpray(a,y,clock,dir);wingSpray(b,y,clock-duration,dir);
   const q=clock/duration;
   if(q<=0||q>=1)continue;
   const xx=lerp(a,b,q),yy=y-4*h*q*(1-q);
   const tilt=Math.atan2((2*q-1)*4*h,abs(b-a));
   const spread=clamp(Math.min(q,1-q)*6,0,1);
   const strength=spread*(.9+.1*Math.sin(q*rad*5));
   const lift=Math.round(strength*14),snap=Math.round(3*Math.sin(q*rad*6));
   const shade='#142651',lapis='#237197',foam='#84ecec',ivory='#fff7cf';
   g.save();g.beginPath();g.rect(xx-42,y-2*h,84,2*h+1);g.clip();
   g.translate(Math.round(xx),Math.round(yy));g.scale(dir,1);g.rotate(tilt);
   if(i)g.scale(1-i*.13,1-i*.13);
   // The far wing, the two vibrating forks of the tail, then the flank.
   poly([[5,0],[-4,-lift-3],[-11,-lift-2],[-4,1]],lapis);
   line(4,0,-6,-lift,foam,1);
   for(const s of [-1,1]){
     poly([[-8,0],[-23,s*7+snap],[-17,snap],[-13,0]],shade);
     line(-10,0,-22,s*5+snap,s===1?foam:'#ffcc66',2)
   }
   poly([[18,0],[12,-5],[2,-7],[-14,-1],[-11,2],[6,7],[14,4]],shade);
   poly([[15,0],[8,-4],[3,-4],[-12,0],[4,4],[11,3]],lapis);
   poly([[16,0],[2,1],[-10,0],[5,5],[13,3]],foam);
   line(4,4,14,2,ivory,2);line(0,-4,9,-4,'#79dfff',1);
   line(6,-3,4,1,shade,1);line(4,1,6,4,shade,1);
   line(3,4,-3,7,'#ffc969',1);line(13,0,17,0,shade,1);
   if(lift>1){
    poly([[4,-1],[-4,-lift],[-12,-lift-2],[-22,-lift+4],[-17,-4],[-2,0]],shade);
    poly([[5,-2],[-2,-lift+1],[-15,-lift+4],[-10,-5]],lapis);
    for(let j=0;j<4;j++)line(4-j,-2,-3-5*j,Math.min(-3,1-lift+j*1.5),j?'#56cecf':ivory,1);
    line(-3,1-lift,-11,-lift,ivory,1);
    line(-11,-lift,-19,4-lift,'#ffce70',1)
   }
   seaDot(8,-3,4,4,'#ffb453');seaDot(9,-3,3,3,shade);seaDot(10,-3,1,1,ivory);
   g.restore();
   seaDot(xx-7,y+2,8,1,'#dcffffab');seaDot(xx-2,y+5,13,1,'#68caff85')
 }
}
// A wheel over the fish stair. The little carrier goes up hand over
// hand and slides back down empty. The kitchen shadow meets the load.
// Keep time across a trip to the Bell. Nico watches for the delivery.
const deliveryPhase=()=>T%19;
function marketBasket(t){
 const y=188,q=deliveryPhase();
 const ease=v=>{const u=clamp(v,0,1);return u*u*(3-2*u)};
 const pull=ease((q-1.3)/6.9),slack=ease((q-11.9)/3.05);
 const trolley=ease((q-7.3)/1.48)-ease((q-10.38)/1.55);
 const x=1408+Math.round(126*trolley);
 const travel=242*(pull-slack),tug=Math.sin(Math.PI*pull)*3*Math.sin(q*10);
 const bottom=465-travel+tug;
 const sway=Math.round(4*Math.sin(q*4)*Math.sin(Math.PI*(pull-slack))-4*Math.sin(Math.PI*trolley));
 const rim=x+sway;
 const dark='#241139',wood='#884329',golden='#f7983c',edge='#ffdf81';
 for(const [n,col] of [[8,dark],[5,wood],[1,edge]]){
   line(1398,y-12,1568,y-12,col,n);
   line(1470,y-12,1527,240,col,n)
 }
 for(const u of [1399,1459,1501,1540,1566]){
   seaDot(u-3,y-19,7,15,dark);seaDot(u-2,y-18,4,13,wood);
   seaDot(u-1,y-14,3,3,edge)
 }
 for(const [r,col] of [[13,dark],[11,golden],[9,wood],[7,dark],[3,edge]]){
   g.fillStyle=col;g.beginPath();g.arc(x+10,y,r,0,rad);g.fill()
 }
 for(let i=0;i<5;i++){
   const a=i*rad/5+travel/10;
   line(x+10,y,x+10+9*Math.cos(a),y+9*Math.sin(a),golden,1)
 }
 for(const [n,col]of [[3,dark],[1,edge]]){
   line(x+10,y-10,1611,y+14,col,n);
   line(x,y,rim,bottom-35,col,n);
   line(rim,bottom-35,rim-22,bottom,col,n);
   line(rim,bottom-35,rim+22,bottom,col,n)
 }
 seaDot(1605,y+9,10,10,dark);seaDot(1606,y+10,7,7,golden);
 seaDot(1608,y+12,4,4,dark);seaDot(1608,y+12,2,2,edge);
 g.save();g.translate(rim,Math.round(bottom));
 // A red tie on the rim repeats Nico's mark on a purchased net.
 poly([[-25,-2],[25,-2],[19,21],[-18,21]],dark);
 for(let i=0;i<5;i++){
   const r=22-i;
   seaDot(-r,i*4,2*r,3,i%2?wood:'#aa572a');
   for(let j=-r+(i%2)*3;j<r-3;j+=7)seaDot(j,i*4,5,1,golden)
 }
 for(let i=-14;i<=14;i+=7)line(i,0,i*.8,19,i%2?golden:wood,2);
 if(t.net){seaDot(12,1,6,15,'#ab1632');seaDot(13,2,3,11,'#ff5540')}
 const fill=ease((q-16.1)/1.3)+1-ease((q-8.7)/1.2);
 for(let i=0;i<5;i++){
   const h=Math.round((i%2?8:12)*fill);
   if(!h)break;
   const u=-17+i*7;
   poly([[u,0],[u-3,-h],[u+2,-h+3],[u+7,-h],[u+4,0]],'#195d87');
   line(u,0,u+1,-h+3,i%2?'#a4faff':'#fff6cf',2)
 }
 seaDot(-25,-2,51,5,dark);seaDot(-24,-1,49,2,edge);
 g.restore()
}
// One resident passes the kitchen panes. The mullions stay in front.
function litWindow(x,y,w,h,f){
 if(f<=0||f>=1)return;
 const u=Math.round(w*(f*1.7-.35)),v=Math.round(Math.sin(f*19));
 g.save();g.translate(x,y);g.beginPath();
 for(const i of [0,w/2+2])for(const j of [0,h/2+1])g.rect(i,j,w/2-3,h/2-2);
 g.clip();g.globalAlpha=.67;g.fillStyle='#4f2035';
 g.beginPath();g.arc(u,v+h*.41,h*.17,0,rad);g.fill();
 g.beginPath();g.ellipse(u,v+h*.92,w*.27,h*.35,0,0,rad);g.fill();
 g.restore()
}
function quayLife(t){
 const l=leftEdge(),r=l+frameWidth();
 if(l<460){
   litWindow(144,246,46,55,(T+4)%15/4);
   shine(331,331,52+Math.sin(T*5)*5,'#ff932743');
   // Blossoms shaken loose down the cobbler's stairs.
   for(let i=0;i<12;i++){
     const f=(T*.14+i*.513)%1;
     const x=44+(i%4)*119+f*54+14*Math.sin(f*16+i),y=157+(i%4)*27+f*(420-i%4*27);
     if(y<568)seaDot(x,y,2+Math.round(Math.sin(51*f)),2,i%3?'#ff9764':'#ff4842')
   }
 }
 if(r>1386){
   marketBasket(t);
   litWindow(1608,187,24,30,(deliveryPhase()-7.4)/3.6);
   litWindow(1708,247,32,45,(T+2)%22/4);
   shine(1640,343,48+Math.sin(T*5+.7)*4,'#ff932748')
 }
 skipSchool(723,457,167,73,0);
 // Each visible scupper has a miniature cataract and an independent
 // pattern of broken highlights. The quicker drops land below the quay.
 for(const x of [281,960,1632]){
   if(x<l-72||x>r+72)continue;
   for(let i=0;i<26;i++){
     const p=(T*(1.2+i%4*.2)+i*.331)%1;
     const ox=(i*19%40)-20,oy=655+Math.floor(p*p*46)+abs(ox)*.49;
     if(oy<699)seaDot(x+ox,oy,1+i%2,2+Math.floor(p*6),i%2?'#9bc8ffcf':'#6d85daaf')
   }
   for(let i=0;i<13;i++){
     const p=(i*.259+T*2.8)%1;
     seaDot(x+((i%2?-1:1)*p*(18+i*2)),703-p*(1-p)*(28+i),2,1+i%2,'#b9e6ffaa')
   }
 }
}
// The heat over Alma's stove carries the same little moths that orbit
// the sailmakers' lamps. A passing shoulder scatters them briefly.
function lampWings(x,y,i){
 const phase=T*(1.9+i%3*.35)+i*3.5;
 const d=abs(hero.x-x),n=clamp((108-d)/78,0,1)*clamp((212-abs(hero.y-y-102))/60,0,1);
 const v=clamp(abs(hero.vx)/310,0,1);
 const u=x+Math.cos(phase)*19+7*Math.sin(phase*3.2)+n*(x-hero.x)*.23;
 const h=y-7+Math.sin(phase*.7)*16+Math.cos(phase*1.09)*9-n*(12+v*42);
 const wing=1+Math.round(1.2+1.2*Math.sin(T*23+i));
 seaDot(u-wing,h-1,wing,2,'#ffd485');seaDot(u+1,h,wing,2,'#fff7b4');
 seaDot(u,h,1,2,'#6a3632')
}
function kitchenLife(t){
 skipSchool(31,520,215,100,.23);
 for(const [x,y]of [[24,247],[328,301],[625,266],[425,475],[569,454],[678,475]]){
  shine(x,y,32+Math.sin(T*3+x)*3,'#ff9f3c46')
 }
 lampWings(328,301,0);lampWings(569,454,1);lampWings(678,475,3);
 // Steam drifts left as the bell pulls cool air from the south.
 for(let i=0;i<17;i++){
   const p=(i/17+T*.39)%1;
   const x=469+Math.sin(p*9-T*1.2)*5+Math.sin(T+p*7)*4-p*p*32;
   const y=503-65*p;
   seaDot(x,y,3+Math.round(6*p),5,t.batch==='jar'?'#ffd7a321':'#fff9ea26')
 }
 for(let i=0;i<8;i++){
   const p=(i*.37+T*(1+i%3*.36))%1;
   const x=452+5*i+Math.sin(T*5+i)*2;
   const y=577-4*p*(1-p)*(8+Math.sin(i+T*8)*4);
   seaDot(x,y,3,3,'#ffd584b4')
 }
 const hot=clamp((Math.sin(T*13)+Math.sin(T*6.1)+2)/4,0,1);
 shine(471,572,44+hot*29,'#ff6d228b');
 // Condensation rolls off the wood into the dark between the piers.
 for(const x of [64,259,484,702,901]){
  const q=(T+x) % 3.7;
  if(q<.43)seaDot(x,608+q*q*500,2,5,'#9debffbc');
  if(q>=.43&&q<1.55)seaRing(x,702,(q-.43)*33,(q-.43)/1.12)
 }
}
function loftLife(t){
 // Match the tiny ship by the scales to a real return boat. Its
 // pennant stays up until Baltasar has settled with his partner.
 const active=t.freight!=null&&!t.paid;
 const docked=active&&freightDone(t.freight);
 const phase=docked?1:.5+.5*Math.sin(T*.21-1.8),dir=docked||Math.cos(T*.21-1.8)>0?1:-1;
 const x=373+phase*526,y=488+Math.sin(T*2)*1.4-23*phase;
 if(active||t.paid){
   const dye=['#ee5139','#72e2cf','#f8cf67'][t.freight]||cream;
   g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir*.45,.45);
   if(!liriaSkiff)liriaSkiff=paintLiriaSkiff();
   g.drawImage(liriaSkiff,-124,-140);
   for(let i=0;i<6;i++){
     const offset=(T*44+19*i)%84;
     seaDot(-84-offset,2+i*3,18+i*4,2,docked?'#aedaff63':'#a0deffcb')
   }
   if(active){
     poly([[-21,-112],[-76,-107+6*Math.sin(T*5)],[-21,-93]],dye);
     line(-22,-111,-71,-107+6*Math.sin(T*5),cream,2);
   }
   shine(-84,-51,33,'#ffd478ac');
   g.restore();
   if(docked){
     shine(1217,442,46+5*Math.sin(T*4),'#ffc14d66');
     seaDot(1217,390,3,11,'#603028');
     poly([[1219,390],[1236,391+3*Math.sin(T*5)],[1219,396]],dye)
   }
 }
 skipSchool(531,521,237,90,-.15);
 lampWings(375,254,5);lampWings(645,282,2);lampWings(898,248,9);
 for(const u of [100,307,547,759,973,1192]){
   for(let i=0;i<8;i++){
     const a=Math.sin(T*2+i*44+u);
     if(a<0)continue;
     seaDot(u+6*Math.sin(i+T*2)+i%3,667+i*6,Math.round(4+15*a),1,i%3?'#ffb55371':'#b3f7ff67')
   }
 }
}
// Bound at the middle, with a loose leading corner. For one moment
// the harbour light shines through the empty leaf.
function logLeaf(){
 const q=T%8.6;
 if(q<2.25||q>3.95)return;
 const f=(q-2.25)/1.7,a=Math.PI*f*f*(3-2*f);
 for(let i=0;i<32;i++){
   const p=i/32,b=a+.34*(1-p)*Math.sin(a);
   const x=640+32*p*Math.cos(b),y=507-5*Math.sin(Math.PI*p)-21*p*Math.sin(b);
   const h=16+2*p*Math.sin(a);
   const col=i===31?'#b26436':f<.45?'#ffebb6':f<.6?'#fff9dc':'#eeb364';
   seaDot(x,y,2,Math.ceil(h),col);
   if(f<.57&&i>4&&i<26&&i%4)for(const s of [4,8,12])seaDot(x,y+s,1,1,'#b3664d')
 }
}
// On a clear night the headland signals once, waits and signals twice.
// The lamps on the other shore answer in the same rhythm.
function seaSignal(delay){
 const v=T%12-delay;
 return Math.max(0,1-abs(v-2)/.55,1-abs(v-4)/.35,1-abs(v-4.92)/.35)
}
function headland(){
 const pulse=seaSignal(0);
 if(!pulse)return;
 g.save();g.globalAlpha=pulse;
 shine(39,383,22,'#ffc36480');seaDot(38,382,3,2,'#fff2b9');
 for(let j=0;j<9;j++)seaDot(37+2*Math.sin(13*j+T*1.5),407+j*j*.45,2+j%3,1,'#ffcd876f');
 g.restore()
}
function eyelidWindows(t,reveal){
 // Lift the cup and stay. Between the towers someone goes to bed.
 // At the last post the hero can hear about a pan tipped from a window.
 const q=(T-t.reveal)%22;
 const lamps=[[376,376],[402,351],[435,359],[477,319],[505,310],[548,277],[589,275],[604,242],[625,235],[659,219],[675,228],[700,186],[711,168],[743,120],[766,114],[788,91]];
 g.save();
 for(const [i,[x,y]]of lamps.entries()){
   const u=(q-i*.51+22)%22;
   const glow=clamp(Math.min(u*1.5,(15-u)*.75),0,1);
   if(!glow)continue;
   g.globalAlpha=reveal*glow;
   shine(x,y,10,'#e78f453e');
   seaDot(x,y,1,i%2?3:2,'#ffb675');
   if(i%3===0)seaDot(x+3,y,1,2,'#ff924f')
 }
 g.globalAlpha=reveal*(.4+.55*seaSignal(5));
 shine(426,218,16,'#ffad4f97');seaDot(425,217,2,3,'#ffd582');
 for(let i=0;i<18;i++){
   const u=(q-5.7-i*.028)/1.8;
   if(u<0||u>=1)continue;
   g.globalAlpha=.83*reveal*Math.sin(u*Math.PI);
   const x=426-u*33+Math.sin(i*37+u*5)*u*8,y=220+u*u*67;
   seaDot(x,y,1,1+Math.floor(u*2),i%5?'#94c9ef':'#ffd497')
 }
 g.restore()
}
let bitterOrange;
function paintOrange(){
 const icon=document.createElement('canvas');icon.width=19;icon.height=18;
 const b=icon.getContext('2d');
 const peel=['#351734','#992127','#c93a11','#ec5910','#ff8316','#ffb812','#ffdf57','#fff4b3'];
 for(let y=-8;y<=8;y++)for(let x=-9;x<=9;x++){
   const r=(x/9)**2+(y/8)**2;
   if(r>1.07)continue;
   const light=Math.sqrt(Math.max(0,1-r))*.78-(x+y)*.043;
   const k=r>.87?0:clamp(Math.round(light*5.2+.56+((x+y)&1)*.35),1,6);
   b.fillStyle=peel[k];b.fillRect(9+x,y+9,1,1)
 }
 b.fillStyle=peel[7];b.fillRect(5,4,3,2);b.fillRect(4,6,1,1);
 b.fillStyle='#619427';b.fillRect(7,0,3,3);b.fillRect(10,1,3,1);
 b.fillStyle=peel[2];b.fillRect(11,11,1,2);b.fillRect(13,9,1,1);
 return icon
}
// The wooden box remains on the bracket when the fruit goes into the
// cookpot. At least two leaves are still caught under the corner straps.
function cobblerBox(picked){
 if(leftEdge()>414)return;
 const edge='#331437',timber='#914128',veneer='#cf6d2c',brass='#f2a22e';
 g.save();g.translate(341,255);
 seaDot(-54,-18,108,18,edge);
 seaDot(-51,-16,102,15,timber);
 const sway=Math.sin(T*2.38)+Math.sin(T*3.4);
 function leaf(x,y,dir){
   const v=y-6+dir*sway;
   poly([[x,y],[x+dir*6,v-2],[x+dir*14,v],[x+dir*7,v+5]],'#1e3524');
   line(x,y-1,x+dir*12,v,'#709a2e',2);
   line(x+dir*4,v+1,x+dir*10,v,'#c8ca39',1)
 }
 if(!picked){
   if(!bitterOrange)bitterOrange=paintOrange();
   for(const [x,y]of [[-17,-33],[0,-36],[16,-32],[-36,-27],[-8,-27],[28,-24],[41,-21],[-25,-21],[6,-22],[-45,-18],[-10,-16],[19,-17]]){
     if(y< -24)leaf(x,y-7,x>1?1:-1);
     g.drawImage(bitterOrange,x-9,y-9)
   }
   leaf(-33,-27,-1);leaf(19,-23,1)
 }
 for(const y of [-15,-7]){
   seaDot(-53,y,106,6,timber);seaDot(-53,y,106,3,veneer);seaDot(-53,y,105,1,brass);
   for(let i=0;i<5;i++)seaDot(i*19-47,y+3,10,1,'#773423')
 }
 for(const x of [-50,-27,24,47]){
   seaDot(x-1,-16,7,16,edge);seaDot(x,-16,4,15,'#733637');
   seaDot(x+2,-15,2,14,brass);seaDot(x,-14,2,2,cream);seaDot(x,-6,2,2,cream)
 }
 leaf(43,-15,1);leaf(-35,-14,-1);
 g.restore()
}
