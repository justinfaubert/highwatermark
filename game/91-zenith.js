// Two separate matte planes meet in the twilight band. A narrow feather
// replaces the zenith of the distant mountain plate as the camera rises.
// Nothing here depends on the actor. Rebuilding the cache costs one frame.
const highArt=(()=>{
 let sheets;
 function prepare(){
   if(sheets)return sheets;
   function plate(src){
     const tile=document.createElement('canvas');
     tile.width=src.width;tile.height=src.height;
     const ctx=tile.getContext('2d');ctx.drawImage(src,0,0);
     return [tile,ctx]
   }
   const [grove,land]=plate(art.wood);
   const fade=land.createLinearGradient(0,0,0,199);
   fade.addColorStop(0,'#0000');fade.addColorStop(.34,'#0002');fade.addColorStop(1,'#000');
   land.globalCompositeOperation='destination-in';
   land.fillStyle=fade;land.fillRect(0,0,grove.width,grove.height);
   const [towers,ctx]=plate(art.oriel);
   // Expand the limited alpha range of the new sheet in the compositor.
   // The native atlas is left intact. Preserve light between the rails.
   const px=ctx.getImageData(0,0,towers.width,towers.height);
   const rgba=px.data;
   for(let i=3;i<rgba.length;i+=4){
     const a=rgba[i-3],b=rgba[i-2],c=rgba[i-1],lo=Math.min(a,b,c);
     const luma=settle01((236-lo)/66);
     rgba[i]=255*settle01((rgba[i]-204)/32)*luma;
     if(i%6144>3648){rgba[i-3]*=.75;rgba[i-2]*=.85}
   }
   ctx.putImageData(px,0,0);
   // Shadow the lower stone, retaining opacity all the way to the foot.
   const [shade,shadow]=plate(towers);
   shadow.globalCompositeOperation='source-atop';
   shadow.fillStyle='#071e42a6';shadow.fillRect(0,0,shade.width,shade.height);
   return sheets={grove,towers,shade}
 }
 return prepare
})();
function highForest(left,right){
 const sheet=highArt().towers;
 // Behind a break in the old road, the last few piers have survived.
 // Use a separate parallax plane so they cannot be mistaken for ledges.
 const y=forestTop(),sway=Math.max(-1800,y+270)*.24;
 for(const [x,h,k] of [[5370,516,.50],[5570,464,.50],[5740,435,.54],[8320,410,.57],[8520,382,.58],[8810,357,.56]]){
   const u=x+(left+660-x)*.27;
   if(left>u+180||right<u-180)continue;
   g.save();g.globalAlpha=.44;g.translate(Math.round(u),Math.round(720-h+sway));
   g.scale(k,k);g.drawImage(sheet,68,16,408,998,-204,0,408,998);g.restore()
 }
}
function paintCrowns(left,right){
 let tile=highArt().towers;
 const top=forestTop(),bottom=top+H/forestZoom();
 const stamp=(sx,sy,sw,sh,x,y,w,h)=>g.drawImage(tile,sx,sy,sw,sh,Math.round(x),Math.round(y),Math.round(w),Math.round(h));
 for(const {x,y,w,kind,dir} of crowns){
   if(x>right+152||x+w<left-152||y-530>bottom)continue;
   const h=653-y,mid=x+w/2;
   g.save();g.translate(mid,y);g.scale(dir,1);
   if(kind==='pier'||kind==='tower'){
     tile=highArt().towers;
     const lookout=kind==='tower',k=lookout?w/217:w/388;
     const sx=lookout?566:68,sy=lookout?298:52,sw=lookout?286:408;
     const a=lookout?400:310,b=lookout?746:540;
     // Set the cap, extend a single shaft and seat it into the ground.
     const footH=(1013-b)*k,neck=(a-sy)*k;
     if(h>neck+footH+28){
       stamp(sx,0,sw,a+1,-sw*k/2,-sy*k,sw*k,a*k+1);
       tile=highArt().shade;
       const count=Math.max(1,Math.round((h-neck-footH)/((b-a)*k)));
       for(let i=0;i<count;i++){
         const size=(h-neck-footH)/count;
         stamp(sx,a,sw,b-a,-sw*k/2,neck+i*size,sw*k,size+1)
       }
       stamp(sx,b,sw,1013-b,-sw*k/2,h-footH,sw*k,footH)
     }else stamp(sx,0,sw,1013,-sw*k/2,-sy*k,sw*k,1013*k)
     if(lookout){
       // Solar sight. The moving specular glint points to the interaction.
       const tag=x<1500?'penny':'meridian';
       if(!arc.journey.notes.includes(tag)){
         shine(0,-94*k,59,'#f8a22c8f');star(0,-94*k,4+3*Math.sin(T*3),cream);
         if(tag==='penny'){
           box(-33,-39,66,37,'#3e1620','#ca6a2d',3);
           g.fillStyle=gold;g.fillRect(-33,-29,66,5);gem(0,-23,7,cream)
         }
       }
     }
   }else{
     // Keep the fork and crown together. The trunk is rendered behind
     // the deck, so an upper landing can still be read from the road.
     tile=highArt().towers;
     if(kind==='tree'){
       const sw=w*1.53;
       if(x===9196)g.translate(-90,0);
       stamp(912,1,620,1016,-sw*.41,-61,sw,h+57);
       if(x===9196)g.translate(90,0)
     }else if(kind==='branch'){
       // An outrigger grows out from a neighbour, leaving the channel
       // clear. Bracket it to the limb instead of running a trunk through water.
       if(x<9300)trunk(w*.13,h-5,h+105,true,dir===1);
       else{
         // Forks above the water return to the same three trees as the banks.
         const target=x<10000?9610:x<11100?10756:12210;
         const u=(target-mid)*dir;
         g.save();g.translate(u,305-y);
         g.rotate(Math.atan2(-u,282-y));trunk(0,0,Math.hypot(u,285-y)+115,true,false);
         g.restore()
       }
     }else{
       // The end of a limb grows back towards the nearest upright.
       const sign=(x%3===0?-1:1);
       g.save();g.scale(sign,1);g.translate(-w*.17,0);
       if(h<470)g.drawImage(art.grove,380,490,266,516,-92,-15,217,h+16);
       else trunk(12,h-7,h+97,1);
       g.restore()
     }
     g.globalAlpha=1;const k=(w+60)/840;
     g.drawImage(art.grove,660,411,870,253,-w/2-24,-Math.round(111*k),w+60,Math.round(253*k))
   }
   g.restore()
 }
}
