// A shoal is a loose ribbon until something cuts it. Individuals swim on
// their own springs so a turn reaches the back of the school a little late.
// Positions are relative to the carrier current, in the swimmer's plane.
const whitebait=(()=>{
 const {cos,sin,exp,round,max}=Math;
 const grounds=[[2440,305],[10450,430],[17830,179],[22940,477],[32260,238],[38150,366]];
 const fleck=i=>{const v=sin(i*4.273+23.12)*6381.21;return v-Math.floor(v)};
 let fish=[],next=0,atlas,last=-5;
 function clear(){fish=[];next=0;last=-5}
 function pour(i,p){
   const [at,height]=grounds[i],y=height+swimLane,n=i===0?88:62;
   for(let j=0;j<n;j++){
     const w=fleck(7+j+i*3),a=j*2.39996,q=j/n,r=Math.sqrt(q);
     const depth=.35+.64*w,span=sin(q*Math.PI);
     const x=(q-.52)*485+45*cos(a);
     const band=sin(1.3+q*5+i)*62+sin(a)*r*(32+72*span);
     const lead=x+346*(1-q);
     fish.push({at,x:x+(at-p.x)*.325,y:y+band,lead,y0:y+band,band,
       phase:a,depth,swim:9+4*w,vx:0,vy:0,shine:0,side:sin(a)<0?-1:1,
       follow:0,size:12+17*w,slip:0})
   }
 }
 function scatter(f,dx,dy,d,force){
   const a=max(24,d);
   f.vx+=dx/a*force;f.vy+=(dy+10*f.side)/a*force;
   f.shine=1
 }
 function startle(p){
   const y=p.y-p.h*.5;
   for(const f of fish){
     const d=dist(f.x,f.y-y);
     if(d<285)scatter(f,f.x,f.y-y,d,(1-d/300)*570)
   }
 }
 function step(p,dt){
   while(next<grounds.length&&grounds[next][0]-p.x<3400){
     if(grounds[next][0]>p.x-1000)pour(next,p);
     next++
   }
   const y=p.y-p.h*.5,x=p.x,pace=swimPace(x),surge=settle01((x-34350)/525);
   let touched=0,live=0;
   for(const f of fish){
     const a=f.phase,freq=T*f.swim+a;
     const rx=f.x,ry=f.y-y,d=dist(rx,ry);
     if(d<126&&f.follow===0&&x<34100){
       f.follow=.01;f.shine=1;touched++
     }
     if(f.follow){
       f.follow+=dt;
       if(f.follow>4.75)continue
     }else if(x-f.at>3880)continue;
     const carry=f.follow?settle01(f.follow/.35):0;
     const bank=sin(T*2.7+a*.034+f.band*.012);
     const weave=85*bank+f.side*71+f.band*.34;
     const breakaway=f.follow?max(settle01((f.follow-3.15)/.96),surge):0;
     const dest=lerp(f.y0+35*sin(T*2+a*.03),y+weave,carry)+breakaway*f.side*213;
     const nextV=lerp(-pace*.325+32*cos(a+T*2),-344*breakaway,carry);
     const ahead=carry*(f.lead-264-rx+43*bank)*3.8;
     const avoid=1-settle01((d-52)/58);
     const vx=nextV+ahead+avoid*rx*1.65;
     const vy=(dest-f.y)*4.7+avoid*(ry>=0?246:-246)+cos(freq)*16;
     const seek=1-exp(-dt*(6+4*f.depth));
     f.vx+=seek*(vx-f.vx);f.vy+=seek*(vy-f.vy);
     if(!f.slip&&x>34660&&x<34900){
       f.slip=1;scatter(f,rx-150,f.y-260,dist(rx-150,f.y-260),670)
     }
     f.x+=f.vx*dt;f.y+=f.vy*dt;
     f.shine=max(0,f.shine-dt*1.36);
     fish[live++]=f
   }
   fish.length=live;
   if(touched&&T-last>1.7){last=T;SFX.play('bubble',{distance:.45,side:.18})}
 }
 // Twelve tail positions, four light angles. Build once, with a dark
 // dorsal edge and a silver belly one pixel thick toward the distant end.
 function scales(){
   atlas=document.createElement('canvas');atlas.width=12*40;atlas.height=4*16;
   const b=atlas.getContext('2d');
   for(let row=0;row<4;row++)for(let i=0;i<12;i++){
     const fin=3*sin(i*rad/12),back=['#103751','#155b70','#318494','#6fbad3'][row];
     const side=['#388097','#6bc5c8','#ace5e0','#fff2ad'][row];
     const light=['#75c0ca','#b4fafa','#fff8d1','#ffffff'][row];
     b.save();b.translate(40*i+20,16*row+8);
     function shape(col,...v){
       b.beginPath();b.moveTo(v[0],v[1]);
       for(let k=2;k<v.length;k+=2)b.lineTo(v[k],v[k+1]);
       b.closePath();b.fillStyle=col;b.fill()
     }
     shape(back,-8,fin*.58,-18,fin-4,-15,fin,-19,fin+4);
     shape(side,-10,fin*.6,-18,fin+4,-13,fin+1);
     shape(back,-13,fin*.6,0,-3,6,-3.7,13,-2,17,0,9,3,2,3);
     shape(side,-12,fin*.6,5,-1,17,0,8,3,2,3);
     shape(light,-8,fin*.6,6,0,15,1,7,2);
     b.fillStyle='#042047';b.fillRect(11,-2,2,2);b.restore()
   }
 }
 function paint(p,hx,hy){
   if(!fish.length)return;
   if(!atlas)scales();
   const fw=frameWidth(),sy=p.y-p.h*.5;
   g.save();g.imageSmoothingEnabled=false;
   for(const f of fish){
     const x=hx+f.x,y=hy+f.y-sy;
     if(x< -24||x>fw+24||y<42||y>H-39)continue;
     const a=T*f.swim+f.phase,bend=Math.atan2(f.vy,370+f.vx*.41);
     const turn=cos(f.x*.008+T*4.2+f.y*.014);
     const row=clamp(Math.floor(.45+f.depth+turn*.9+f.shine*2.5),0,3);
     const alpha=(1-settle01((f.follow-4.08)/.67))*settle01((x+20)/105)*settle01((fw-x+20)/95)*
       (.27+.65*f.depth)*settle01((p.x-f.at+3320)/1060)*(1-settle01(tale.rise/.56));
     if(alpha<.015)continue;
     g.save();g.globalAlpha=alpha;g.translate(round(x),round(y));g.rotate(bend);
     const s=f.size*(.98+.042*sin(a));
     g.drawImage(atlas,40*(Math.floor(a*1.91)%12),16*row,40,16,-s*.5,-s*.2,s,.4*s);
     g.restore()
   }
   g.restore()
 }
 return {step,startle,clear,paint}
})();
