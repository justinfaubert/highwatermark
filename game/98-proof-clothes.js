// The close views need the original resolution of the dressing-glass
// drawings. Borrow their registration points before the runner's mip pass.
function proofCloth(id,x,y,sx,sy=sx,angle=0){
 const [sheet,left,top,w,h,u,v]=pearlArt[id];
 const source=art[sheet.startsWith('silvio')?sheet:'nereid'+sheet];
 g.save();g.translate(x,y);g.rotate(angle);g.scale(sx,sy);
 // The pennants share the end of a scabbard's rectangle.
 if(/^silk[012]$/.test(id)){
   g.translate(-u,-v);g.clip(new Path2D('M0 180L125 146V0H645V320H0Z'));
   g.drawImage(source,left,top,w,h,0,0,w,h)
 }else g.drawImage(source,left,top,w,h,-u,-v,w,h);
 g.restore()
}
// Registration along a moving forearm. Leave the hand itself, its pinch
// on the ring and the finger line clear of the cuff.
function proofBracer(i,x,y,u,v){
 const angle=Math.atan2(x-u,v-y),d=Math.hypot(u-x,v-y);
 if(i===3)proofCloth('bracelet',x,y,d/252,d/380,angle+.12);
 else if(i>=4){
   g.save();g.translate(x,y);g.rotate(angle);g.beginPath();g.rect(-100,-65,200,d+72);g.clip();
   proofCloth('cuff'+i,0,0,d/199,d/(i===4?221:231),-.16);g.restore()
 }else proofCloth(i<0?'coastCuff':'cuff'+i,x,y,d/(i<0?280:333),d/(i<0?276:333),angle)
}
function proofTrain(i,x,y,scale,time){
 const size=i===3?.77:1;
 proofCloth('silk'+i,x,y,size*scale,size*scale*.72,-1.01+.044*Math.sin(time*3.2))
}
function proofMantle(layer,x,y,t,scale){
 if(!wornMantle()||!mantle)return;
 g.save();g.translate(x,y);g.scale(scale,scale);
 mantle[layer](g,{clock:t,angle:-.3,wind:.104});g.restore()
}
function proofBoots(i){
 // Bend at the ankles, so the heels land on the same floor as in the
 // original pose. The far shoe turns out, the near one faces the viewer.
 const male=i<0,bare=i===3;
 function boot(x,y,u,v,near){
   const a=Math.atan2(x-u,v-y),d=Math.hypot(x-u,v-y);
   const greave=male?'coastShin0':bare?'calf':'boot'+i;
   proofCloth(greave,x,y,male?.86:bare?1.2:i>3?1.14:.85,d/(male?310:bare?366:i>3?324:308),a);
   if(male&&near)proofCloth('coastBuckle',u,v,.91,.94);
   else if(bare)proofCloth('sandal',u,v,near?.411:.63,.59);
   else proofCloth(male?'coastShoe0':'toe'+i,u,v,near?.49:.76,male?.83:i>3?.97:.72)
 }
 if(male){boot(426,1078,377,1352,false);boot(300,1093,310,1366,true)}
 else{boot(473,1110,468,1395,false);boot(395,1110,322,1419,true)}
}
function proofCelia(part,m,angle,body){
 const [shell,arms,boots,silk]=pearlKit(),x=410,y=581;
 proofMantle('back',328,600,T,2.89);
 const cuts=[...body];
 // Define exposed skin independently of the garments. The upper arm,
 // palm and fingers resting at her hip belong on different layers.
 const bare='M122 450L224 280L306 251L331 282L363 349L329 362L304 370L279 407L239 433L211 447L222 461Q195 456 158 499Z';
 const hem='M0 606L324 614L390 648L387 841L354 885L320 1182H0Z';
 g.save();
 if(boots){g.beginPath();g.rect(0,0,1100,1124);g.clip()}
 if(shell){
   part(['M376 218L471 204L519 281L529 330L365 316Z'],false);
   if(shell<3)part(['M468 253L530 250L586 270L602 356L579 368L560 343Z'],false);
   part([bare],false);
   part(['M389 638L538 627Q596 635 608 777L625 815L644 1538H260L323 1118L352 871Q354 720 389 638Z'],false)
 }else{
   if(silk)cuts.push(hem);
   if(arms)cuts.push('M125 509Q152 457 236 443L320 555L277 622Z');
   part(cuts,true,0,-3)
 }
 g.restore();
 if(boots)proofBoots(boots);
 if(arms){
   const [u,v]=proofJoint(m.wrist,m.elbow,angle);
   proofBracer(arms,...m.elbow,u,v)
 }
 if(shell){
   const civilian=shell>2;
   g.save();
   if(civilian)g.clip(new Path2D([
     '', '', '',
     'M135 100H720V708L509 689L497 628L440 635L393 660L149 711Z',
     'M135 100H720V733L520 694L501 631L449 691L405 715L145 741Z',
     'M135 100H720V784L522 731L509 641L453 688L423 701L377 653L140 786Z'
   ][shell]));
   proofCloth('shell'+shell+(civilian?'1':'3'),x+26,y,civilian?1.45:1.34,civilian?1.47:1.20);
   g.restore()
 }
 if(silk||shell)proofTrain(silk,329,598,.99,T);
 if(arms){
   proofBracer(arms,181,472,300,594);
   if(arms<3)proofCloth('fan'+arms,290,302,.55,.51,.08)
 }else if(shell)part(['M151 493L234 456L324 566L280 618Z'],false);
 if(shell||silk||arms){
   // The thumb and four fingers rest *over* whichever sash is fitted.
   part(['M284 603L301 577L316 560L328 549L349 536L382 521L400 523L430 534L437 544L430 547L407 540L429 548L445 562L443 568L434 568L449 580L445 586L424 579L436 591L430 595L398 583L367 580L328 612L300 620Z'],false)
 }
 proofMantle('front',353,596,T,2.94)
}
function proofSilvio(part,m,angle,body){
 const suit=flags.coast||0;
 if(suit===1){part(body,true,0,-3);return}
 const service=!suit;
 // Keep the gathered sleeves. The two coats close over the shirt.
 part(['M334 201L408 180L416 254L347 283L313 244Z'],false);
 part(['M28 415L138 264L259 263L319 277L277 405L210 505L198 606L235 641L157 620L41 515Z'],false);
 part(['M426 312L483 282L567 288L554 403L523 435L486 454L422 422Z'],false);
 // The navy trousers tucked below the silk.
 g.save();
 if(service){g.beginPath();g.rect(0,0,1100,1091);g.clip()}
 g.fillStyle='#1e1034';g.fill(new Path2D('M299 606L486 604L504 864L451 911L391 810L280 837L285 717Z'));
 part(['M259 728L338 689L451 674L433 846L497 889L534 820L565 943L562 1540H177L217 965Z'],false);
 g.restore();
 if(service)proofBoots(-1);
 proofCloth('coast'+suit+'1',379,570,service?1.19:1.26,service?1.21:1.07);
 if(service)part(['M335 201L408 179L417 247Q396 251 382 268Q349 243 317 242Z'],false);
 part(['M51 513L105 454L171 477L209 560L247 612L278 598L331 570L345 573L371 584L373 592L362 595L356 595L380 605L388 614L383 621L364 616L378 625L378 636L368 640L338 628L354 647L350 654L318 643L286 646L247 668L137 634Z'],false);
 if(service){
   const [u,v]=proofJoint(m.wrist,m.elbow,angle);
   proofBracer(-1,m.elbow[0]-7,m.elbow[1]+7,u,v);
   proofBracer(-1,118,512,238,632)
 }
}
// The brass, curled fingers and wrist use the original 62 exposures.
// The shoulder follows the measured neck. Solve the elbow from those
// two moving pins so the same sleeve can fold on both strokes.
function proofPullClothes(frame,x,y,hx,hy,theta,time){
 const [shell,arms,boots,silk]=pearlKit();
 const shoulderX=hx+171,shoulderY=hy+111;
 const px=491,py=582;
 proofMantle('back',px,py,time,2.26);
 const thigh=boots===5?3:boots<3?boots:0;
 proofCloth('thigh'+thigh,px+13,py+68,.80,.93,.11);
 proofCloth('thigh'+thigh,px-28,py+61,.93,1,.29);
 g.save();g.translate(px,py);g.rotate(theta*.32);
 if(shell){
   g.save();g.clip(new Path2D('M-27 -328L25 -329L21 -269L-29 -261Z'));
   g.drawImage(art.assayBite,224,249,63,91,-27,-332,65,94);g.restore()
 }
 if(!shell){
   g.scale(.92,.89);g.translate(-455,-570);
   g.clip(new Path2D('M407 206H469L477 257Q547 273 564 351Q584 398 543 448L540 489L561 544L592 594L564 632L449 632L446 543L392 518L375 514L347 429L348 335L368 268Z'));
   g.drawImage(art.assayCelia,0,0)
 }else proofCloth('shell'+shell+'0',0,0,shell<3?1.19:1.48,shell<3?1.05:1.2);
 g.restore();
 if(!shell){
   g.save();g.translate(px-56,py-48);g.rotate(-.12);
   g.drawImage(art.assayCelia,427,486,84,42,-24,-9,77,73);g.restore()
 }
 proofTrain(silk,px-62,py+(shell?20:3),.84,time);
 const d=(y-346)/209,ux=x-92,uy=y+122-8*d-31*d*d;
 const a=ux-shoulderX,b=uy-shoulderY,r=Math.hypot(a,b);
 const t=(r*r+238*238-207*207)/(2*r*r),s=Math.sqrt(Math.max(0,238*238/(r*r)-t*t));
 const ex=shoulderX+a*t-b*s,ey=shoulderY+b*t+a*s;
 const angle=Math.atan2(shoulderX-ex,ey-shoulderY);
 g.save();g.translate(ex,ey);g.rotate(angle-.41);
 g.beginPath();g.ellipse(0,0,30,31,0,0,rad);g.clip();
 g.drawImage(art.assayCelia,593,426,95,95,-42,-42,84,84);
 g.restore();
 proofCloth('upper',shoulderX,shoulderY,.61,.763,angle-.088);

 const left=x-112;
 g.drawImage(frame,left-236,0,161,840,left,0,161,840);
 proofBracer(arms,ex-10,ey,ux,uy);
 if(arms&&arms<3)proofCloth('fan'+arms,shoulderX,shoulderY,.52,.51,angle*.23);
 proofMantle('front',px-79,py,time,2.16)
}
