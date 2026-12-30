// The lip of the Saltwood cataract, in room coordinates. The falls
// are a second, nearer tier of the same tributary seen from the road.
// Only the wet rock faces, roots and mineral veins are baked. Keep the
// moving parts on the game clock so that the river stops with the menu.
const gorgeArt=(()=>{
 const banks=new Map();
 const round=Math.round;
 const mod=(x,m)=>x-Math.floor(x/m)*m;
 function rockBank(w,h,seed){
   if(banks.has(seed))return banks.get(seed);
   const tile=document.createElement('canvas');
   tile.width=w+120;tile.height=h+28;
   const ctx=tile.getContext('2d');
   ctx.translate(60,0);
   let k=seed;
   const pick=n=>(k=(Math.imul(1664525,k)+1013904223)>>>0)/4294967296*n;
   function facet(col,...pts){
     ctx.fillStyle=col;ctx.beginPath();
     for(let i=0;i<pts.length;i+=2)ctx.lineTo(round(pts[i]),round(pts[i+1]));
     ctx.closePath();ctx.fill()
   }
   // The wide columns taper to broken ribs of slate. Short, pale facets
   // take reflected light from the estuary, then sink into the spray.
   ctx.fillStyle='#040720';ctx.fillRect(34,18,w-68,h);
   // A runner climbing down into the city has a solid riser all the
   // way to the new forest floor. Carry the mass behind that last rib.
   if(seed===221){
     ctx.fillRect(w-99,29,99,h);
     facet('#071632',w-24,55,w+11,45,w+6,107,w+3,233,w-13,250)
   }
   const blues=['#050821','#101938','#15294d','#174163','#236082','#439abc','#71d7da'];
   function column(x,y,a,t,d,lit){
     const z=x+d,u=y+t;
     facet(blues[0],x-a,y,x+a,y,z+a,u-5,z,u+16,z-a,u);
     facet(blues[lit+1],x-a+2,y,x+a,y,z+a*.7,u-9,z-a+3,u);
     facet(blues[lit+2],x-a+2,y,x+.4*a,y,z-.35*a,u-17,z-a+4,u-4);
     facet(blues[lit+3],x-a+2,y,x-.45*a,y,z-a+2,u-9);
     facet(blues[1],x+.33*a,y,x+a,y,z+a*.7,u-9,z+.4*a,u-7,z+.14*a,u*.4+y*.6);
     facet(blues[lit+4],x-a+2,y,x-a+4,y+11,z-a+3,u-11);
     for(let j=0;j<a*2;j++){
       const q=pick(.86),r=pick(1.8)-.9,s=pick(.13),v=x+d*q+a*r,b=y+t*q;
       facet(blues[pick(1)<.56?0:lit+(r<-.5?4:2)],v,b,v+pick(4),b-2,v+d*s,b+t*s)
     }
     const p=y+.11*t;
     facet(blues[1],x-a,p,x-.3*a,p-9,x+a,p-5,x+.3*a,p-3,x-.14*a,p+8);
     facet(blues[lit+3],x-a,p-1,x-.3*a,p-10,x+a,p-6,x-.3*a,p-7)
   }
   for(let side=0;side<2;side++){
     ctx.save();
     if(side){ctx.translate(w,0);ctx.scale(-1,1)}
     for(let y=h-23;y>0;y-=55+pick(29)){
       const setback=10+17*Math.sin(4*y/h)+pick(14);
       for(let x=w*.5;x>setback-19;){
         const a=10+pick(19);
         column(x,y,a,61+pick(65),-10+pick(22),x<setback+36?1:0);
         x-=a*(.85+pick(.8))
       }
     }
     ctx.restore()
   }
   if(seed===221){
     ctx.save();ctx.translate(w,0);ctx.scale(-1,1);
     column(12,144,13,111,2,1);
     column(18,83,18,101,-7,1);
     column(6,37,17,104,8,1);
     ctx.restore()
   }
   // The exposed roots repeat the forked shapes of the walking surface.
   // Use the transparent interiors of the grove sheet, leaving the outer
   // silhouette free to break against the mist.
   const cover=ctx.createLinearGradient(0,21,0,h);
   cover.addColorStop(0,'#05051be8');cover.addColorStop(.47,'#16032461');cover.addColorStop(1,'#040b2272');
   ctx.globalCompositeOperation='source-atop';ctx.fillStyle=cover;ctx.fillRect(-55,0,w+110,h);
   ctx.globalCompositeOperation='source-over';
   for(let i=0;i<w;i+=133){
     const width=Math.min(w-i,135);
     ctx.drawImage(art.grove,692+Math.floor(pick(635)),238,width,127,i,12,width,91+pick(50))
   }
   for(let i=0;i<2;i++){
     ctx.save();if(i){ctx.translate(w,0);ctx.scale(-1,1)}
     for(let n=0;n<5;n++){
       const x=6+n*14,y=29+pick(52),length=61+pick(123);
       ctx.drawImage(art.grove,462,215,21,255,x-8,y,12+pick(11),length);
     }
     const f=pick(56);
     // Follow the fern's actual leaf tips. A rectangular cut would
     // carry the straight edge of its source log into the spray.
     const leaves=(u,y,scale)=>{
       ctx.save();ctx.translate(u,y);ctx.scale(scale,scale);
       ctx.translate(-802,-643);
       ctx.beginPath();
       for(const [x,v] of [[764,616],[772,611],[768,598],[780,592],[799,591],
         [813,598],[815,603],[826,598],[839,592],[857,591],[864,597],[863,606],
         [846,611],[859,617],[880,625],[869,643],[843,645],[833,652],[795,655],
         [787,647],[781,634],[762,628],[756,639],[754,628]])ctx.lineTo(x,v);
       ctx.closePath();ctx.clip();ctx.drawImage(art.grove,743,585,140,80,743,585,140,80);
       ctx.restore()
     };
     leaves(24,125+f,i?.55:.72);
     if(seed===221&&i)leaves(7,128,.62);
     if(i)leaves(41,175+f,.41);
     ctx.drawImage(art.grove,464,236,21,240,16,124+f,14,87);
     ctx.restore()
   }
   // Narrow wet veins at the base catch the first light.
   ctx.globalCompositeOperation='source-atop';
   for(let j=0;j<120;j++){
     const x=pick(w),y=h-27-pick(74);
     const lift=pick(4)+1;
     ctx.fillStyle=j%6?'#42669a6b':'#54cccc80';
     ctx.fillRect(round(x),round(y),1,round(lift))
   }
   banks.set(seed,tile);
   return tile
 }
 let ledge;
 function cliff(){
   if(ledge)return ledge;
   ledge=document.createElement('canvas');
   ledge.width=530;ledge.height=214;
   const ctx=ledge.getContext('2d');
   ctx.drawImage(art.wood,251,570,530,214,0,0,530,214);
   const tint=ctx.createLinearGradient(0,26,0,157);
   tint.addColorStop(0,'#18134e25');tint.addColorStop(.4,'#15154f50');tint.addColorStop(1,'#03335666');
   ctx.fillStyle=tint;ctx.fillRect(0,0,530,214);
   // Ease the tree line and both ends back into the lower layer of mist.
   // A one-pixel mask per column keeps the falls free of straight seams.
   const coverage=document.createElement('canvas');
   coverage.width=530;coverage.height=214;
   const brush=coverage.getContext('2d');
   for(let i=0;i<530;i++){
     const u=i-222,v=Math.abs(u);
     const edge=clamp((245-v)/83,0,1);
     const top=Math.min(195,17+v*.59+Math.sin(u*.12)*3+Math.sin(u*.39)*1.8+Math.sin(u*2.2)*1.6);
     const mask=brush.createLinearGradient(0,top,0,top+16+v*.15);
     mask.addColorStop(0,'#0000');mask.addColorStop(1,'#000');
     brush.fillStyle=mask;brush.globalAlpha=edge;
     brush.fillRect(i,0,1,214)
   }
   ctx.globalCompositeOperation='destination-in';
   ctx.drawImage(coverage,0,0);
   return ledge
 }
 function tier(x,y,s,reverse){
   g.save();g.translate(round(x),y);g.scale(reverse?-s:s,s);
   g.translate(-473,-614);
   g.drawImage(cliff(),251,570);
   for(let i=0;i<72;i++){
     const t=(T*(.49+.034*(i%9))+i*.328)%1;
     const dx=i*17%29-14;
     const u=473+dx*(.83+.29*t),v=614+t*t*147;
     g.fillStyle=i%4===1?'#c3faff70':'#60cefe52';
     g.fillRect(round(u),round(v),1,1+round(t*9))
   }
   // Drift coming off the two plumes.
   g.fillStyle='#9ae6f85e';
   for(let j=0;j<74;j++){
     const age=(T*(.48+j%3*.06)+j*.754)%1;
     const jitter=Math.sin(j*5.43+age*3);
     const a=473+22*Math.cos(j*27)+age*(31+11*jitter);
     const b=719+7*jitter-age*(11+((j*37)%24));
     g.fillRect(round(a),round(b),1,1)
   }
   g.restore()
 }
 function back(){
   const l=forestLeft()-4800,r=l+forestWidth();
   if(r<4110)return;
   g.save();g.imageSmoothingEnabled=true;
   // This bench of rock passes a little slower than the nearby banks.
   const west=5330+(l-4850)*.36,east=6680+(l-6200)*.44;
   if(west+640>l&&west-500<r)tier(west,409,2.28,false);
   if(east+490>l&&east-590<r)tier(east,531,1.54,true);
   const fog=g.createLinearGradient(0,550,0,695);
   fog.addColorStop(0,'#00b9d700');fog.addColorStop(.59,'#0096b57d');fog.addColorStop(1,'#07264b');
   g.fillStyle=fog;g.fillRect(4390,550,3260,159);
   g.imageSmoothingEnabled=false;
   if(l<6220&&r>5610)g.drawImage(rockBank(490,301,37),5610,415);
   if(r>7090)g.drawImage(rockBank(490,315,221),7100,405);
   g.restore()
 }
 function front(){
   const l=forestLeft()-4800,r=l+forestWidth();
   if(r<4765||l>7300)return;
   g.save();g.imageSmoothingEnabled=false;
   const start=Math.max(4875,Math.floor((l-60)/5)*5),width=Math.max(0,Math.min(7195,r+30)-start);
   const sea=g.createLinearGradient(0,665,0,726);
   sea.addColorStop(0,'#57eced');sea.addColorStop(.17,'#0089ac');sea.addColorStop(.33,'#063056');
   sea.addColorStop(.67,'#040e2a');sea.addColorStop(1,'#02051b');
   // Short white combs ride two longer wave trains. Draw from the
   // same stationary grid when the runner moves or the lens widens.
   const surface=x=>676+round(Math.cos(.044*x-T*3)*2.8+Math.sin(.14*x-T*7)*2);
   g.fillStyle=sea;
   g.beginPath();g.moveTo(start,731);
   for(let x=start;x<start+width+6;x+=5)g.lineTo(x,surface(x));
   g.lineTo(start+width,731);g.fill();
   const cols=['#3985a6','#1cb2c7','#b9fbf7','#57d4e8','#0e627b','#069fb6'];
   g.save();g.clip();
   for(let i=0;i<1040;i++){
     const layer=i%16;
     const x=4825+mod(i*237+(111+10*layer)*T,2450);
     if(x<start||x>r+5)continue;
     const y=675+layer*2.48+3*Math.sin(i*34+T*5);
     g.fillStyle=layer<3?cols[i%4]:cols[i%3+3];
     g.globalAlpha=layer<4?.88:.58;
     const span=6+i*13%32;
     g.fillRect(round(x),round(y),span,layer<4?3:1);
     if(layer%3===0)g.fillRect(round(x)+span-5,round(y)+2,10,1)
   }
   g.restore();
   for(let x=start;x<start+width+2;x+=5){
     const y=surface(x);
     g.fillStyle=y<675?'#b2f8ed':'#48c1db';g.fillRect(x,y,5,2);
     if(y<674)g.fillRect(x-3,y-1,6,2)
   }
   g.restore();
   // Backlit blades in front of the foam. The sockets of the stones
   // cover the stops on the two banks and break up the darkest water.
   for(const [x,dir] of [[4880,1],[5685,-1],[6155,1],[7190,-1]]){
     if(x<l-114||x>r+114)continue;
     g.save();g.translate(x,723);g.scale(dir,1);
     for(let j=0;j<18;j++){
       const u=10+j*3,v=-13-j*19%38;
       const t=round((4+4*seaBreeze(x))*v/32);
       g.fillStyle=j%4===1?'#0a3450':'#040927';
       g.beginPath();g.moveTo(u-8,0);g.lineTo(u-t-8,v+9);g.lineTo(u-t,v);
       g.lineTo(u-1,v+9);g.lineTo(u-4,0);g.fill()
     }
     const width=x===5685?.8:1;
     g.scale(width,width);
     g.beginPath();
     for(const [u,v] of [[-58,14],[-54,-5],[-32,-20],[-22,-29],[-7,-31],[9,-41],[24,-39],
        [34,-33],[37,-26],[44,-17],[64,-7],[72,12]])g.lineTo(u,v);
     g.closePath();g.clip();
     g.drawImage(art.grove,690,948,118,46,-58,-46,132,54);
     g.fillStyle='#03133754';g.fillRect(-60,-50,140,55);
     g.restore()
   }
   for(const x of [4890,5670,6160,7160]){
     if(x<l-100||x>r+100)continue;
     for(let i=1;i<68;i++){
       const t=(i*.671+T*(1.03+i%6*.13))%1;
       const a=x+((i*53%81)-38)*(1+t)+t*13,b=684-4*t*(1-t)*(7+i*37%42);
       g.fillStyle=cols[i%4];g.fillRect(round(a),round(b),2+i%3,i%2+2);
       if(i%4===0)g.fillRect(round(a)-2,round(b)+4,2,2)
     }
   }
 }
 return {back,front}
})();
function drawGorgeBack(){g.save();g.translate(4800,0);gorgeArt.back();g.restore()}
function drawGorgeFront(){g.save();g.translate(4800,0);gorgeArt.front();g.restore()}
