// The town, head down. Under one shelf in every chamber of the Low Choir hangs
// a piece of the town above, by its feet, and beside it a scallop bowl turned
// over with air in it. In the town they put out a bowl of water at night for
// whoever is under the sea. Down here somebody puts out a bowl of air.
//
// So each of the forty-one chambers belongs to one room of the town. The art is
// Astra's roof, back-street, landmark and lightship pieces.
//
// name of the chamber, the town room it answers, kit, cut, height in the world,
// what it is called, and what the swimmer makes of it.
const underside=[
 ['West Road','wood','roofKit',9,104,'A weathercock','There’s a bare post on the Saltwood road where this ought to be. I always took it for a hitching post. It’s pointing straight down, wind or no wind.'],
 ['The Weather Line','viaduct','landmarkKit',1,190,'The little mast','It’s the wireless mast off the Viaduct, and it comes up to my chin. Somebody’s run a wire from it down into the water.'],
 ['The Outfall','hours','backKit',3,118,'The end of the drain','This is where the Mill of Small Hours empties out. They’ve tied a jar to the pipe to catch the blue on washing days.'],
 ['Net Street','loft','lightshipKit',2,150,'A net, half mended','They hang nets like this in the Sail Loft, by the hem, so the weights don’t tangle. Whoever’s mending this one ties a neater knot than we do.'],
 ['The Baptistery','belfry','landmarkKit',0,196,'A bell tower','That’s our Belfry, no taller than a child, hung by its foundations. They’ve even put the crack in the right side of the bell.'],
 ['Fig Banks','longRoofs','roofKit',10,140,'A roof cistern','It’s a roof cistern, the same as the one on the Long Roofs, only it’s upside down and what it’s full of is air.'],
 ['The Bell Crane','lowerBell','roofKit',11,124,'The arm of a hoist','Alma swore somebody had stolen the hoist off the Lower Bell. They have, and they’ve been greasing the hook ever since.'],
 ['Fathom Row','lucero','backKit',8,138,'A street lamp','It’s a street lamp off Calle Lucero, bracket and all. There must be a pair of them, because the one up there was lit when I left.'],
 ['Hook Shoal','harbourCrossing','breakKit',4,118,'A mooring ring','There’s a mooring ring like this under the ferry steps. This one’s in the ceiling, and it’s been used more.'],
 ['Salt Quay','saltPans','breakKit',1,96,'Bollard sixteen','Number sixteen. At Fort Serein the bollards go from fifteen to seventeen, and the guards blame the clerk.'],
 ['The Laundry','waterside','laundryKit',5,150,'Washing','Somebody’s washing from Calle Lucero, and it’s hanging up instead of down. The red dress has been let out since I last saw it.'],
 ['The Rose Pipe','patio','backKit',4,176,'A balcony','A balcony with its geraniums still on it, hung by its feet under Belén’s yard. Somebody’s been taking the dead heads off.'],
 ['The Sounding Arch','chainHouse','backKit',7,178,'An arch','I said hello under it, for something to say. The Chain House said it back, and then said it again after I’d stopped.'],
 ['The Cupola','assay','backKit',1,126,'An oven door','Roque’s oven door has a crack just there, from the corner to the hinge. This one’s hot as well.'],
 ['The Empty Ward','azul','backKit',2,120,'A skylight','That’s the skylight from the room to let, on the plaza. You’d get a good look at the tenants from here, if there were any.'],
 ['The Screen','atrium','landmarkKit',5,160,'A theatre front','The front of the Orpheum, small enough to carry. They’ve pinned a name to every seat, and I know about half of them.'],
 ['The Old Castings','arsenal','lightshipKit',0,146,'A lock door','A lock door from the Arsenal that never got hung. It’s stamped seven, and there are only six locks in the yard.'],
 ['The Salt Pans','fontaine','breakKit',6,56,'A pool','There’s a pool of water on the ceiling and it’s staying there. That’s the sky over the Violet Spring in it, not ours.'],
 ['The Long Ear','relay','roofKit',2,128,'A chimney pot','Put your ear to the pot and you can hear Amparo reading out tonight’s messages in the Relay Room. Somebody down here is taking them down. I can hear the pencil.'],
 ['East Lantern','lightship','lightshipKit',5,132,'A deck lamp','The lightship carries six deck lamps and this is the same make. I don’t suppose the keeper knows he has a seventh.'],
 ['Boiler Steps','fulling','backKit',10,112,'Mill towels','Mill towels, with the three blue stripes. Nelo’s always one short at the end of the week, and he always thinks it’s me.'],
 ['The Little Mouths','cisternPump','roofKit',7,112,'A rain gutter','It’s a gutter off the Long Roofs. The pump warden keeps asking where his extra water comes from, and it’s from here.'],
 ['Cobbler’s Walk','coveredStairs','backKit',6,64,'A landing','One of the steps off the Covered Stairs, set into the ceiling. Two people have just crossed it with wet feet, a child and a man in boots.'],
 ['The Jaw','ossuary','backKit',11,164,'A door with a notice','It’s the rent notice from the Mouth of the Deep. Somebody’s written across the bottom, “Which of us?”'],
 ['The Hammer House','loftway','backKit',5,160,'A watchman’s box','One of the huts off the Night Line. They said it blew away in a gale. There’s a stool in it, and a stove, and two cups.'],
 ['The Bypass','undertow','lightshipKit',3,92,'A handrail','That’s the handrail from the Procession. I never knew why it was so shiny along the bottom.'],
 ['The Weighbridge','weighHouse','breakKit',0,104,'A step','A step off the Weigh House stair, with two sums chalked on it, what it weighs up there and what it weighs down here. The second one’s less than nothing.'],
 ['The Dormitory','berta','roofKit',6,172,'An attic window','It’s the attic window over Berta’s oven, with the same crack in the pane. There’s a bed inside and the blanket’s turned back.'],
 ['Black Vein','crown','floodPlates',7,86,'A blank plate','A flood plate with nothing on it, like the one at the top of the Storm Crown. They’ve laid four screws out next to it.'],
 ['The Chain Pit','wireShaft','lightshipKit',7,126,'The end of a chain','I think this is the other end of the chain in the Wire Shaft. They’ve coiled it from the outside in.'],
 ['Lost Anchors','liria','breakKit',5,112,'A tender','A ship’s tender, tied up by the keel. There’s a ferry ticket to Santa Liria under the seat, and it’s the return half.'],
 ['Salt Cellars','supper','backKit',0,172,'A kitchen window','Paz’s kitchen window, with her pot on. There are two bowls out, and one of them’s set where nobody could reach it from the chair.'],
 ['Back of the Mills','alcove','roofKit',8,126,'Two sheets','Those are the sheets off the bed behind the Red Door. One of them’s been darned with fishing line and you can hardly feel it.'],
 ['Old Iron','breakwater','breakKit',2,150,'A ladder','So this is where the ladder from the sea wall went. The rungs are worn, but only on the underneath.'],
 ['The Marble Drift','lido','landmarkKit',4,150,'A dome','The dome of the Lido, about the size of a hatbox. They’ve put a candle in it so you can see the bathers.'],
 ['Potter’s Field','roofs','roofKit',0,62,'A row of tiles','Every tile on the Tile Sea has a thumbprint on the back of it. So do these, and it’s the same thumb.'],
 ['The Counterweight','heights','roofKit',3,140,'A chimney stack','When the chair goes up on Calle del Aire something has to come down. It turns out to be a chimney, and it’s still smoking.'],
 ['The Sleeper','aviary','backKit',9,140,'A birdcage','The Moth House has cages like this. The door’s been wired open, and there’s seed in the dish.'],
 ['Black Glass','throne','lightshipKit',6,138,'A piece of curved glass','It’s a curved piece off the Regent’s window, and it only works from this side. You can see right in.'],
 ['The Last Sounding','soundings','lightshipKit',4,168,'A ship’s door','A ship’s door, with the depth chalked on it and crossed out and chalked again. That’s what they do every morning at the Sounding House.'],
 ['East of the World','shore','landmarkKit',2,140,'A toy lightship','Somebody’s made a little lightship and hung it where the real one would be, if the sea were the sky. There’s a candle end in it.']
].map(([chamber,room,kit,cut,h,name,text],id)=>({id,chamber,room,kit,cut,h,name,text}));
const underFound=()=>arc.journey?.under||[];
// Each hangs from the underside of a shelf with clear water below it, away
// from everything that already has a use. In the air it stands on a spar.
(function hangThem(){
 const busy=[...choirBells,...choirGather,...choirBrood.map(b=>({x:b.x,y:b.y})),...seaMains,...seaMains.map(m=>({x:m.x,y:m.lip-92})),
   ...glassFry.map(([x,y])=>({x,y})),{x:stillEye[0],y:stillEye[1]},{x:33000,y:5640},{x:4620,y:2540},{x:8990,y:3040},{x:45040,y:2640},{x:9530,y:542},{x:97,y:940},{x:116,y:1830}];
 const free=(x,y,r)=>!busy.some(b=>abs(b.x-x)<r&&abs(b.y-y)<r);
 const wet=([a,b,d,e])=>(l,t,r,f)=>l<d&&r>a&&t<e&&f>b;
 for(const [row,[,cells]] of seaTiers.entries())for(const [j,[x0,,name]] of cells.entries()){
   const o=underside.find(u=>u.chamber===name);if(!o)continue;
   const x1=cells[j+1]?.[0]??choirWidth,mid=(x0+x1)/2,t=row===1?surface:seaTiers[row][0],b=seaTiers[row+1]?.[0]||5760;let best=null;
   if(!row){
     for(const [l,r,y] of choirTops)if(l>x0+300&&r<x1-200&&r-l>180&&y>420&&y<960){const x=(l+r)/2;if(free(x,y-60,170)){const score=abs(x-mid);if(!best||score<best[0])best=[score,x,y,false]}}
   }else for(const s of choirStone){
     const [l,,r,y]=s;if(y<t+90||y>b-250||s[4]==='shell'||s[4]==='sieve'||s[4]==='sluice')continue;
     for(let x=Math.max(l,x0)+110;x<=Math.min(r,x1)-150;x+=40){
       if(choirStone.some(q=>q!==s&&wet(q)(x-150,y+4,x+190,y+270)))continue;
       if(!free(x+20,y+110,190))continue;
       const score=abs(x-mid)+abs(y-(t+b)/2)*.7;if(!best||score<best[0])best=[score,x,y,true]
     }
   }
   if(!best&&row===1){
     // No shelf. It hangs from the sea itself, as a reflection would, with
     // nothing standing above it.
     for(let x=x0+300;x<x1-300;x+=40){
       if(choirTops.some(([l,r])=>x>l-170&&x<r+170)||choirJets.some(j=>abs(j-x)<210)||!free(x,1400,200))continue;
       const score=abs(x-mid);if(!best||score<best[0])best=[score,x,1290,true]
     }
     if(best)o.sea=true
   }
   if(best)[,o.x,o.y,o.down]=best
 }
})();
const underY=o=>o.sea?surfaceAt(o.x)+2:o.y;
// When each bowl fills again. Every new or loaded game starts with them full.
// Words about a thing overhead go under it.
let underAt=null;
const underTalk=()=>!!underAt&&mode==='talk'&&abs(hero.x-underAt.x)<200&&abs(hero.y-underY(underAt))<420;
const underAir=new Map();let underGame=null;
const underTaken=id=>{if(arc.journey!==underGame){underAir.clear();underGame=arc.journey}return underAir.get(id)>T};
function underLook(o){
 underAt=o;const first=!underFound().includes(o.id);
 if(first){arc.journey.under=[...underFound(),o.id];beep('tink')}
 const n=underFound().length,k=choirBook();
 if(o.down&&!o.sea&&hero.wet&&!underTaken(o.id)){k.breath=Math.min(1,k.breath+.5);underAir.set(o.id,T+40);for(let i=0;i<9;i++)fx(o.x+92+rnd(-20,20),o.y+40,rnd(-12,12),-60,1,'bubble',cream,4)}
 const say1=[[localHero(),o.text]];
 if(first&&n===1){recordNote('underside');say1.push([localHero(),o.sea?'It’s the right way up, if you live down here.':o.down?'There’s air in the bowl. Somebody’s left it for me.':'Who put that up here?'])}
 if(first&&o.sea&&!arc.journey.underSea){arc.journey.underSea=true;say1.push([localHero(),'It’s a reflection. There’s nothing up there for it to be a reflection of.'])}
 if(first&&n===12){recordNote('underTwelve');say1.push([localHero(),'One for every room. They’ve done the whole town.'])}
 if(first&&n===underside.length){hero.max++;hero.hp=hero.max;recordNote('underAll');say1.push([localHero(),'That’s all of them. That’s everywhere I’ve ever been.'])}
 say(say1,()=>{underAt=null});
 if(first&&n===underside.length)prize('A place laid for you   /   + Heart')
}

