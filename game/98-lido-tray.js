// The head on both sides has the same long hooked nose. Move the
// tray parallel to the coin to examine its underside.
function lidoEmperor(x,y,mirror){
 g.save();g.translate(x,y);g.scale(1,mirror?-.68:1);
 for(const [r,fill] of [[39,'#300d29'],[37,ormolu(-37,74)],[33,'#663129'],[31,ormolu(31,-54)]]){
   g.fillStyle=fill;g.beginPath();g.arc(0,0,r,0,rad);g.fill()
 }
 for(let i=0;i<32;i++){
   g.save();g.rotate(rad*i/32);g.fillStyle=i%2?cream:'#764027';g.fillRect(-1,-35,2,3);g.restore()
 }
 const head=[[-20,18],[-8,8],[-13,1],[-17,-9],[-13,-17],[0,-22],[11,-16],[13,-8],[21,2],[15,3],[15,11],[6,11],[10,19],[-6,22]];
 poly(head,'#60212c');g.translate(-2,-2);poly(head,'#ffc354');
 line(0,-21,11,-15,cream,2);line(10,-16,13,-7,cream,3);line(8,-7,11,-6,'#672316',3);
 for(let i=0;i<6;i++){
   const u=-14+i*3,v=-2-i*3;
   line(u,v,u-3,v-6,'#a45631',4);line(u+1,v,u-2,v-5,cream,2)
 }
 line(-13,18,-2,12,'#9c4224',2);
 g.restore()
}
function lidoLookingGlass(h){
 const s=h.lidoNight,dx=hero.x-1183;
 if(!s.tray||s.deal!=='open'||mode!=='play'||!hero.ground||abs(dx)>129)return;
 const good=abs(dx)<=33,bright=clamp(1-abs(dx)/114,.23,1);
 g.save();g.translate(953,225);
 g.globalAlpha=clamp((129-abs(dx))/24,0,1);
 const oval=(x,y,w,h,fill)=>{
   g.fillStyle=fill;g.beginPath();g.ellipse(x,y,w,h,0,0,rad);g.fill()
 };
 for(const [r,fill] of [[143,'#070723'],[140,ormolu(-140,280)],[137,'#652440'],[135,ormolu(-135,270)],[131,'#111533']]){
   oval(0,0,r,r*.82,fill)
 }
 g.save();g.clip();
 g.drawImage(art.lidoFaces,651,316,251,205,-136,-113,272,226);
 g.fillStyle='#090e3594';g.fillRect(-138,-117,276,234);
 const y=-36+Math.sin(5.1*T)*6;
 lidoEmperor(0,y,false);
 g.translate(dx*.84,53);
 for(const [w,r,fill] of [[98,44,'#080930'],[96,42,enamel(-40,80,['#d5c9ff','#5a6b9e','#cdfeff','#7867aa'])],[92,36,'#383758'],[88,34,enamel(-34,68,['#417797','#19254e','#8eb1ca'])]]){
   oval(0,0,w,r,fill)
 }
 g.save();g.clip();g.globalAlpha*=bright;
 lidoEmperor(-dx*1.45,-4-(y+36)*.49,true);
 g.restore();
 star(-88,-16,5,'#dbffff');
 if(good)shine(0,0,54,'#ffcb4c63');
 g.restore();
 const caption=good?'Two heads':dx<0?'Edge right >':'< Edge left';
 lacquerStrip(-98,113,196,36);pix(caption,0,106,2,good?gold:cream);
 g.restore()
}
