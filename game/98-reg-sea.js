// The Sea Cave and the Lightship.
//
// The Sea Cave is the old passage under the Quay that Mara's cup opens, from
// the last post to the Procession's pool. Four paintings run from the mouth
// to the dark: green life near the mouth, no warm colour in the twilight, air
// caught under the white branches in the mirrors, and only living light at
// the far end. Air is found by seeing it. There is no icon for it.
const caveAir=[[850,85,115,32],[1345,160,105,28],[555,205,65,16],[495,255,65,16],[885,282,45,13]]
 .map(([x,y,rx,ry])=>({x:3548+x,y,rx,ry,breath:0}));
paintedRoom('seaCave',{name:'The Sea Cave',label:'Sea Cave',
 plates:[['caveMouth',0],['caveTwilight',1774],['caveMirrors',3548],['caveDark',5322]],
 deep:true,water:'cave',chart:[0,10,7,1],
 start:{x:140,y:420},
 west:{to:'shore',x:183,y:584},
 east:{go:()=>arrive('undertow',POOL_DOOR,534,1)},
 step(p,dt){
   for(const a of caveAir){
     const u=(p.x-a.x)/a.rx,v=(p.y-70-a.y)/(a.ry+40);
     if(u*u+v*v>1){a.breath=0;continue}
     // A held breath let go: the pocket heals a little, slowly.
     a.breath+=dt;
     if(a.breath>3&&p.hp<p.max){p.hp++;a.breath=0;beep('next')}
     if(Math.random()<dt*14)fx(a.x+rnd(-a.rx*.6,a.rx*.6),a.y+a.ry,rnd(-8,8),rnd(-30,-12),rnd(.4,.9),'foam','#e8f6ff',rnd(1,3))
   }
 },
 front(){
   // The dark: the painting keeps only what glows, close to the swimmer.
   const a=clamp((hero.x-5450)/800,0,1)*.64;if(a<=0)return;
   const l=leftEdge(),gr=g.createRadialGradient(hero.x,hero.y-55,40,hero.x,hero.y-55,330);
   gr.addColorStop(0,'rgba(1,4,8,0)');gr.addColorStop(1,'rgba(1,4,8,'+a.toFixed(3)+')');
   g.fillStyle=gr;g.fillRect(l,scrollYpx,frameWidth(),H)
 }
});
// The cup's second way into the sea, drawn where the Procession's deck has
// broken through to the dark under it, west of the winged hatch.
function seaPassageMouth(x,y){
 g.save();
 const edge=[[-58,-7],[-44,-4],[-37,-9],[-22,-5],[-9,-8],[6,-4],[19,-9],[33,-5],[46,-8],[58,-6]];
 g.translate(x,y);
 g.beginPath();g.moveTo(edge[0][0],edge[0][1]);
 for(const [u,v] of edge)g.lineTo(u,v);
 g.lineTo(56,6);g.lineTo(48,18);g.lineTo(50,30);g.lineTo(38,46);g.lineTo(14,52);g.lineTo(-12,48);g.lineTo(-30,54);g.lineTo(-46,40);g.lineTo(-50,24);g.lineTo(-57,10);g.closePath();
 // Through the deck and the arch under it, into the dark.
 const gr=g.createLinearGradient(0,-8,0,56);gr.addColorStop(0,'#061624');gr.addColorStop(.5,'#02070f');gr.addColorStop(1,'rgba(1,4,10,.82)');
 g.fillStyle=gr;g.fill();
 g.fillStyle='rgba(0,0,0,.35)';for(const [u,v,w] of [[-50,22,6],[44,16,7],[-24,46,9],[30,40,8]])g.fillRect(u,v,w,4);
 g.strokeStyle='#c99a45';g.lineWidth=2;g.beginPath();
 for(const [i,[u,v]] of edge.entries())i?g.lineTo(u,v-1):g.moveTo(u,v-1);
 g.stroke();
 // Loose tesserae at the lip, and the sea breathing out of the hole.
 for(let i=0;i<9;i++){g.fillStyle=i%3?'#d8b35c':'#4fb2b0';g.fillRect(Math.round(-52+i*13+Math.sin(i*4.1)*3),Math.round(-12-Math.abs(Math.sin(i*2.3))*4),3,3)}
 for(let i=0;i<8;i++){
   const t=(T*.35+i*.125)%1,u=Math.sin(i*5.7)*34+Math.sin(T*1.3+i)*5;
   g.strokeStyle=`rgba(200,245,255,${(.7*(1-t)).toFixed(2)})`;g.lineWidth=1.5;
   g.beginPath();g.arc(u,-12-t*170,2+(i%3),0,Math.PI*2);g.stroke()
 }
 g.restore()
}
passageBook.addNode('seaCave',[0,10,7,1]);
passageBook.addEdges((edges,heard)=>{if(heard('seaCave'))edges.push(['shore','seaCave'],['seaCave','undertow'])});
passageBook.addTurns('seaCave',{shore:'Swim west to the mouth and come up by the last post.',undertow:'Swim east through the dark to the Procession’s pool.'});
passageBook.addTurns('shore',{seaCave:'Take the cup’s way under the last post.'});
passageBook.addTurns('undertow',{seaCave:'Dive at the pool west of the winged hatch.'});

