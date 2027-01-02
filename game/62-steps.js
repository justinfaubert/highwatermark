// Shares the two contacts in every painted running cycle. Keep footsteps
// audible on a loud landing but give a crouch or a soft sole its own voice.
function floorVoice(p,y){
 if(inWard())return place==='assay'||place==='alcove'||place==='supper'||place==='lucero'&&y===375?'wood':'tile';
 if(onLine())return y<1176?'wood':'stone';
 if(inFulling())return y<fullFloor?'wood':'tile';
 if(place==='wood')return pathMaterial({x:p.x,y});
 if(place==='roofs'){
   if(y===1330||y===1180||y===740)return 'stone';
   return [708,420,1091,1248,1166,719,552].includes(y)?'wood':'tile'
 }
 if(place==='shore'||place==='loft'||place==='lowerBell'||place==='liria'&&y<584||
    place==='hotel'&&p.x>670||place==='weighHouse'&&y<610)return 'wood';
 return 'stone'
}
function bootContact(p,floor){
 if(p===hero)p.treadAt=T;
 const landing=floor!=null;
 if(p===hero&&landing&&!p.wet){p.impactAt=T;p.impactSpeed=p.vy}
 if(inWood()&&(floor??p.y)===628&&p.x>2650&&p.x<3540){p.fordAt=T;p.fordX=p.x;for(let k=-4;k<=4;k++)fx(p.x,606,k*23,-116+7*abs(k),.19,'spray',cold,2)}
 if(p===hero&&onLine())lineFoot(p,floor);
 if(!landing&&inFort())p.lastFoot=T;
 if(p.wet)return;
 if(p===hero&&inWood()&&!landing&&!p.strolling){
   const site=pathMaterial(p);
   if(site==='soil'||site==='moss')for(let i=0;i<3;i++){
     const d=-p.face;
     fx(p.x+d*(3+i*4),p.y-3,d*(44+16*i),-64-i*27,.16+i*.044,'grit',i===1?'#deb54a':'#84b647',2+i%2)
   }
 }
 const soft=(worn('felt')?.61:1)*(worn('cork')?(landing?.37:.82):1)*
   (landing&&held('down')?.48:1);
 SFX.play(landing?'land':'step',{
   surface:floorVoice(p,floor??p.y),soft,
   weight:landing?clamp(.48+p.vy*.00068,.63,1.16):clamp(abs(p.vx)/370,.54,1),
   pitch:which==='silvio'?.935:1
 })
}
