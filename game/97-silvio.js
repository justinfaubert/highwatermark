// Silvio's service coat and two changes of clothes. The knot, buttons and comb move
// with the skeleton, while the sash and queue trail at different rates.
Object.assign(pearlArt,{
 coastProfile:['silvioCoast',19,12,380,306,202,265],
 coastGaze:['silvioCoast',444,12,344,308,164,263],
 coastFront:['silvioCoast',862,12,361,304,183,268],
 coast10:['silvioCoast',20,321,366,425,181,316],
 coast11:['silvioCoast',435,321,373,425,193,316],
 coast12:['silvioCoast',868,321,350,425,174,316],
 coast20:['silvioCoast',36,749,340,504,160,358],
 coast21:['silvioCoast',429,749,396,504,194,358],
 coast22:['silvioCoast',864,749,358,504,177,358],
 coastQueue:['silvioCoastTrim',20,12,298,400,208,61],
 coastRear:['silvioCoastTrim',330,12,319,400,160,278],
 coastRoll:['silvioCoastTrim',660,11,252,398,139,116],
 coastArm:['silvioCoastTrim',1000,9,178,394,96,64],
 coastThigh1:['silvioCoastTrim',29,414,255,402,120,66],
 coastShin1:['silvioCoastTrim',336,414,262,402,126,65],
 coastShoe1:['silvioCoastTrim',621,626,302,187,86,50],
 coastFly1:['silvioCoastTrim',926,414,328,402,254,46],
 coastThigh2:['silvioCoastTrim',29,822,255,430,120,66],
 coastShin2:['silvioCoastTrim',342,821,238,428,112,60],
 coastShoe2:['silvioCoastTrim',613,1045,310,192,85,46],
 coastFly2:['silvioCoastTrim',923,821,331,428,252,44]
});

