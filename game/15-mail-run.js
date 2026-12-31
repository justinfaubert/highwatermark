// A side passage in the Long Arcade. The two hatchways into the mailroom
// share the same brass crest. The right one opens from the shop side.
const POOL_DOOR=2240, SHOP_DOOR=456, RETURN_DOOR=167, FREIGHT_DOOR=746;
function mailRun(){return route===0||route===4}
function postOpen(){return !!(arc.cleared.undertow||arc.dead)}
function openShaft(fromShop=false){
 if(!postOpen()){hint('Clear the Procession to open the mail hatch.',3.5);return}
 if(!arc.dead)initPost();
 const x=fromShop?FREIGHT_DOOR:RETURN_DOOR;
 arrive('shaft',x,2640,fromShop?-1:1)
}
function backToPool(){arrive('undertow',POOL_DOOR,538,1)}
function backToShop(){arrive('emporium',SHOP_DOOR,522,-1)}
function mailDoors(near){
 const door=(x,y,name,tag,fn,r=111)=>near(x,y-74,name,tag,fn,true,r,121);
 if(place==='undertow')door(POOL_DOOR,552,postOpen()?'Service Shaft':'Clear the watch','mailHatch',()=>openShaft());
 if(place==='undertow'&&arc.liria?.cup===4)door(POOL_DOOR-300,552,'Sea passage','pier',()=>arrive('seaCave',6950,520,-1),90);
 if(place==='shaft'){
   door(RETURN_DOOR,2720,'Procession','mailHatch',backToPool);
   if(arc.delivered)door(FREIGHT_DOOR,2720,'Gunsmith','freight',backToShop)
 }
 if(place==='emporium'&&arc.delivered)door(SHOP_DOOR,522,'Mailroom','freight',()=>openShaft(true),66)
}
function drawMailDoor(z){
 const {x,y}=z,open=postOpen();
 if(place==='emporium')returnedLetters();
 prop('door',x,y+74,100);
 shine(x,y-29,84,open?'#16eaff51':'#ff455434');
 // A winged envelope over the arch stirs when the passage is open.
 const bob=open?Math.round(Math.sin(T*3)*4):0;
 postSprite(open?[0,1,2,1][Math.floor(T*7)%4]:1,x,y-102+bob,90);
 if(!open){
   for(let i=-1;i<=1;i+=2)line(x-26,y-9+18*i,x+26,y-9-18*i,'#ad334b',6);
   gem(x,y-9,9,red)
 }else{
   for(let i=0;i<6;i++){
     const k=(i*17+T*27)%109;
     star(x+(i%2?1:-1)*(26+Math.floor(Math.sin(k*.06)*5)),y+60-k,2,i%2?cold:gold)
   }
 }
}
// Returned letters accumulate at the gunsmith's inkwell. Even an empty
// satchel leaves the one prayer the player carried down the stairs.
function returnedLetters(){
 const n=Math.min(14,arc.returns+1);
 for(let i=0;i<n;i++){
   const x=193+(i*13%7),y=410-i*3;
   g.fillStyle='#230e1b';g.fillRect(x-2,y-2,39,22);
   g.fillStyle=i===n-1?'#fff0b6':i%2?'#dfab68':'#c77f42';g.fillRect(x,y,35,18);
   if(i===n-1){
     line(x,y,x+17,y+11,'#b47640',2);line(x+34,y,x+17,y+11,'#b47640',2);
     g.fillStyle='#891c2a';g.fillRect(x+14,y+7,8,8);g.fillStyle='#ff6562';g.fillRect(x+15,y+8,5,3)
   }
 }
}
// In the campaign the prayer is delivered in person. The receipt can only
// be redeemed once, including on a retry just after the killing blow.
function deliverPrayer(lines){
 const postage=arc.returns*8;
 lines.push(['The gunsmith',arc.returns>=3?
   'All those years I waited for an answer. This morning the postman knocked. He wanted to know if she was still at this address.':
   'I used to leave the back door open in case she came home. This morning there was an envelope under it.']);
 lines.push(['The gunsmith',postage?
   'The dead paid in advance. Eight gold a letter. Take your '+postage+' G. I’ll leave the passage open.':
   'The handwriting was mine. I’ve left the passage open for you.']);
 say(lines,()=>{
   if(!arc.delivered){coins+=postage;arc.delivered=true}
   flags.won=false;backToShop();
   banner(postage?'Postage  +'+postage+' G':'Mail passage open',2.4);
   hint(arc.liria?.cup>=3?'It’s supper time in Santa Liria. Walk west to the ferry.':'West to Santa Liria. Take the winged door back to the Procession.',7)
 })
}
