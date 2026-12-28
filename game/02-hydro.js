// Velocity is in pixels/s. Drag acts on motion *through* the water, so a
// relaxed swimmer rides a moving stream and can trim against it with the stick.
function swimDrive(p,dt,x,y,cruise,u,v){
 const vx=p.vx-u,vy=p.vy-v,speed=dist(vx,vy),throttle=dist(x,y);
 const follow=rate=>1-Math.exp(-rate*dt);
 let tx,ty;
 if(throttle<.001){
   // Long glide at cruising speed. Fast dashes shed their excess speed
   // quickly. Sculling takes out the last few pixels of drift.
   const rate=2.25+Math.min(5.6,1.6*(speed/cruise)**2)+4.5*Math.exp(-speed/55);
   const glide=1-follow(rate);
   tx=vx*glide;ty=vy*glide
 }else{
   // Resolve motion along and across the requested heading. A turn keeps
   // some sideways slip. Pulling back hard plants the fins to brake.
   const nx=x/throttle,ny=y/throttle,along=vx*nx+vy*ny,side=vy*nx-vx*ny;
   const target=cruise*throttle;
   const drive=along<0?12+6*throttle:
     along>cruise?3.8+Math.min(5,(along-cruise)/142):
     7.5+3.2*along/cruise;
   const thrust=lerp(along,target,follow(drive));
   const slip=side*(1-follow(5.2+1.4*throttle));
   tx=nx*thrust-ny*slip;ty=ny*thrust+nx*slip
 }
 // Keep the thrust of the first fifth-second of a kick. The player can
 // steer across it immediately, or deliberately reverse to cancel it.
 if(p.stroke>.12){
   const kx=p.finX,ky=p.finY;
   const push=x*kx+y*ky;
   if(push>-.32){
     const initial=vx*kx+vy*ky;
     const retained=lerp(initial,push*cruise,follow(1.35));
     const extra=Math.max(0,retained-(tx*kx+ty*ky));
     tx+=kx*extra;ty+=ky*extra
   }
 }
 p.vx=u+tx;p.vy=v+ty
}
function swimKick(p,x,y){
 const length=dist(x,y);
 const pool=place==='well'||place==='roof';
 const breach=surface>0&&p.y-surfaceAt(p.x)<187;
 // A neutral kick always climbs. Near the surface, keep the upward vault
 // even when the player is already steering across towards a ledge.
 if(length<.08||((breach||pool)&&y<=0)){x=0;y=-1}
 else{x/=length;y/=length}
 const along=p.vx*x+p.vy*y;
 const target=breach&&y<0?1020:pool&&y<0?955:
   clamp(along+373,place==='shaft'?570:506,980);
 const thrust=Math.max(0,target-along);
 p.vx+=x*thrust;p.vy+=y*thrust;
 p.finX=x;p.finY=y;p.stroke=.32;p.buffer=0;
 const tailX=p.x-x*58,tailY=p.y-p.h*.5-y*58;
 beep('swim');burst(tailX,tailY,9,cold);
 if(pool)impulse(p.x,290)
}