function underObjects(contact){
 for(const o of underside)if(o.x!=null&&abs(hero.x-o.x)<700)contact(o.x+(o.sea?0:30),o.down?underY(o)+96:o.y-60,o.name,()=>underLook(o),118,120)
}
// Everything brought down here has taken the colour of the water.
const underCuts=new Map();
function underCut(o){
 if(underCuts.has(o.id))return underCuts.get(o.id);
 const img=art[o.kit],c0=castCut[o.kit]?.[o.cut];if(!img?.naturalWidth||!c0)return null;
 const s=o.h/c0[3],cv=document.createElement('canvas');cv.width=Math.round(c0[2]*s);cv.height=Math.round(o.h);
 const q=cv.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';
 if(o.down){q.translate(0,cv.height);q.scale(1,-1)}
 q.drawImage(img,...c0,0,0,cv.width,cv.height);
 if(o.chamber==='Cobbler’s Walk'&&art.footprints)for(const [n,x,y,k] of [[0,.2,.44,.052],[1,.36,.56,.052],[0,.54,.42,.052],[1,.7,.54,.05],[3,.14,.2,.056],[4,.34,.3,.056],[3,.55,.18,.056],[4,.76,.28,.054]]){
   const f=castCut.footprints[n];q.save();q.translate(x*cv.width,y*cv.height);q.scale(1,.62);q.rotate(1.57);q.drawImage(art.footprints,...f,-f[2]*k/2,-f[3]*k/2,f[2]*k,f[3]*k);q.restore()
 }
 if(o.down){q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-atop';q.fillStyle=o.kit==='landmarkKit'?'rgba(132,178,204,.42)':'rgba(8,62,86,.3)';q.fillRect(0,0,cv.width,cv.height)}
 underCuts.set(o.id,cv);return cv
}
const underLit={backKit0:1,backKit1:1,backKit8:1,roofKit6:1,lightshipKit5:1};
function paintUnder(left,top,w){
 for(const o of underside){
   if(o.x==null||o.x<left-260||o.x>left+w+260||o.y<top-60||o.y>top+H+320)continue;
   const cv=underCut(o),oy=underY(o);if(!cv)continue;
   const sway=o.down?Math.sin(T*.9+o.id)*.018:0,lit=underLit[o.kit+o.cut];
   if(lit)shine(o.x,oy+o.h*.55,120+8*Math.sin(T*5+o.id),'#ffab4a5e');
   g.save();g.translate(Math.round(o.x),Math.round(oy));
   if(o.down){
     if(o.sea){
       // Broken by the swell, in strips, like anything seen in moving water.
       for(let y=0;y<cv.height;y+=3){const n=Math.min(3,cv.height-y);g.drawImage(cv,0,y,cv.width,n,Math.round(-cv.width/2+Math.sin(T*2.1+y*.11)*2.4*(1-y/cv.height)),y-2,cv.width,n)}
     }else{
       // Two cords, up into the rock.
       for(const d of [-1,1]){const u=Math.round(d*cv.width*.3);line(u,-54,u,4,'#150d1c',5);line(u,-54,u,4,'#7d6a58',2);g.fillStyle='#c8a05a';g.fillRect(u-4,-56,8,5)}
       g.rotate(sway);g.drawImage(cv,-Math.round(cv.width/2),-3)
     }
   }else g.drawImage(cv,-Math.round(cv.width/2),-cv.height+3);
   g.restore();
   if(!underFound().includes(o.id)&&Math.sin(T*1.6+o.id)>.9)star(o.x+cv.width*.3,oy+(o.down?1:-1)*o.h*.4,5,cream);
   if(!o.down||o.sea)continue;
   // The bowl, and the air in it: a silver skin that will not lie still.
   const bx=Math.round(o.x+Math.max(74,cv.width/2+34)),by=Math.round(o.y),img=art.scallopBowl,taken=underTaken(o.id);
   if(img){const s=58/704;g.save();g.translate(bx,by+2);g.scale(1,-1);g.imageSmoothingEnabled=true;g.drawImage(img,-29,-Math.round(310*s),58,Math.round(310*s));g.restore()}
   if(!taken){
     g.strokeStyle='rgba(214,244,255,.85)';g.lineWidth=2;g.beginPath();
     for(let i=-22;i<=22;i+=4){const y=by+25+Math.sin(T*3+i*.3+o.id)*1.4;i===-22?g.moveTo(bx+i,y):g.lineTo(bx+i,y)}g.stroke();
     shine(bx,by+22,34,'#bfefff55');const u=(T*.5+o.id*.37)%1;if(u<.4)star(bx+10,by+22,3+3*Math.sin(u*8),cream)
   }
 }
}
Object.assign(fieldNotes,{
 underside:['The town, head down','Under the shelves of the Low Choir hang pieces of our town, by their feet, each with a bowl of air beside it. We put out water for them. They put out air for us. There seems to be one in every chamber.'],
 underTwelve:['Keeping a place','Twelve rooms of the town so far, and not one thing broken or out of order. Whoever lives under there isn’t taking our things. They’re keeping them ready.'],
 underAll:['A place laid','Forty-one chambers, and a piece of home in every one. I had a bowl in all of them.']
});
