// The wax moths and the kites both have porcelain faces, gold capillaries
// and an exposed red seed. On the birds it beats behind a cage of ribs.
// Bake the parts in isolation so the neck, lower jaw, claws and individual
// pinions can move in response to the flight, even between painted poses.
const paintLanternKite=(()=>{
 let detailed=false;
 const atlas=[],night='#0c061a',wine='#451125',bronze='#ae542e',
       gold='#ffb645',foil='#ffe092',ivory='#fff5d9',ice='#fffefa';
 function plumage(blue){
   const [shade,dark,mid,light,edge,tip]=blue?
    ['#140e2e','#18235a','#16699d','#49c1c6','#affff6','#dcfcff']:
    ['#210d2f','#611236','#bd2039','#ff5135','#ffa557','#ffffad'];
   const metal=[ivory,gold,bronze,wine,night];
   let pen,seed=219;
   // Local grain stays on the barb or scale. Keep the simulation RNG
   // untouched and avoid reading sprite pixels after first construction.
   function grain(){
     seed=seed*16807%2147483647;return seed/2147483647
   }
   function cel(x,y,w,h,draw){
     const tile=document.createElement('canvas');
     tile.width=w*2;tile.height=h*2;
     pen=tile.getContext('2d');pen.scale(2,2);
     pen.translate(-x,-y);pen.lineJoin=pen.lineCap='round';draw();
     const frame=pen.getImageData(0,0,w*2,h*2),d=frame.data;
     for(let i=0;i<d.length;i+=4)if(d[i+3]){
       const f=.97+(grain()-.5)*.48;
       for(let j=i;j<i+3;j++)d[j]=Math.round(d[j]*f/8)*8
     }
     pen.putImageData(frame,0,0);
     // At road distance the finely incised gold lines can alias when
     // the wrist turns. Pre-filter the small plate once, while keeping
     // the full etching available at high detail.
     const small=document.createElement('canvas');
     small.width=w;small.height=h;
     small.getContext('2d').drawImage(tile,0,0,w,h);
     return {tile,small,x,y,w,h}
   }
   function wash(grad,cols){
     cols.forEach((c,i)=>grad.addColorStop(i/(cols.length-1),c));return grad
   }
   const linear=(x,y,u,v,...c)=>wash(pen.createLinearGradient(x,y,u,v),c);
   const pool=(x,y,r,...c)=>wash(pen.createRadialGradient(x,y,0,x,y,r),c);
   function ellipse(x,y,w,h,col,a=0){
     pen.fillStyle=col;pen.beginPath();pen.ellipse(x,y,w,h,a,0,Math.PI*2);pen.fill()
   }
   function stroke(path,col,n=1,offset=0){
     pen.translate(0,offset);
     pen.strokeStyle=col;pen.lineWidth=n;pen.stroke(path);
     pen.translate(0,-offset)
   }
   function draw(d,col,n=1,offset=0){stroke(new Path2D(d),col,n,offset)}
   function fill(d,col,edge=night,width=0){
     const p=new Path2D(d);
     if(width)stroke(p,edge,width);
     pen.fillStyle=col;pen.fill(p);return p
   }
   function rib(d,n=1){
     const p=new Path2D(d);
     stroke(p,night,n*2.8);stroke(p,bronze,n*2);
     stroke(p,foil,n,-n*.43);stroke(p,ivory,n*.42,-n*.77)
   }
   function spark(x,y,r=1){
     ellipse(x,y,r*1.7,r*.64,ice);ellipse(x,y,r*.6,r*1.45,ice)
   }
   function carbuncle(x,y,r,elong=1){
     pen.save();pen.translate(x,y);pen.scale(elong,1);
     ellipse(0,0,r+2,r+2,night);
     ellipse(0,0,r+1,r+1,linear(-1,-r,2,r,ivory,gold,wine,bronze,foil));
     ellipse(0,0,r-.8,r-.8,pool(-.2*r,-.26*r,r,'#fff281','#ff3546','#c10627','#660427',night));
     spark(-.24*r,-.31*r,r*.35);
     ellipse(.27*r,.51*r,.16*r,.09*r,'#fd596c');
     pen.restore()
   }
   // The outer quills have eye spots and torn, translucent edges. The
   // forked blue kite has a longer, narrower, serrated primary.
   function quill(eye){
     return cel(-4,-21,92,41,()=>{
       const d=blue?
        'M0 0Q30 -24 82 -4Q70 -6 62 5Q59 1 49 8Q46 4 39 10Q25 7 0 0Z':
        'M0 0C26 -11 66 -21 82 2Q76 -1 67 5L69 2Q60 3 54 9L56 5Q46 10 27 8Q12 6 0 0Z';
       const base=fill(d,linear(0,-13,2,9,night,dark,mid,light,mid,dark,shade),night,3.5);
       pen.save();pen.clip(base);
       ellipse(43,2,46,17,pool(47,2,50,light,mid,dark,shade));
       draw('M17 -3Q49 -17 65 -5Q48 -6 38 1',tip+'4d',3);
       draw('M18 5Q57 -7 72 -3Q55 -9 38 6',shade+'4d',5);
       draw('M61 -7Q57 0 51 4M62 -5Q66 2 71 3',light,1.18);
       for(let i=0;i<48;i++){
         const x=6+i*1.51,h=grain()<.21;
         draw('M'+x+' -2q6 -1 11 -12M'+x+' -2q6 8 17 12',h?tip+'38':night+'45',h?.8:1.1)
       }
       for(let j=0;j<48;j++){
         const x=13+grain()*61,y=grain()*18-11;
         ellipse(x,y,.4+grain()*.9,.27+grain()*.6,grain()<.46?foil:night)
       }
       pen.restore();
       rib(blue?'M1 0Q30 -24 82 -4':'M0 0C26 -11 66 -21 82 2',1.15);
       draw(blue?'M2 0Q46 -10 82 -4':'M1 0Q65 -8 82 2',bronze,1.06);
       if(blue){
         draw('M40 9Q46 4 49 8Q58 1 62 5Q70 -5 81 -4',foil,.96);
         draw('M72 -5L82 -4L74 -8',ivory,1.38)
       }else{
         draw('M41 7Q56 4 54 9Q61 1 67 5Q73 0 81 2',gold,1.04);
         draw('M80 1Q73 -5 63 -6',tip,1.48)
       }
       if(eye){
         rib('M31 -8Q40 -6 46 -2Q43 5 35 6M54 -2Q57 -7 69 -6',.9);
         carbuncle(56,-4.6,6.92,1.28)
       }
       spark(blue?29:36,-10,.89)
     })
   }
   const feather=quill(false),marked=quill(true);
   const covert=cel(-4,-14,51,30,()=>{
     fill('M0 -3Q22 -22 44 0Q26 -4 22 3L14 3Q10 8 0 4Z',
       pool(26,-2,20,light,mid,dark,shade),night,3);
     for(let i=0;i<7;i++)draw('M'+(4+i*4)+' -5q6 0 10 4',tip+'61',.98);
     rib('M0 -3Q22 -22 44 0',1.2);
     draw('M12 4Q27 -9 44 0',bronze,.8);
     spark(32,-6,.88)
   });
   const talon=cel(-17,-6,48,46,()=>{
     fill('M-6 0Q2 11 -5 15L9 19L14 15L5 12Q8 4 5 0Z',linear(-2,0,6,0,...metal),night,3);
     for(let i=0;i<4;i++)draw('M0 '+(4+i*2)+'l5 -2',foil,1.1);
     for(const [x,y,k] of [[-4,16,-.79],[14,15,.97],[3,18,.9]]){
       pen.save();pen.translate(x,y);pen.scale(k,k===.97?.92:1.2);
       fill('M-7 -3C10 -9 15 6 3 15Q12 0 -4 3Z',
         linear(0,-5,1,10,foil,bronze,wine,night,foil),night,2.5);
       draw('M-4 -3C4 -5 15 -1 6 12',foil,1.05);
       spark(5,-2,.83);pen.restore()
     }
   });
   const body=cel(-57,-31,100,71,()=>{
     fill('M-52 3Q-28 -6 -9 -14C29 -31 44 5 23 25Q14 32 -12 23Q-30 15 -52 3Z',
       pool(14,-9,41,light,mid,dark,night),night,4);
     // Alternating scales along the tapering abdomen.
     for(let i=0;i<5;i++){
       pen.save();pen.translate(-44+9*i,3.4+i*1.03);
       pen.scale(.61+i*.12,.42+i*.17);pen.rotate(-.21);
       fill('M12 -19C-10 -20 -16 1 -3 13Q5 19 12 17Q0 -5 12 -19Z',
         linear(0,-17,-2,13,edge,mid,dark,shade,night),night,2);
       rib('M11 -19Q5 -20 0 -16Q-7 3 11 17',1.12);
       spark(-3,-10);pen.restore()
     }
     // Fire held between the wishbones.
     fill('M-6 -10C34 -37 42 -9 37 5C33 20 27 29 11 33Q-8 26 -6 -10Z',
       pool(16,8,24,'#fffef2','#ffc846','#df3818','#6e090f',night),night,4);
     ellipse(15,9,13,16,pool(16,8,16,ice,'#fffcab','#ff9026','#b9132f'));
     draw('M4 2Q6 16 16 18Q26 13 25 6M13 20Q11 14 17 15',wine+'99',.9);
     rib('M-4 2Q-7 26 11 33Q37 28 36 -2',2.16);
     rib('M-1 0Q-6 19 10 31M6 -2Q-3 14 12 31M24 -5Q34 12 15 30M29 -8Q39 16 14 32',1.29);
     draw('M13 0L14 13L20 3',ivory,2);
     for(let j=0;j<4;j++){
       const x=6+5*j,y=24+.65*j;
       ellipse(x,y,1.5,1.7,night);ellipse(x-.18,y-.44,.91,1,gold)
     }
     spark(16,12,2.35);spark(22,7,.84);
     spark(9,31,1.77)
   });
   const mantle=cel(-31,-22,54,48,()=>{
     fill('M-28 -7Q9 -31 18 -5Q19 12 -7 23C-4 13 -12 10 -25 16Q-21 5 -13 3Q-16 -4 -28 -7Z',
       linear(-7,-18,5,22,foil,bronze,shade,night,wine,bronze),night,3);
     rib('M-28 -7Q9 -31 18 -5Q19 12 -7 23M-27 -7Q-16 -4 -13 3Q-21 5 -25 16',1.3);
     for(let j=0;j<4;j++){
       pen.save();pen.rotate(j*1.12);rib('M1 -7Q-3 -11 -13 -13Q-7 -9 -7 -4',.92);pen.restore()
     }
     carbuncle(0,-1,8.5);spark(8,-8,1.18)
   });
   // The upper beak grows out of the porcelain mask. Its lower half
   // hangs on the same pin as the last row of incisors.
   const jaw=cel(-16,-12,61,43,()=>{
     fill('M-8 -4Q10 -7 32 0C19 1 16 14 28 21C15 22 2 17 -8 -4Z',
       linear(3,-3,13,21,night,wine,'#ce2339',wine,night),night,2.4);
     for(let i=0;i<5;i++){
       const x=2+i*3.8,y=6+i*.55;
       fill('M'+x+' '+y+'l2 -5l2 5Z',foil)
     }
     fill('M-13 0C0 12 13 8 24 6C19 13 25 22 34 21Q12 26 2 21Z',
       linear(13,7,11,18,foil,'#f7d29f','#87685c',night),night,2.1);
     draw('M-9 -1Q6 14 21 7Q22 19 33 22',ivory,1.27);
     draw('M2 9Q20 24 33 22',bronze,1.35);
     draw('M-1 13Q13 24 18 18Q27 25 34 21',foil,1.03);
     fill('M0 9Q9 7 22 5C16 10 11 10 9 11Z','#9b0922');
     draw('M2 7Q8 6 22 5',light,1.2);
     draw('M18 5L23 3L18 9M16 5L19 0L11 4',ivory,1.24)
   });
   const head=cel(-53,-54,104,85,()=>{
     // Crest filaments behind the skull.
     for(let j=0;j<4;j++){
       pen.save();pen.rotate(.13+j*.31);pen.translate(-6,1);
       const length=blue?.8+j*.078:1.05-j*.07;
       pen.scale(length,blue?.65:1);
       fill('M-2 -8Q-20 -25 -41 -4Q-31 -9 -28 0L-33 4Q-13 -1 -7 5Z',
          linear(-12,-13,-11,5,light,mid,dark,shade),night,2.1);
       rib('M-2 -8Q-20 -25 -41 -4',1.15);
       draw('M-32 -5Q-21 -10 -7 -4',edge,1);
       pen.restore()
     }
     if(blue){
       // A long swept horn, with the same side spurs as the moth.
       fill('M-8 -11Q-17 -40 -35 -46Q-9 -43 5 -13Z',
         linear(-15,-38,-24,-30,foil,bronze,wine,night),night,2);
       rib('M3 -14Q-14 -43 -35 -46M-8 -11Q-17 -40 -35 -46',1.07);
       for(let i=0;i<3;i++)draw('M'+(-7-i*5)+' '+(-21-i*7)+'l4 -14q-8 9 -8 11',gold,1.2)
     }
     // Brow and cheekbones.
     fill('M-24 -2Q-16 -24 4 -22Q17 -21 25 -7L26 1L16 7Q15 18 2 23L-6 21L-2 17Q-14 20 -26 19L-15 12L-27 13Q-13 2 -24 -2Z',
       pool(6,-13,36,ice,ivory,'#efc9a5','#b07863','#624057',night),night,3.5);
     fill('M-19 -10Q1 -28 20 -10L9 -11Q-5 -17 -19 -10Z',ivory);
     fill('M-21 5Q-9 1 -6 -2Q3 6 18 2L0 9L9 7Q-5 15 -21 16Q-12 12 -7 6Z',
       linear(-13,-4,-13,16,'#b06456',ivory,'#fff5d3','#895456'));
     fill('M-20 5Q-7 -7 9 -3L-4 4Q-11 4 -20 5',wine);
     fill('M-10 11Q2 3 16 5Q12 20 -4 21Q2 14 -10 11Z',pool(6,9,13,ivory,'#efc3aa','#7a3747',night));
     draw('M-20 12Q-9 10 6 5M-15 16Q-3 15 3 9M-4 17Q2 18 9 11',ivory,1.23);
     draw('M-2 5Q-7 11 -12 12M1 5Q-2 9 -8 10',bronze,.84);
     fill('M-6 9C0 8 2 6 16 5Q17 13 13 17Q4 22 -6 20Q5 17 -6 9Z',
       pool(7,9,12,'#fffceb','#ffd7cb','#723745',night));
     draw('M17 7Q16 16 6 19',ivory,.86);
     fill('M14 9Q8 15 1 16Q14 15 18 10L14 11Z','#840320');
     // Hook and nasal passage.
     fill('M13 -3L21 -8C42 -7 49 8 35 25C39 14 33 11 24 9L13 5Z',
       linear(31,-6,29,17,ivory,foil,'#e29952','#984221',wine,night),night,2.8);
     draw('M19 -7C42 -7 49 8 35 25Q39 11 24 8L13 5',foil,1.46);
     draw('M17 -3Q41 -6 41 9',ivory,1.93);
     fill('M21 -1Q27 -6 31 1Q27 -1 19 4Z',night);
     draw('M21 2Q28 -2 30 1',gold,1);
     for(let j=0;j<4;j++)fill('M'+(12+j*4.4)+' '+(6+j*1.13)+'l3 4l1 -4Z',ivory);
     spark(34,-2,1.12);
     // A dark socket with a blood-red iris and bright, narrow pupil.
     fill('M-16 -10Q-2 -13 17 -7Q22 0 13 6Q0 8 -2 -2Z',night,wine,2.2);
     ellipse(9,.5,9.1,5.97,pool(11,1,10,'#fa5261','#c2112f','#72041d',night));
     ellipse(11,.6,3.65,4.15,linear(12,-4,11,4,ice,'#ffcf44','#f63537','#a60e3a'));
     ellipse(12,.4,1,4,night);spark(10,.25,1.54);
     draw('M2 6Q14 8 18 1',ivory,1.1);
     fill('M-18 -6Q-11 -26 2 -24Q16 -25 24 -7Q18 -10 15 -2Q4 -9 -18 -6Z',
       pool(6,-21,20,ice,'#ffefc4','#eed29a','#a96240',wine),night,1.98);
     draw('M-19 -5Q-4 -10 15 -2Q18 -9 24 -6',ivory,1.65);
     draw('M-3 -4Q5 -4 15 -2M-4 -4L-11 -9M0 -4L-5 -10M4 -4L-1 -9',night,1);
     draw('M4 6Q1 14 -2 17M7 6Q5 12 6 14',wine,.94);
     draw('M2 6Q1 11 -6 15M5 6Q5 10 1 15',foil,.95);
     if(blue){
       fill('M3 -22Q20 -32 22 -48Q28 -33 13 -15Z',
         linear(12,-36,22,-28,night,wine,bronze,gold,ivory),night,2);
       rib('M3 -22Q20 -32 22 -48Q28 -33 13 -15',1.05)
     }else{
       rib('M-29 -19Q-5 -15 3 -33Q9 -23 21 -20Q12 -11 10 -11M-20 -7L-29 -19',1.8);
       carbuncle(3,-20,4.5)
     }
     rib('M-23 -6Q-17 -16 -6 -19Q-21 -13 -18 2Q-19 10 -30 12',1.35);
     carbuncle(-16,-5,4.1);spark(20,-12,1.2)
   });
   const pennant=cel(-4,-18,119,39,()=>{
     if(blue){
       fill('M0 0Q21 -22 43 6Q32 0 23 7Q10 10 0 0Z',
         linear(0,-11,0,9,night,dark,light,shade),night,3);
       rib('M0 0Q21 -22 43 6Q32 0 23 7Q10 10 0 0Z',1.08);
       carbuncle(19,-1.6,6.3,1.55);
       spark(30,-5,1.1);return
     }
     const plume='M0 -6C56 -19 93 -13 110 8C103 1 98 5 91 12Q75 0 54 10Q37 5 0 6Z';
     const path=fill(plume,linear(0,-13,-2,10,shade,dark,mid,light,dark,shade),night,2.6);
     pen.save();pen.clip(path);
     for(let i=0;i<32;i++){
       draw('M'+(4+2.8*i)+' 1l13 -12M'+(4+2.8*i)+' 1l8 13',grain()<.7?night+'68':edge+'68',1)
     }
     pen.restore();
     rib('M0 -6C56 -19 93 -13 110 8',1.08);
     draw('M1 0Q71 -3 105 6',foil,.91);
     carbuncle(70,-1.5,7)
   });
   return {blue,body,head,jaw,talon,feather,marked,mantle,covert,pennant}
 }
 function stamp(c,x,y,a=0,k=1,h=1){
   g.save();g.translate(x,y);g.rotate(a);g.scale(k,h);
   g.drawImage(detailed?c.tile:c.small,c.x,c.y,c.w,c.h);g.restore()
 }
 function wing(s,back,phase,wind,dive,stun,glide){
   // Positive x runs aft, positive y up. The arm lifts first, then the
   // wrist, then the tips of the primaries. The larger fan drags longer.
   g.save();g.translate(back?8:-9,-6);g.scale(-1,-1);
   const side=back?-1:1;
   const beat=q=>{
     const flap=Math.sin(phase-q);
     // Hold the elbows high during a glide. The wrists relax first.
     const open=flap+glide*(.58-.28*q-flap);
     return open*(1-wind)*(1-stun)+wind+stun*(.07+.22*side+.12*flap)
   };
   const lift=beat(0),lift2=beat(.52),lift3=beat(s.blue?.87:1.1);
   const arch=1-dive,spread=s.blue?.89:1;
   const elbowX=18+17*dive+6*side;
   const elbowY=(32*lift+10)*arch+13*dive-14*stun;
   const wristX=(side*23+6*lift2)*arch+43*dive;
   const wristY=(51*lift2+10)*arch+17*dive-19*stun;
   const quill=(part,x,y,u,v,h)=>{
     const dx=u-x,dy=v-y,len=part===s.covert?44:82;
     const k=h/Math.sqrt(dx*dx+dy*dy+6);
     g.save();g.transform(dx/len,dy/len,-dy*k,dx*k,x,y);
     g.drawImage(detailed?part.tile:part.small,part.x,part.y,part.w,part.h);g.restore()
   };
   const n=s.blue?4:5;
   const tilt=.36+.62*Math.abs(lift3);
   const roll=Math.tanh((lift3+.23+dive)*4.3);
   for(let i=n;i>=0;i--){
     const q=i/n,a=q*q;
     const x=wristX+q*(elbowX-wristX),y=wristY+q*(elbowY-wristY);
     const fan=Math.sin(q*Math.PI);
     const targetX=x+side*(back?9:28)*(1-q)+q*69+(back?4:34)*fan-7*(1-tilt);
     const targetY=y+((s.blue?69:57)*lift3+4)*(1-q)-22*lift2*a+22*lift3*fan;
     const marked=i===1||!s.blue&&i===3;
     quill(marked?s.marked:s.feather,x,y,arch*spread*targetX+dive*(115-q*32),arch*targetY+dive*(32-q*29)-11*stun,(1.51-.23*q)*(marked?1.26:1)*(-side*roll))
   }
   for(let i=4;i>=0;i--){
     const q=i/4,fan=Math.sin(q*Math.PI);
     const dx=wristX*(1-q)+elbowX*q+10*fan;
     const dy=wristY*(1-q)+elbowY*q;
     quill(s.covert,dx*.28,dy*.28,dx+(side*6*(1-q)+24*q+8*fan)*arch+24*dive,
       dy+(10*lift2*(1-q)-17*lift2*q)*arch+3*dive,(1.1-.19*q)*-side)
   }
   g.restore()
 }
 function streamers(s,t,dive,stun){
   // Red steers by spreading the entire tail. The blue bird carries
   // long trailing vanes, tucked against the back for the stoop.
   for(const i of [2,-2,1,-1,0]){
     const reach=Math.abs(i)===2;
     const angle=-.18-.26*stun+.19*dive+(.063-.03*dive)*Math.sin(t+i*.25);
     const fan=i*(1-dive)*(s.blue?.159:.108);
     if(!s.blue)stamp(s.pennant,-25,7,angle+fan,.098*Math.abs(i)-.9);
     else if(!reach)stamp(s.feather,-21,8,angle+fan,-.71,.95);
     else{
       const tail=t*1.17+i;
       const drag=1-.82*dive;
       const flex=drag*27*Math.sin(tail);
       const bend=drag*13*Math.sin(tail-1.32);
       g.save();
       g.translate(-25,6);g.rotate(angle+fan);g.scale(-1,1);
       g.beginPath();g.moveTo(0,0);
       g.bezierCurveTo(26,flex,53,-flex*.68,83,bend);
       for(const [col,w] of [[night,6],[gold,3.7],['#15599a',2.24]]){
         g.lineWidth=w;g.strokeStyle=col;g.stroke()
       }
       stamp(s.pennant,79,bend,Math.atan2(bend+.68*flex,43),.91,.87);g.restore()
     }
   }
 }
 return function paintLanternKite(e){
   const b=e.plume?1:0;
   const s=atlas[b]??=plumage(b);
   const t=T+(e.seed||0),stroke=t*(b?13.1:12.2)+.28*Math.sin(t*2);
   // Rise, hesitate, then bring both wings down hard for the next beat.
   const phase=stroke+.19*Math.cos(stroke-1.1);
   const glide=clamp((-Math.cos(t*1.29)-.84)/.16,0,1);
   // Start the stoop in the exact pose held at the end of the warning.
   const wind=clamp(e.wind||0,0,1),rush=clamp(e.swoop||0,0,1);
   const ease=v=>v*v*(3-2*v);
   const dive=ease(Math.min(1,rush*5.5,(1-rush)*4));
   const coil=rush>0&&rush<.2?1-dive:wind;
   const flash=clamp((e.flash||0)*10,0,1),stun=clamp((e.lift||0)*4,0,1);
   const recoil=.45*flash+.26*stun;
   const aim=Number.isFinite(e.aim)?Math.atan2(Math.sin(e.aim),e.face*Math.cos(e.aim)):0;
   const sight=clamp(aim,-1.2,1.2);
   const angle=.063*Math.sin(phase-.6)+dive*(.15+.67*sight)+coil*(.13*sight-.28)-recoil;
   g.save();g.translate(e.x,e.y);g.scale(e.face,1);
   const matrix=g.getTransform();
   detailed=matrix.a*matrix.a+matrix.b*matrix.b>1.4;
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low';
   g.rotate(angle);
   streamers(s,t*7,dive,stun);
   wing(s,true,phase-.13,coil,dive,stun,glide);
   const claw=-.17+.17*Math.sin(phase-1)+.46*coil-.69*dive;
   stamp(s.talon,16,15,claw-.29,.9,1.07);
   stamp(s.body,0,0);
   stamp(s.talon,-13,15,claw+.17,1.02,1.12);
   wing(s,false,phase,coil,dive,stun,glide);
   stamp(s.mantle,-9,-1,.12*Math.sin(phase));
   // The flare at the throat is the last instant it can correct course.
   shine(16,10,23+25*wind+4*Math.sin(t*11),'#ff8704af');
   if(wind>=.53){
     const flare=Math.max(0,1-(wind-.53)*6);
     shine(16,10,47*flare+1,'#ff6725');
     star(16,10,10+21*flare,ivory)
   }
   g.save();
   const neckY=-16+2.75*Math.sin(phase-.9)-5*coil;
   g.translate(26+5*dive-5*coil,neckY);
   const nod=-angle*.85+stun*.25+sight*(.51*coil+.87*dive);
   g.rotate(nod);
   const gape=.52*coil+.08*Math.cos(phase)+.36*stun-.058;
   stamp(s.jaw,3,4,gape,.97,1.11);
   stamp(s.head,0,0,0,1.075,.98);
   if(!wind){
     const blink=clamp((.084-Math.abs(t%4.09-1.76))/.047,0,1)*(1-dive);
     const pulse=(.5+.5*Math.sin(t*6))*(1-blink);
     shine(12,0,2+7*pulse,'#ff0c43bc');
     if(blink){
       g.globalAlpha*=blink;
       g.fillStyle=wine;
       g.beginPath();g.ellipse(10,1,8,4.1,.12,0,Math.PI*2);g.fill();
       line(3,0,16,3,foil,1)
     }
   }
   if(wind){
     g.translate(12,0);
     shine(0,0,14+34*wind,'#ff482abd');star(0,0,12*wind,ivory);
     if(wind>=.53){
       g.rotate(aim-angle-nod);
       const span=21+(wind-.53)*128;
       line(0,0,span,0,'#ff392f',4);
       line(0,0,span,0,ivory,2);star(span,0,4,ivory)
     }
   }
   g.restore();
   if(flash)shine(-2,1,88*flash,'#ffdec3');
   g.restore()
 }
})();
