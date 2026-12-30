// One watches the upstairs window. The other keeps finding a reason
// to undo the strap. The two gestures rarely coincide.
function waitBelow(x,y){
 const glance=(T+1.7)%12.4,mend=(T+.61)%7.15;
 const hat=glance<.34?1:glance<.6?2:glance<4.82?3:glance<5.18?2:glance<6.9?1:0;
 const belt=mend<1.26?0:mend<1.81?1:mend<2.65?2:mend<2.9?1:mend<3.32?2:
   mend<4.87?3:mend<5.3?2:mend<5.86?1:0;
 g.save();g.translate(x,y);g.imageSmoothingEnabled=true;
 for(const [u,r] of [[-50,23],[32,40]]){
   g.fillStyle='#16092387';g.beginPath();g.ellipse(u,0,r,4,0,0,rad);g.fill();
   g.fillStyle='#10071f68';g.beginPath();g.ellipse(u,1,r+8,5,0,0,rad);g.fill()
 }
 const u=hat*444,v=belt*444;
 const heels=[213,657,1101,1545][hat],knee=[212,657,1100,1542][belt];
 g.save();g.translate(-50,0);g.scale(.28,.28);
 g.drawImage(art.porters,u,0,440,530,u-heels,-518,440,530);
 g.restore();g.translate(32,0);g.scale(-.28,.28);
 g.drawImage(art.porters,v,536,440,351,v-knee,-349,440,351);
 g.restore()
}
