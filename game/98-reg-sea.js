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
 deep:true,chart:[0,10,7,1],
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
passageBook.addNode('seaCave',[0,10,7,1]);
passageBook.addEdges((edges,heard)=>{if(heard('seaCave'))edges.push(['shore','seaCave'],['seaCave','undertow'])});
passageBook.addTurns('seaCave',{shore:'Swim west to the mouth and come up by the last post.',undertow:'Swim east through the dark to the Procession’s pool.'});
passageBook.addTurns('shore',{seaCave:'Take the cup’s way under the last post.'});
passageBook.addTurns('undertow',{seaCave:'Dive at the pool west of the winged hatch.'});

// The Lightship marks the outer channel past East Lantern. Three paintings:
// the ship at sea, the lamp room and the keeper's cabin. The beam sweeps, so
// light and dark take turns, here and in the cabin below.
const shipKit={hatch:[42,96,300,320],ladder:[485,37,183,437],net:[795,53,328,405],rail:[1180,151,328,210],
 door:[65,550,252,437],lamp:[437,582,277,373],lens:[801,586,319,363],chain:[1180,594,327,348]};
const beamDark=()=>{const c=(T%7.2)/7.2;return .5-.5*Math.cos(c*Math.PI*2)};
function beamShade(cx,cy,max){
 const a=beamDark()*max;if(a<.01)return;
 const l=leftEdge(),gr=g.createRadialGradient(cx-l,cy-scrollYpx,60,cx-l,cy-scrollYpx,900);
 gr.addColorStop(0,'rgba(4,6,18,0)');gr.addColorStop(.35,'rgba(4,6,18,'+(a*.5).toFixed(3)+')');gr.addColorStop(1,'rgba(4,6,18,'+a.toFixed(3)+')');
 g.fillStyle=gr;g.fillRect(0,0,frameWidth(),H)
}
paintedRoom('lightship',{name:'The Lightship',label:'Lightship',
 plates:[['lightshipSea',0]],chart:[44,8,2,1],s:705,floor:875,
 ground:[[228,1640,556],[648,1050,452]],
 start:{x:1540,y:556},
 wall:'Open sea on every side.',
 doors:[
   {x:1560,y:556,n:'Rope ladder to the sea',tag:'stair',go:()=>arrive('lowChoir',45990,700,-1)},
   {x:1560,y:705,n:'Climb the rope ladder',tag:'stair',wet:true,vr:90,link:[1540,556,-1]},
   {x:330,y:556,n:'Row the tender ashore',tag:'pier',go:()=>{choirBook().east=true;arrive('shore',594,584)}},
   {x:900,y:556,n:'Cabin',tag:'door',go:()=>arrive('lightshipCabin',1480,875,-1)},
   {x:880,y:452,n:'Up the tower',tag:'stair',go:()=>arrive('lightshipLamp',260,795,1)}
 ],
 paint(){
   const img=art.lightshipKit;if(img)g.drawImage(img,...shipKit.ladder,1519-leftEdge(),560-scrollYpx,82,197);
   beamShade(1000,180,.42)
 }
});
paintedRoom('lightshipLamp',{name:'The Lamp Room',
 plates:[['lightshipLamp',0]],chart:[45,7,1,1],floor:795,
 start:{x:260,y:795},
 wall:'The gallery rail runs all the way round.',
 doors:[{x:230,y:795,n:'Down the tower',tag:'stair',go:()=>arrive('lightship',880,452,1)}],
 views:[{x:905,y:795,r:220,art:'lightshipKit',cut:shipKit.lens,say:'A prism from the lens, cut like a shell. Each ring bends the light a little more than the last.'}],
 paint(){beamShade(905,330,.5)}
});
// The cabin's optics throw the whole town upside down on the sheet over the
// bunk, on the real clock. When someone crosses the gallery it goes dark.
paintedRoom('lightshipCabin',{name:'The Keeper’s Cabin',
 plates:[['lightshipRoom',0]],chart:[44,9,1,1],floor:875,
 start:{x:1480,y:875},
 wall:'Riveted plate. The sea is on the other side of it.',
 doors:[{x:1480,y:875,n:'Up on deck',tag:'stair',go:()=>arrive('lightship',900,556,-1)}],
 paint(){
   const l=leftEdge(),t=arc.journey?.home?.t??0,night=t>=170||t<0;
   const sheet=[[270,20],[1030,20],[1030,330],[860,355],[600,350],[350,345],[270,330]];
   g.save();g.beginPath();sheet.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x-l,y-scrollYpx));g.closePath();g.clip();
   if(night){g.fillStyle='rgba(12,18,48,.46)';g.fillRect(0,0,frameWidth(),H)}
   const c=(T%23)/23;
   if(c>.82){const k=(c-.82)/.18,x=270+(1030-270)*k;
     g.fillStyle='rgba(8,8,16,.55)';g.fillRect(x-60-l,0,120,H)}
   g.restore();
   beamShade(700,200,.28)
 }
});
passageBook.addNode('lightship',[44,8,2,1]);passageBook.addNode('lightshipLamp',[45,7,1,1]);passageBook.addNode('lightshipCabin',[44,9,1,1]);
passageBook.addEdges((edges,heard)=>{if(heard('lightship'))edges.push(['lightship','lowChoir'],['lightship','lightshipLamp'],['lightship','lightshipCabin'],['lightship','shore',true])});
passageBook.addTurns('lightship',{lightshipLamp:'Climb the tower from the deckhouse roof.',lightshipCabin:'Go in by the deckhouse door.',shore:'Row the keeper’s tender in from the stern.'});
passageBook.addTurns('lightshipLamp',{lightship:'Take the tower ladder down.'});
passageBook.addTurns('lightshipCabin',{lightship:'Go up on deck.'});

// The Hadal Nave is the floor of the world, below the Sleeper. There are no
// buildings and no surface to go back to, only living light. The way in is
// the fissure in the floor of the Houses of Sleep, which the Sleep main opens
// when it changes the water. The structures inside one rib cage follow the
// shape of the harbour. Nothing here explains that.
paintedRoom('hadalNave',{name:'The Hadal Nave',label:'Hadal Nave',
 plates:[['hadalRibs',0],['hadalConstellation',1774],['hadalPort',3548],['hadalFloor',5322]],
 deep:true,chart:[30,19,8,1],seamKind:'rock',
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
passageBook.addNode('hadalNave',[30,19,8,1]);
passageBook.addEdges((edges,heard)=>{if(heard('hadalNave')||(choirBook()?.mains&4))edges.push(['hadalNave','lowChoir'])});
passageBook.addTurns('hadalNave',{lowChoir:'Swim back up through the fissure at the west end.'});
passageBook.addTurns('lowChoir',{hadalNave:'Dive to the fissure under the Sleep main.',lightship:'Climb the lightship ladder past East Lantern.'});
passageBook.addTurns('lightship',{lowChoir:'Take the rope ladder at the bow down to the sea.'});