// The Lightship marks the outer channel past East Lantern. Astra painted it
// whole, from far off, and painted its lamp room and the keeper's cabin
// close up. So the ship is the view from the water where the coast's ladder
// comes up, the lamp room and the cabin are what you see through the glass
// as you swim along the hull, and the keeper's tender waits to row you in.
// The beam sweeps, so light and dark take turns on the water too.
const beamDark=()=>{const c=(T%7.2)/7.2;return .5-.5*Math.cos(c*Math.PI*2)};
function beamShade(cx,cy,max){
 const a=beamDark()*max;if(a<.01)return;
 const l=leftEdge(),gr=g.createRadialGradient(cx-l,cy-scrollYpx,60,cx-l,cy-scrollYpx,900);
 gr.addColorStop(0,'rgba(4,6,18,0)');gr.addColorStop(.35,'rgba(4,6,18,'+(a*.5).toFixed(3)+')');gr.addColorStop(1,'rgba(4,6,18,'+a.toFixed(3)+')');
 g.fillStyle=gr;g.fillRect(0,0,frameWidth(),H)
}
paintedWaters.lightship={...paintedWaters.storm,fog:[600,690],fogColor:'#0a1730',caustics:1};
paintedRoom('lightship',{plates:[],name:'The Lightship',label:'Lightship',
 wide:1280,height:720,floor:704,s:566,water:'lightship',chart:[44,8,2,1],seams:false,
 backdrops:[{key:'lightshipSea',x:-80,y:0,s:townK,par:0}],
 ground:[[190,330,548]],
 entry:{east:[1180,610]},
 wall:'Open sea on every side.',
 doors:[
   {x:250,y:548,n:'Row the tender ashore',tag:'pier',go:()=>{choirBook().east=true;arrive('shore',594,584)}},
   {x:250,y:600,n:'Climb into the tender',tag:'stair',wet:true,vr:120,link:[250,548,1]},
   {x:1180,y:620,n:'Down to East Lantern',tag:'stair',wet:true,vr:140,go:()=>arrive('lowChoir',45990,700,-1)}
 ],
 views:[
   {x:560,y:620,r:200,art:'lightshipRoom',k:.4,say:'The keeper’s cabin, through a port. On the sheet over the bunk, the town hangs upside down.'},
   {x:760,y:620,r:200,art:'lightshipLamp',k:.4,say:'The lamp room, high up. Each ring of the lens bends the light a little more than the last.'}
 ],
 paint(){
   // The keeper's tender, riding the swell at the stern.
   const l=leftEdge(),t=scrollYpx,bob=Math.round(Math.sin(T*1.7)*3);
   kitPiece('mudBoats',[79,589,610,358],150-l,500+bob-t,.3)
 },
 front(){beamShade(700,120,.38)}
});
passageBook.addNode('lightship',[44,8,2,1]);
passageBook.addEdges((edges,heard)=>{if(heard('lightship'))edges.push(['lightship','lowChoir'],['lightship','shore',true])});
passageBook.addTurns('lightship',{shore:'Swim to the keeper’s tender at the stern and row in.',lowChoir:'Dive at the bow, down the ladder to East Lantern.'});

