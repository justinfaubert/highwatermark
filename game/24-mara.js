// Mara whistles between visits. A hand at her collar leads into the invitation.
function drawMara(x,groundY,talking=false){
 const beat=talking?clock%4.6:T%7.2;
 let pose;
 if(talking){
  pose=beat<1.9?3:beat<2.3?2:beat<3.32?1:beat<3.87?2:3;
 }else{
  pose=beat<3.95?0:beat<4.38?1:beat<6.2?2:beat<6.85?1:0;
 }
 // Both rows use the same heel registration. The caller supplies the light.
 const sx=pose%2?739:175,sy=pose<2?10:642;
 g.save();g.imageSmoothingEnabled=false;
 g.drawImage(art.mara,sx,sy,395,pose<2?585:583,Math.round(x)-40,Math.round(groundY)-136,92,136);
 g.restore()
}
