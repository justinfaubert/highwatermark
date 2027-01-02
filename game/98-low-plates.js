// A cell is a window onto one painting. Walk past its jamb and the
// neighbouring window is already there. Never dissolve two pictures.
function choirWindow(row,j,left,top,width){
 const cells=seaTiers[row][1],[l,key]=cells[j],r=cells[j+1]?.[0]??choirWidth;
 const t=row===1?surface-56:seaTiers[row][0],b=seaTiers[row+1]?.[0]||5760;
 if(r<=left||l>=left+width||t>=top+H||b<=top)return;
 const pic=art['choir'+key],eye=key==='Abyss';
 const scale=eye?1.09:1;
 const dw=Math.round(1774*scale),dh=Math.round(887*scale);
 const x=clamp((left+width*.5-l)/(r-l),0,1),y=clamp((top+360-t)/(b-t),0,1);
 let u=-(dw-width)*x,v=-(dh-H)*y;
 if(eye){
   u=clamp(width/2-(left+width/2-stillEye[0])*.27-774*scale,width-dw,0);
   v=clamp(379-308*scale+(stillEye[1]-top-360)*.29,H-dh,0)
 }
 g.save();g.beginPath();g.rect(l-left,t-top,r-l,b-t);g.clip();
 g.drawImage(pic,Math.round(u),Math.round(v),dw,dh);
 g.fillStyle=({Abyss:'#080f2412',Reef:'#03112c23',Foundry:'#051c3039',Drowned:'#020f282e',Nave:'#020e2861',Vault:'#0b0b2831',
   Drowned2:'#02122c2e',Drowned3:'#02122c33',Kilns:'#03142a30',Vault2:'#07102a22',Vault3:'#07102a1c',Foundry2:'#04162a26',Nave2:'#08082020'})[key];
 g.fillRect(0,0,width,H);
 if(eye){
   g.globalAlpha=settle01((deepPulse()-.44)*2.6);
   star(u+774*scale+clamp((hero.x-stillEye[0])*.03,-13,13),v+307*scale,4,'#e5faff')
 }
 g.restore()
}
function choirSky(left,top,width){
 const edge=surface-top;
 const divide=seaTiers[0][1][1][0],storm=left>=divide;
 // Translate slowly through the full western or eastern vista. No
 // repeated sun or second ship stern meeting itself in the clouds.
 for(const east of [false,true]){
   if(east?left+width<=divide:storm)continue;
   const far=east?art.choirEast:art.choirDusk;
   const shore=Math.round(Math.min(edge+31,229+edge*.385));
   const t=(left+width/2-(east?divide:0))/(east?choirWidth-divide:divide);
   const u=Math.round((1774-width)*clamp(t,0,1));
   g.save();g.beginPath();g.rect(east?Math.max(0,divide-left):0,0,east?width:divide-left,H);g.clip();
   g.drawImage(far,-u,shore-836);
   for(let y=Math.max(shore,0);y<Math.min(edge+52,H);y+=3){
     const f=(y-shore)/Math.max(1,edge-shore+52);
     const slide=clamp(u+Math.sin(T*1.3+y*.6)*f*13,0,1774-width);
     g.drawImage(far,slide,835+Math.floor(f*46+3*Math.sin(y*1.97+T)),width,2,0,y,width,3)
   }
   g.restore()
 }
}
function distantChoir(left,top,width){
 if(top<surface+56)choirSky(left,top,width);
 const post=seaTiers[0][1][1][0]-left;
 if(post>-100&&post<width+100&&top<surface){
   // A weather mast at the divide between evening and rain.
   g.save();g.translate(post,-top);
   const h=surface/1193;
   g.drawImage(seaSource('choirLands'),608,27,326,1206,-163*h,0,326*h,1206*h);
   for(const sign of [-1,1])line(0,0,sign*341,surface,'#1c1527',5);
   g.restore()
 }
 if(top+H<surface-56)return;
 g.save();
 if(top<surface+56){
   g.beginPath();g.moveTo(-8,H+3);
   for(let i=-8;i<=width+8;i+=4)g.lineTo(i,surfaceAt(i+left)-top);
   g.lineTo(width+8,H+3);g.clip()
 }
 for(let i=1;i<seaTiers.length;i++)for(let j=0;j<seaTiers[i][1].length;j++)choirWindow(i,j,left,top,width);
 g.restore();
 g.save();g.translate(-left,-top);
 for(let i=0;i<seaTiers.length;i++){
   const [t,group]=seaTiers[i],a=i===1?surface:t,b=!i?surface:seaTiers[i+1]?.[0]||5760;
   if(a>top+H+50||b<top-50)continue;
   if(i>1&&a>top-36&&a<top+H+36)seaConduit(left,left+width,a);
   for(let j=1;j<group.length;j++){
     const x=group[j][0];if(x<left-118||x>left+width+118)continue;
     const k=(i+j)%3;
     g.save();g.translate(x,a);
     line(0,0,0,b-a,'#030820',23);
     line(-5,0,-5,b-a,'#24506a',5);line(-8,0,-8,b-a,'#68949c',1);
     for(let y=0;y<b-a;y+=177){
       const h=Math.min(177,b-a-y);
       for(const z of [1,-1])line(-13,y+z*4,13,y+z*4,'#966844',3);
       if(h<100)continue;
       const q=(y/177%2?1:-1)*(16+k*7);
       g.strokeStyle='#0c1225';g.lineWidth=6;g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(q*3,y+88,0,y+h);g.stroke();
       g.strokeStyle=k===2?'#67403f':'#486573';g.lineWidth=2;g.stroke()
     }
     g.restore()
   }
 }
 g.restore()
}
function seaConduit(left,right,y){
 // Recessed pipe visible at the gaps. Its small dark profile, in
 // contrast to a solid shelf, leaves the approach to a passage clear.
 for(const [dy,c,w] of [[0,'#030b1f',15],[-4,'#37637c',3],[4,'#112f4e',2],[-6,'#538392',1]])
   line(left,y+dy,right,y+dy,c,w);
 for(let x=Math.floor(left/234)*234;x<right+48;x+=234){
   g.fillStyle='#111729';g.fillRect(x-7,y-11,14,22);
   g.fillStyle='#8b694e';g.fillRect(x-4,y-10,8,4);
   line(x+5,y-9,x+5,y+7,'#5c4543',2)
 }
}
// Alpha in the painted atlases has faint residual colour all the way
// to the edges. Suppress that veil once, retaining antialiased contours.
// Weak keys let HTTP room eviction release the cutouts too.
const seaCuts=new WeakMap();
const seaMasks=['choirLands','choirKarst','choirQuays','choirHands','choirLintel','choirRelics'];
const maskedSea=new Map();
function seaSource(key){return STREAM?maskedSea.get(key):seaAtlas(art[key])}

