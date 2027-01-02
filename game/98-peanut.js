// Three small invitations on the quay. The runner's rig, the cat and
// the toy share one clock. The ordinary patrol resumes on the same paw.
const catGames={hand:{end:3.65,gap:55},fish:{end:4.68,gap:85},silk:{end:3.64,gap:105}};
function peanutMoment(){
 if(place!=='liria')return;
 const m=arc.liria?.paws;
 if(m&&typeof m.kind==='string'&&Object.hasOwn(catGames,m.kind)&&Number.isFinite(m.age)&&m.age>=0&&m.age<catGames[m.kind].end&&
    (m.d===1||m.d===-1)&&Number.isFinite(m.from)&&abs(m.from-hero.x)<92&&hero.ground&&hero.y===584)return m
}
function beginPeanutMoment(kind){
 const t=arc.liria;
 if(!hero.ground||hero.y!==584){hint('Get down beside him.',2);return}
 const from=liriaCatX(),d=Math.sign(from-hero.x)||hero.face;
 t.paws={kind,age:0,d,from};
 hero.face=d;hero.vx=hero.vy=hero.dash=hero.glide=hero.dodgeQueue=hero.buffer=0;
 tipTime=toastTime=0
}
const fishBeats=[1.31,1.43,1.54,1.65,1.76,1.87,2.38,2.51,2.62,2.72,2.82,2.92,3.02,3.12];
function stepPeanutMoment(p,hor,dt){
 if(place!=='liria'||!arc.liria?.paws)return false;
 const t=arc.liria,m=peanutMoment();
 if(!m||hor||hit('jump')||hit('up')||hit('dash')){
   delete t.paws;return false
 }
 const {kind,d,age:a}=m;
 const crosses=v=>a<v&&a+dt>=v;
 if(!t.fed)t.catPause=(Number.isFinite(t.catPause)?t.catPause:0)+dt;
 else if(!t.cat&&Number.isFinite(t.meal))t.meal+=dt;
 if(crosses(.36))SFX.play('chair',{distance:.54});
 if(kind==='fish'){
   if(crosses(.83)||crosses(2.13))SFX.play('breadBoard',{distance:.45});
   const i=fishBeats.findIndex(crosses);
   if(i>=0)SFX.play('eveningStep',{side:d*.16,left:i%2,distance:i%2?.13:.32})
 }else if(kind==='hand'){
   if(crosses(.88))SFX.play('spoon',{distance:.5});
   if(crosses(1.3)||crosses(2.2))SFX.play('chair',{distance:.66})
 }else{
   if(crosses(1.05)||crosses(2.21))SFX.play('haul');
   if(crosses(1.21)||crosses(2.71))SFX.play('eveningStep',{distance:.07})
 }
 m.age+=dt;
 if(m.age>=catGames[kind].end)delete t.paws;
 return true
}
function paintPeanutMoment(p){
 return !!peanutMoment()&&driveFigure(p,peanutPose)
}
const fishToss=[
 [0,16,-73],[.3,7,-65],[.45,39,-55],[.64,49,-58],[.91,33,-54],
 [1.53,30,-51],[2.1,26,-62],[2.8,31,-52],[3.75,30,-50]
];
const tasselCast=[
 [0,10,-75],[.37,36,-70],[.85,50,-58],[1.03,40,-82],
 [1.43,28,-78],[1.93,54,-64],[2.31,40,-117],[2.6,48,-106],
 [2.86,52,-76],[3.24,29,-71]
];
function peanutPose(p,m,near,far,hand,other){
 const {kind,age:a}=arc.liria.paws;
 const k=m.k,s=settle01(a/.56)*settle01((catGames[kind].end-a)/.6);
 const lift=kind==='silk'?settle01((a-1.91)/.39)*settle01((2.86-a)/.29):0;
 const lean=kind==='hand'?.49+.05*Math.sin(a*4):.36+.07*Math.sin(a*4);
 const rise=lift*31;
 const press=settle01((a-.8)/.3)*settle01((2.96-a)/.33);
 // The train lifts clear of the stones as the knee bends.
 const silk=lerp(m.s.ribbon??p.face*.73,p.face*(1.21+.038*Math.sin(a*3)),s);
 m.s={...m.s,steel:0,ribbon:silk};m.sideways=1;
 climbSpine(m,-4/k,(-30-rise+1.3*Math.sin(a*4))/k,lean-lift*.23,.5-.54*lift+.06*Math.sin(a*6),s);
 placeLimb(m,near,false,true,25/k,-10/k,0,s);
 placeLimb(m,far,true,true,-34/k,-19/k,.82,s);
 // Trail knee settles on the flagstones. The support foot remains flat.
 far[2]=lerp(far[2],(-2-2*lift)/k,s);
 far[3]=lerp(far[3],(-8-rise*.78)/k,s);
 placeLimb(m,other,true,false,29/k,(-42-rise*.75)/k,0,s);
 const [x,y]=kind==='hand'?[49+5*Math.sin(a*8)*press,-65-4*press+1.7*Math.cos(a*8)]:
   gesture(kind==='fish'?fishToss:tasselCast,a);
 placeLimb(m,hand,false,false,x/k,y/k,0,s)
}
function drawPeanutMoment(m){
 const {kind,age:a,from,d}=m,{gap,end}=catGames[kind];
 const phase=settle01(a/.5)*settle01((end-a)/.46);
 const travel=((hero.x-from)*d+gap),x=from+d*travel*phase;
 if(abs(travel)>12&&phase<1&&(a<.5||a>end-.46)){
   paintPeanut(x,584,Math.floor(abs(travel)*phase/6)%8,d*Math.sign(travel)*(a<.5?1:-1))
 }else if(kind==='hand'){
   const u=settle01((a-.69)/.36)*settle01((2.91-a)/.29);
   const blink=a<.71||a>3.08?8:a<.89||a>2.84?9:10;
   // He leans into a second scratch once you have made to lift your hand.
   g.save();g.translate(x,584);g.rotate(d*u*(.063+.03*Math.sin(11*a)));
   paintPeanut(0,0,blink,-d,.274+u*.009);
   g.restore()
 }else if(kind==='silk')peanutLeap(x,d,a);
 else wrestleFish(x,d,a);
 if(kind==='fish'&&a>=.41&&a<.81){
   const q=(a-.41)/.4,target=hero.x+d*(gap-37);
   const cy=lerp(527,579,q)-103*q*(1-q);
   g.save();g.translate(lerp(hero.x+33*d,target,q),cy);g.scale(-d,1);g.rotate(-q*rad);
   g.imageSmoothingEnabled=true;
   g.drawImage(art.catKick,275,226,106,41,-14,-5,29,11);g.restore()
 }
 if(kind==='silk'&&a>.45&&a<3.24)peanutTassel(d,a)
}
function peanutTassel(d,a){
 const [hx,hy]=quayWear.enabled()?[49,-109]:gesture(tasselCast,a);
 const stretch=settle01((a-.45)/.31)*settle01((3.24-a)/.36);
 const [u,v]=gesture([[.45,59,-31],[.87,70,-7],[1.08,55,-27],[1.48,63,-42],[1.9,73,-23],
   [2.17,67,-66],[2.37,52,-99],[2.56,50,-91],[2.72,62,-21],[3.25,82,-19]],a);
 g.save();g.translate(hero.x,584);g.scale(d,1);
 const tx=lerp(hx,u,stretch),ty=lerp(hy,v,stretch);
 const curl=Math.cos(a*11)*stretch;
 for(const [colour,width] of [['#701236',4],['#ffbf71',1]]){
   g.beginPath();g.moveTo(hx,hy);g.quadraticCurveTo(hx+curl*10,ty,tx,ty);
   g.strokeStyle=colour;g.lineWidth=width;g.stroke()
 }
 for(let i=-2;i<=2;i++)line(tx,ty,tx+i*2+4*curl,ty+9-abs(i),i%2?'#d92c25':'#ff8b25',2);
 seaDot(tx-2,ty,5,3,'#ffdc7c');g.restore()
}
function peanutLeap(x,d,a){
 const t=clamp((a-2.06)/.65,0,1),arc=4*t*(1-t);
 const f=a<.54?0:a<.82?8:a<1?9:a<1.19?10:a<1.34?7:a<1.72?0:
   a<1.96?2:a<2.06?11:a<2.71?3+Math.floor(4*t):a<2.89?7:a<3.09?11:1;
 castShade(x,584,33-16*arc);
 pounceFrame(x-d*14*arc,584-72*arc,f,-d)
}
const kickSoles=[261,261,262,262,590,590,590,590,971,965,968,973];
function wrestleFish(x,d,a){
 if(a<.81){pounceFrame(x,584,a<.65?0:2,-d);return}
 const i=fishBeats.findLastIndex(b=>b<=a),since=i<0?Infinity:a-fishBeats[i];
 const rapid=i>=0&&since<.13;
 const frame=a<.92?0:a<1?1:a<1.08?2:a<1.2?3:rapid?(i%2?since<.056?7:6:since<.058?5:4):
   a<1.31?4:a<2.08?9:a<2.26?8:a<2.38?3:a<3.59?9:a<3.98?10:11;
 const jolts=rapid?Math.sin(Math.min(1,since/.1)*Math.PI):0;
 const rock=frame===8?Math.sin((a-2.08)*16)*.105:jolts*(i%2?.047:-.042);
 const row=Math.floor(frame/4),top=[0,341,682][row];
 const slide=settle01((a-.9)/.36)*7-settle01((a-3.55)/.46)*7;
 castShade(x,584,frame===11?31:41);
 g.save();g.translate(Math.round(x),584);g.scale(-d,1);g.imageSmoothingEnabled=true;
 g.translate(slide-jolts*2,-jolts);g.rotate(rock);
 g.drawImage(art.catKick,(frame%4)*384,top,384,341,-52,Math.round((top-kickSoles[frame])*.274),105,93);
 if(rapid)for(let n=0;n<3;n++){
   const t=since*8,dx=-17-t*(14+n*6),y=-11-19*t*(1.4-t)+n*3;
   seaDot(dx,y,2,1,n===1?'#ffd389':'#5cc7c4')
 }
 g.restore()
}