// The Hadal Nave is the floor of the world, below the Sleeper. There are no
// buildings and no surface to go back to, only living light. The way in is
// the fissure in the floor of the Houses of Sleep, which the Sleep main opens
// when it changes the water. The structures inside one rib cage follow the
// shape of the harbour. Nothing here explains that.
paintedRoom('hadalNave',{name:'The Hadal Nave',label:'Hadal Nave',
 plates:[['hadalRibs',0],['hadalConstellation',1774],['hadalPort',3548],['hadalFloor',5322]],
 deep:true,water:'deep',chart:[30,19,8,1],seamKind:'rock',
 start:{x:230,y:160},
 west:{go:()=>arrive('lowChoir',33000,5560,-1)},
 wall:'The floor falls away into a dark no lamp has reached.',
 doors:[{x:230,y:160,n:'Up through the fissure',tag:'stair',wet:true,vr:120,go:()=>arrive('lowChoir',33000,5560,-1)}],
 front(){
   const l=leftEdge(),gr=g.createRadialGradient(hero.x,hero.y-55,50,hero.x,hero.y-55,380);
   gr.addColorStop(0,'rgba(0,2,6,0)');gr.addColorStop(1,'rgba(0,2,6,.5)');
   g.fillStyle=gr;g.fillRect(l,scrollYpx,frameWidth(),H)
 }
});
// The fissure itself, drawn into the seabed of the Houses of Sleep so the way
// down can be seen before it opens. Silt fills it to the lip; cold still rises
// through. When the Sleep main changes the water the silt is gone and the dark
// breathes upward.
const fissureLip=[[-104,0],[-86,3],[-70,1],[-55,7],[-38,5],[-22,10],[-6,8],[10,11],[26,6],[42,9],[58,4],[76,6],[92,1],[108,0]];
function lowFissure(left,top,w){
 const x0=33000,y0=5661;
 if(abs(x0-left-w/2)>w/2+160||y0<top-40||y0>top+H+60)return;
 const open=mainOpen(2);
 g.save();g.translate(x0,y0);
 const crack=depth=>{g.beginPath();g.moveTo(...fissureLip[0]);
   for(const [x,y] of fissureLip)g.lineTo(x,y);
   for(let i=fissureLip.length-1;i>=0;i--){const [x,y]=fissureLip[i];g.lineTo(x*.8,y+depth*(1-Math.abs(x)/130))}
   g.closePath()};
 if(open){
   // A column of cold light, and the black of the drop.
   const col=g.createLinearGradient(0,0,0,-330);
   col.addColorStop(0,'#6fdcff3a');col.addColorStop(.45,'#4bb6ff14');col.addColorStop(1,'#4bb6ff00');
   g.fillStyle=col;g.beginPath();g.moveTo(-104,0);g.lineTo(-150,-330);g.lineTo(150,-330);g.lineTo(108,0);g.fill();
   crack(64);g.fillStyle='#010207';g.fill();
   const mouth=g.createLinearGradient(0,0,0,40);
   mouth.addColorStop(0,'#2f7fb066');mouth.addColorStop(1,'#2f7fb000');
   g.fillStyle=mouth;g.fill();
   for(let i=0;i<14;i++){
     const t=(T*.22+i*.137)%1,x=Math.sin(i*7.3)*80+Math.sin(T*.7+i)*8,y=-t*300;
     g.fillStyle=`rgba(190,240,255,${(.75*(1-t)).toFixed(2)})`;g.fillRect(Math.round(x),Math.round(y),2,2)
   }
   shine(0,4,70,'#7fe0ff40')
 }else{
   // Silt to the lip, pale against the dark floor.
   crack(26);g.fillStyle='#4a4468';g.fill();
   crack(12);g.fillStyle='#665e84';g.fill();
   for(let i=0;i<22;i++){const x=Math.round(Math.sin(i*12.9)*84),y=Math.round(3+Math.abs(Math.sin(i*3.1))*7);g.fillStyle=i%3?'#7f77a0':'#3a3556';g.fillRect(x,y,2,1)}
   for(let i=0;i<5;i++){
     const t=(T*.06+i*.2)%1,x=Math.sin(i*5.1)*60;
     g.fillStyle=`rgba(200,236,255,${(.45*(1-t)).toFixed(2)})`;g.fillRect(Math.round(x+Math.sin(T+i)*5),Math.round(-t*140),2,2)
   }
 }
 // The broken lip of the floor on either side.
 g.strokeStyle='#4b4870';g.lineWidth=2;g.beginPath();
 for(const [i,[x,y]] of fissureLip.entries())i?g.lineTo(x,y-1):g.moveTo(x,y-1);
 g.stroke();
 g.restore()
}
passageBook.addNode('hadalNave',[30,19,8,1]);
passageBook.addEdges((edges,heard)=>{if(heard('hadalNave')||(choirBook()?.mains&4))edges.push(['hadalNave','lowChoir'])});
passageBook.addTurns('hadalNave',{lowChoir:'Swim back up through the fissure at the west end.'});
passageBook.addTurns('lowChoir',{hadalNave:'Dive to the fissure under the Sleep main.',lightship:'Climb the lightship ladder past East Lantern.'});