function seaAtlas(pic){
 if(seaCuts.has(pic))return seaCuts.get(pic);
 const el=document.createElement('canvas');el.width=pic.width;el.height=pic.height;
 const d=el.getContext('2d');d.drawImage(pic,0,0);
 d.globalCompositeOperation='destination-in';
 d.drawImage(pic,0,0);d.drawImage(pic,0,0);
 seaCuts.set(pic,el);return el
}
function seaTile(pic,k,x,y,w,h){
 g.drawImage(seaSource(pic),k%2*768,k<2?0:512,768,512,x,y,w,h)
}
// A few wide landings interrupt the rhythm of the spires. The feet
// still meet the walking top at the same height regardless of costume.
const shoreDress=new Map([
 [250,0],[1850,1],[3410,2],[5690,3],[7250,1],[7930,2],[9530,2],
 [13370,3],[14930,1],[15610,0],[18770,2],[21050,3],[23290,2],
 [26450,1],[27130,3],[30730,0],[32570,1],[34130,2],[36410,2],
 [38650,1],[41810,3],[44090,2],[45650,1]
]);
function spireStone(x,y,w,k){
 const mid=x+w/2,dress=shoreDress.get(mid);
 const left=[22,334,608,950][k],width=[284,281,326,288][k];
 const s=Math.min(1.24,w/(k===2?279:width));
 g.save();g.translate(mid,y);
 if(dress!=null){
   const size=w*1.045,dy=[108,137,596-512,595-512][dress]*size/768;
   if(dress!==1&&mid!==250){
     const h=w*(dress===2?.28:.34);
     g.drawImage(seaSource('choirLands'),left,32,width,1199,-width*.43*s,h,width*.86*s,1199*s);
   }else if(dress===1){
     // A broken bow still hangs from the crane.
     for(const a of [-1,1]){
       const u=a*w*.34;line(u,0,u*.65,-y,'#0f1225',6);line(u-2,0,u*.65-2,-y,'#aa7151',1.5)
     }
   }
   seaTile('choirQuays',dress,-size/2,-dy,size,size*2/3);
   if(!dress&&Math.cos(T*1.2+x)>.12)shine(-w*.19,w*.11,37,'#ff84265d');
 }else g.drawImage(seaSource('choirLands'),left,27,width,1206,-width*s/2,-6,width*s,1206*s);
 g.restore()
}
function boneCourse(block){
 const [x,y,r,b,kind]=block,w=r-x,h=b-y;
 if(!solidChoir(block))return;
 const f=soundEdge(x,y,r,b),odd=kind==='shell'||kind==='sieve'||kind==='sluice';
 g.save();g.translate(x,y);
 if(w<h){g.translate(0,h);g.rotate(-Math.PI/2)}
 const d=Math.min(w,h),len=Math.max(w,h),hash=Math.floor(x/147+y/41);
 const stone=kind==='reef'||(!odd&&d>318);
 if(stone){
   // Square-section foundations are built up in overlapping courses
   // of actual rock, including their irregular lips and cut ends.
   const n=Math.max(1,Math.round(len/Math.min(781,d*2.94)));
   const tw=len/n,ny=Math.max(1,Math.round(d/315)),th=d/ny;
   for(let j=ny-1;j>=0;j--)for(let i=0;i<n;i++){
     const k=(hash+i*3+j*7)%4;
     const dh=th*1.34;
     const tx=i*tw,sw=tw+Math.min(108,tw*.19),sx=tx-(sw-tw)*.5;
     g.save();
     if((hash+i)%3===1){g.translate(2*tx+tw,0);g.scale(-1,1)}
     seaTile('choirKarst',k,sx,j*th-dh*(k<2?.20:.114),sw,dh);
     g.restore()
   }
 }else{
   const slot=odd?1:w<h||y>3900?2:0;
   const [sy,hh]=[[6,221],[263,307],[592,272]][slot];
   const times=Math.max(1,Math.round(len/(5.9*d)));
   for(let i=0;i<times;i++){
     const tw=len/times,sw=clamp(hh*tw/d,400,1774);
     g.drawImage(seaSource('choirLintel'),(1774-sw)/2,sy,sw,hh,i*tw-7,-d*.105,tw+14,d*1.18)
   }
 }
 if(f){
   g.globalAlpha=f;g.strokeStyle=odd?gold:cold;g.lineWidth=4;g.strokeRect(0,0,len,d)
 }
 g.restore();
 if(odd&&kind!=='sluice')for(let a=y+65;a<b;a+=122)clockWheel((r+x)/2,a,30,-a)
}
function pilotLamp(x,y,lit=true,scale=1){
 g.save();g.translate(x,y);g.scale(scale,scale);
 poly([[-18,-17],[0,-34],[18,-17],[11,12],[0,26],[-11,12]],'#080d21');
 poly([[-14,-16],[0,-28],[14,-16],[8,12],[0,20],[-8,12]],ormolu(-28,48));
 poly([[-10,-14],[10,-14],[7,9],[0,15],[-7,9]],lit?'#ff8e28':'#197795');
 line(0,-10,0,9,lit?'#fffed6':cold,5);
 for(const v of [-16,11])line(-14,v,14,v,'#170e21',3);
 shine(0,-3,lit?65:44,lit?'#ff983779':'#39dbff62');
 g.restore()
}
// Galván's oil lamps, stove feed and three tide mains. The warm travelling
// highlight is in the water. It runs back up a riser after it is unbolted.
const serviceLine=[[1375,1540],[1375,2155],[1574,2288],[1574,2760],[1810,2950],[1810,3192],[1980,3290],[3940,3290],[4040,3390],[4040,3690],[4300,3910],[4920,3970]];
function copperRun(points,active){
 g.save();g.lineJoin='round';
 g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
 for(const [ink,w] of [['#091123',19],['#733a38',13],['#c17344',8],['#fed696',2]]){
   g.strokeStyle=ink;g.lineWidth=w;g.stroke();g.translate(-.75,-.75)
 }
 g.lineWidth=3;g.strokeStyle=active?'#a6ffdb':'#fff4a6';
 g.setLineDash([14,126]);g.lineDashOffset=-T*89;g.stroke();
 g.restore();
 for(const [x,y] of points)clockWheel(x,y,12,0)
}
function pipework(left,top,w){
 if(left<5100&&top<4170){
   copperRun(serviceLine,mainOpen(0));
   for(const [x,y] of [[1375,1640],[1574,2490],[1810,2950],[2460,3290],[3230,3290],[3940,3290],[4040,3680],[4640,3944]])
     pilotLamp(x,y,true,.72)
 }
 for(const [i,m] of seaMains.entries()){
   const {x,y,out,lip}=m,live=mainOpen(i);
   if(x<left-360||x>left+w+360||y<top-100||out>top+H+150)continue;
   for(const d of [-1,1]){
     const u=x+183*d;
     copperRun([[x+d*37,y],[u,y-86],[u,out+88],[x+d*282,out]],live);
     for(let a=out+146;a<y-115;a+=173){
       for(const off of [-4,4])line(u-12,a+off,u+12,a+off,'#0d1022',5);
       line(u-11,a,u+11,a,gold,5)
     }
     pilotLamp(u,lip-49,live,.81)
   }
   if(live)for(let j=0;j<156;j++){
     const v=(j*.357+T*(1+j%5*.14)*.24)%1;
     const u=x+Math.sin(j*57.6+v*.8)*(50+j%104),z=y-v*(y-out);
     line(u,z,u+1,z+6+j%32,j%4?'#79fbf59b':'#edffffa8',j%3?2:3)
   }
   shine(x,y,172,live?'#67fae57d':'#fa75318f');
   clockWheel(x,y,76,live?T*1.5:0);clockWheel(x,y,49,live?-T*2:0);
   facet(x,y,19,live?cold:'#ff6334');
   if(!live)star(x+22,y-35,6+Math.sin(T*4)*4,cream)
 }
}