function coastLeg(leg,far,i){
 const [x,y,kx,ky,u,v,angle,,profile=1]=leg;
 g.save();
 if(profile<0){g.translate(2*x,0);g.scale(-1,1)}
 const knee=profile<0?2*x-kx:kx,ankle=profile<0?2*x-u:u;
 const a=Math.atan2(x-knee,ky-y),b=Math.atan2(knee-ankle,v-ky);
 const rim=i===1?'#271938':'#190e29';
 // Bridge between the knees and cuffs when the foot rolls off the toe.
 g.save();g.lineCap='round';
 line(x,y,knee,ky,rim,21);
 line(knee,ky,ankle,v,i===1?'#421828':rim,17);
 g.restore();
 pearlPin('coastThigh'+(i||1),x,y-2,a+.06,clamp(dist(x-knee,y-ky)/(i===2?321:299),.168,.199),1,far);
 if(leg[9]&&!i)turnedGreave(5,leg,knee,ky,b,far);
 else pearlPin('coastShin'+i,knee,ky,b-.02,i===1?.213:.202,1,far);
 g.translate(ankle,v);g.rotate(angle);
 if(leg[9]){turnedSole(i?5+i:8,leg[9]<0,far);g.restore();return}
 rivet(0,0,7,i?rim:'#ffddaf');
 if(flags.boots||flags.spurs){
   pearlFill('M-7 0L-21 -6L-18 0L-15 5L-7 8Z',far?'#9a6338':gold,rim,3);
   line(-8,-1,-18,-5,'#c37b27',2);rivet(-13,2,2.6,cream)
 }
 pearlPin('coastShoe'+i,0,0,0,i===0?.159:i===1?.184:.181,1,far);
 if(worn('cork')||worn('felt'))line(-8,20,32,20,worn('cork')?'#73efdf':'#8b92e0',3);
 g.restore()
}
function coastArm(arm,far,loose,press=0){
 const [x,y,kx,ky,u,v]=arm;
 const a=Math.atan2(x-kx,ky-y),b=Math.atan2(kx-u,v-ky);
 g.save();g.lineCap='round';
 line(x,y,lerp(x,kx,.79),lerp(y,ky,.79),far?'#90608a':'#b98679',16);
 line(kx,ky,u,v,far?'#964438':'#b9613a',11);
 g.restore();
 if(!flags.coast){
   pearlPin('coastSleeve',x,y-1,a+.08,.209,1,far);
   pearlPin('coastCuff',kx,ky,b,.153,1,far)
 }else{
   pearlPin('coastArm',kx,ky,b+.026,.139,1,far);
   pearlPin('coastRoll',x,y-1,a-.057,clamp(dist(x-kx,y-ky)/272,.138,.153),1,far)
 }
 if(worn('cuff')){
   g.save();g.translate(kx,ky);g.rotate(b);
   for(let j=0;j<4;j++)line(-8,31+j*2,7,31+j*2,j%2?'#6e9aff':'#e5faff',2.2);
   g.restore()
 }
 if(soundingCuff.active())soundingCuff.grip(g,kx,ky,u,v,1.19,far,loose);
 if(loose)pearlPin('coastPalm',u,v,b-.14*press,.064,1,far);
 else pearlPin('coastGrip',u,v,b+.25,.064,1,far)
}
function coastFace(m,f,z,t,moving){
 const direct=z>.88,back=z<-.74,away=z<-.32;
 const angled=z>.32||(!moving&&!back&&!direct);
 const name=direct?'coastFront':back?'coastRear':angled?'coastGaze':'coastProfile';
 g.save();g.translate(m.neckX,m.neckY+4);g.rotate((m.nod+.156)*f);g.scale(f,1);
 if(back)pearlPin('coastBack',0,0,0,.146);
 else if(away)pearlPin('coastAway',0,0,0,.144);
 else if(m.quiet&&angled&&!direct)pearlPin('coastQuiet',0,1,0,.133);
 else pearlPin(name,0,1,0,.173);
 if(!away&&!m.quiet){
   const phase=t%7.73;
   const close=settle01((.081-Math.min(abs(phase-1.91),abs(phase-6.15)))/.043);
   if(close>.01){
     g.globalAlpha*=close;
     const eyes=direct?[[-8,-17,8],[8,-17,8]]:angled?[[11,-19,7],[20,-19,3]]:[[15,-19,7]];
     for(const [x,y,w] of eyes){
       line(x-w*.5,y,x+w*.5,y,'#b4532d',3);
       line(x-w*.5,y,x,y+1,'#24112a',1.4);line(x,y+1,x+w*.5,y,'#24112a',1.4)
     }
   }
 }
 g.restore()
}
function drawCoast(p,m,near,far,hand,other,pose){
 const {s,neckX:x,neckY:y,hx,hy,yaw}=m;
 const i=flags.coast||0,t=m.mirror?clock:T;
 const z=Math.sin(yaw),f=Math.cos(yaw)<0?-1:1;
 const view=z<-.51?2:z>.67?1:0;
 const air=m.swim?1:clamp(s.wind*.52+m.advance*(.36+.4*m.run)+.45*s.air,0,1);
 const hair=p.face*(s.curls??p.face),dir=hair<0?-1:1;
 const ribbon=p.face*(s.ribbon??p.face),side=ribbon<0?-1:1;
 const wind=Math.sin(5.4*t)+.32*Math.sin(8*t-.73);
 const wave=-.06+.88*air+.28*(abs(hair)-.8)-.24*s.fall+.071*wind;
 const fan=-.11+(m.billow||0)*.63+.7*air+.32*(abs(ribbon)-.82)-.3*s.fall+.08*Math.sin(t*5.1);
 // When he has a moment, test that the medal or cravat is still there.
 // His near hand comes up first. Then he bows his head toward it.
 let touch=m.touch||0;
 if(!pose&&p.ground&&!p.attack&&!p.hurt&&!p.dash&&s.steel<.015&&s.visitor<.01){
   const idle=(p.gait?.still||0)%13.5;
   const hesitation=settle01((idle-5.82)/.76)*settle01((7.91-idle)/.71);
   const w=settle01(idle/.42)*(1-m.advance);
   if(onDock()&&abs(p.x-563)<302&&p.face*(563-p.x)>0){
     // He follows Gaspar's hand down the line, waiting until the
     // man's weight has gone back on the heel before looking up.
     const phase=t%haulCycle;
     const attend=settle01((phase-1.2)/.43)*settle01((3.32-phase)/.72)*w;
     m.nod+=attend*.22;
     m.neckX+=3.8*attend;m.neckY+=1.8*attend
   }
   if(w>.001){
     placeLimb(m,other,true,false,34,m.hy+23+3*Math.sin(2*t),0,w);
     placeLimb(m,hand,false,false,-28,m.hy+19+2*Math.sin(2*t-.8),0,w);
     if(hesitation>.001){
       placeLimb(m,hand,false,false,m.core+(i===1?7:5),m.hy-(i===1?36:42)+2*Math.sin(t*11),0,hesitation);
       touch=hesitation;m.quiet=touch>.9;
       m.nod+=.29*settle01((idle-5.95)/.76)*settle01((7.91-idle)/.64)
     }
   }
 }
 const sounding=p===hero&&!m.mirror&&worn('tideglass')&&pinFittedGlass(p,m,hand);
 const loose=m.loose??((!pose||pose===peanutPose||pose===softStepPose||pose===airMantle)&&!p.attack&&s.steel<.08&&s.visitor<.1);
 g.imageSmoothingQuality='medium';
 pearlPin('coastFly'+(i||2),hx-16*f*(m.glassFacing??1),hy-4,(fan-.17)*side,.184,side,true);
 coastLeg(far,!m.frontGlass,i);
 if(!m.frontGlass)coastArm(other,true,loose);
 if(view!==2)pearlPin('coastQueue',x-f*13,y-7,wave*dir,.21,dir);
 pearlScabbard(p,m,f,far);
 rivet(hx,hy,18,'#191332');
 coastLeg(near,false,i);
 pearlPin('coastFly'+(i||2),hx-17*f*(m.glassFacing??1),hy-3,fan*side,.211,side);
 // The throat disappears behind the raised collar as the shoulders turn.
 g.save();g.translate(hx,hy);g.rotate(Math.atan2(x-hx,hy-y));g.scale(f,1);
 const ny=-dist(x-hx,y-hy);
 pearlFill('M-10 '+(ny-12)+'H9L10 -72L17 -60H-21L-9 -75Z',pearlSkin(false),'#391431',2);
 pearlPin('coast'+i+view,0,0,0,i===1?.246:i===2?.219:.258);
 if(i===1&&view===1){
   // The hero sheet's shirt collar extends behind the throat at this angle.
   pearlFill('M-9 '+(ny-6)+'H9V-71Q8 -64 0 -58Q-9 -63 -9 -71Z',pearlSkin(false));
   pearlFill('M-9 '+(ny+3)+'L8 '+(ny+1)+'Q4 -73 -9 -67Z','#99442d')
 }
 if(view!==2){
   const light=Math.max(0,Math.cos(1.71*t))**24;
   const dx=view===1?0:i===1?16:18;
   if(light>.05){
     g.save();g.globalAlpha*=light;
     star(dx,i===1?-45:-1,5,'#fff1ba');g.restore()
   }
 }
 if(worn('kitePin'))pilotPin(-9,-45,.78);
 if(worn('knot'))gem(-17,-2,6,cold);
 if(worn('reed'))reedIcon(11,-4,.62);
 if(worn('pelican'))gem(8,-13,5,'#ff2823');
 g.restore();
 coastFace(m,m.lookDir??f,m.glance??z,t,m.mirror||air>.1||p.attack||m.barrel);
 if(view===2)pearlPin('coastQueue',x,y+2,(.43+.12*wind+.62*air)*dir,.207,dir);
 pearlWeapon(p,m,hand,t);
 if(m.frontGlass)outsideArm(coastArm,other,false,true);
 outsideArm(coastArm,hand,false,loose&&!sounding,touch);
 if(flags.bell){
   const cx=hand[0],cy=hand[1];
   rivet(cx,cy,8,'#240e32');rivet(cx,cy,7,gold);rivet(cx,cy,5,'#174172');
   rivet(cx,cy,3.5,p.power>99?'#91fffe':'#3b82af')
 }
}
