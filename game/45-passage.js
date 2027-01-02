// One index for First Light. Positions form a folded section of the
// city, with the full 48 by 8 sounding chart directly beneath it.
// Each rectangle is made of survey cells. This is never a travel menu.
const passageBook=(()=>{
 let show=false,cursor=0;
 // Positions are on one ruler: screens west to east, with 0 at the
 // Arsenal's east pier where the coast begins. Rows run from the sky down
 // to the cellars. Widths match each room's own survey cells. See
 // notes/world.md before moving anything.
 const nodes={
   wood:[-27,1,14],roofs:[-13,1,3,2],fulling:[-17,4,2],hours:[-14,4,2],
   loftway:[-12,6,4,2],lucero:[-8,7,2],azul:[-6,7,2],liria:[1,7,2],
   patio:[-7,6],supper:[-5,6],alcove:[-4,6],lido:[-7,8,2],lidoGallery:[-7,5,2],backPassage:[-7,9,2],assay:[-5,8],
   heights:[-5,3,2,3],relay:[-3,3],arsenal:[-4,9,4,3],sixth:[-2,12,2],
   lowerBell:[-11,9],loft:[-11,8],shore:[0,8],
   saltPans:[5,9,2],weighHouse:[7,9,2],soundings:[9,9],emporium:[3,7],
   viaduct:[4,7,3],atrium:[7,7,3],organ:[10,7,3],crown:[13,7,3],throne:[16,7],
   belfry:[7,1,3],aviary:[10,1,3],fontaine:[11,0],
   undertow:[7,11,3],ossuary:[10,11,3],shaft:[4,11,1,4],court:[3,12]
 };
 const extraEdges=[];
 const countCells=()=>Object.values(nodes).reduce((sum,[,,w=1,h=1,drop])=>sum+(drop!=null?w:w*h),0);
 const heard=id=>id===place||visited.includes(id);
 function links(){
   const j=arc.journey,k=j.choir,h=j.home;
   const paths=['wood roofs','hours fulling','hours loftway lucero azul','liria shore','lucero patio',
    'azul heights relay','azul lido lidoGallery backPassage cisternPump','azul assay arsenal sixth','azul arsenal','arsenal lowChoir',
    'liria lowerBell loft','saltPans weighHouse','liria emporium viaduct atrium belfry aviary',
    'atrium undertow ossuary'];
   if(j.after)paths.push('hours roofs liria');
   if(h?.high?.passage)paths.push('lucero heights');
   if(j.shift?.exit)paths.push('loftway loft');
   if(j.lift)paths.push('hours loft');
   if(j.dial)paths.push('roofs belfry');
   if(h?.room?.key)paths.push('azul alcove');
   if(h?.invited)paths.push('azul supper');
   if(h?.lidoNight?.freight?.line)paths.push('lucero lidoGallery');
   if(h?.six?.proof)paths.push('relay sixth');
   if(k?.rose)paths.push('patio lowChoir');
   if(k?.race)paths.push('hours lowChoir');
   if(k?.east)paths.push('shore lowChoir');
   if(arc.liria?.fed)paths.push('liria soundings');

   if(flags.passage)paths.push('soundings atrium');
   if(arc.north)paths.push('aviary organ');
   if(arc.south)paths.push('ossuary organ');
   if(arc.short)paths.push('atrium organ');
   if(heard('atrium'))paths.push('emporium atrium');
   if(arc.north&&arc.south)paths.push('organ crown throne');
   if(heard('fontaine'))paths.push('aviary fontaine');
   if(postOpen())paths.push('undertow shaft');
   if(arc.delivered)paths.push('shaft emporium');
   if(arc.upper&&!arc.delivered)paths.push('shaft court');
   const edges=[];
   for(const path of paths){
     const ids=path.split(' ');
     for(let i=1;i<ids.length;i++)edges.push([ids[i-1],ids[i]])
   }
   // A skiff or a downstream swim can be one way. Never recommend
   // walking back by a route with no corresponding door.
   // Once the fort is taken the salt boat runs to it from the Quay. Until
   // then the road is the breakwater.
   if(arc.fort?.charter)edges.push(['liria','saltPans',true]);
   if(arc.liria?.cup===4)edges.push(['shore','undertow',true]);
   if(arc.fort?.charter&&heard('atrium'))edges.push(['liria','atrium',true]);
   if(flags.bakeryKey)edges.push(['breakwater','weighHouse',true]);
   if(!j.after&&heard('liria'))edges.push(['liria','roofs',true]);
   if(!j.after&&heard('hours'))edges.push(['hours','roofs',true]);
   // The cisterns: the plaza grate, the culvert and the pump ladder go one way.
   // Painted regions declare their own links. A region shows once any of
   // its rooms, or a room it opens from, has been visited.
   for(const add of extraEdges)add(edges,heard);
   if(j.rehearsal||place==='throne'&&flags.won||place==='court')return [];
   return edges
 }
 // The painted entrances and the route finder share their positions.
 const ports={
   get arsenal(){return choirDoors[0]},get patio(){return choirDoors[1]},
   get hours(){return tailraceMouth},get shore(){return choirDoors[3]},
   // The lightship ladder past East Lantern and the fissure under the Sleep main.
   lightship:[45990,680],hadalNave:[33000,5640]
 };
 // Estimate crossings in screens. The coast is one simulation, but two
 // doors into it may be 46 screens apart. Settle each sea inlet separately.
 function atlas(){
   const edges=links(),paths=new Map(),done=new Set();
   const queue=[{id:place,path:[place],cost:0}];
   while(queue.length){
     queue.sort((a,b)=>b.cost-a.cost);
     const {id,path,cost}=queue.pop();
     const key=id==='lowChoir'?id+path.at(-2):id;
     if(done.has(key))continue;
     done.add(key);
     if(!paths.has(id))paths.set(id,path);
     for(const [a,b,oneWay] of edges){
       const next=a===id?b:!oneWay&&b===id?a:null;
       if(!next||path.includes(next)||done.has(next))continue;
       let length=1;
       if(id==='lowChoir'){
         const [x,y]=ports[path.at(-2)]||[hero.x,hero.y-70];
         const [u,v]=ports[next];
         length+=abs(u-x)/W+abs(v-y)/H
       }
       queue.push({id:next,path:[...path,next],cost:cost+length})
     }
   }
   return {edges,paths,ids:[...paths.keys()]}
 }
 // The chart helps find the first physical handhold. It never moves the player.
 const turns={
   wood:{roofs:'Past the Broken Mile, take the path east under the last trees.'},
   roofs:{wood:'Leave by the western foot of the roofs.',liria:'Take the watch stair, just east of the bell.',hours:'Go down to the middle of the low arcade.',belfry:'Take the rain wheel on the western roof.'},
   hours:{roofs:'Return through the low arch west of Rosa.',fulling:'Enter above the laundry, past the blue hem.',loftway:'Cross the wheel floor to the east landing.',loft:'Take the freight lift at the east wall.',lowChoir:'Dive at the blue tie beneath the laundry.'},
   loftway:{lucero:'Leave by the red gate below the high desk.',hours:'Use the upper landing at the west wall.',loft:'Ride the cage beyond the high desk.'},
   lucero:{lidoGallery:'Ride the line east of Berta.',patio:'Take the garden gate past the orange tree.',heights:'Climb to the linen stair above the cats.',loftway:'Take the red gate west of the ovens.'},
   lido:{lidoGallery:'Take the stair between Simón and the heel plates.',azul:'Leave by the shell arch on the left.'},
   lidoGallery:{lucero:'Take the bakery line from the balcony.',lido:'Down the stair on the left.',backPassage:'Use the cage in the middle.'},
   backPassage:{lidoGallery:'Up the red stair at the far right.',cisternPump:'Down the stair under the chain at the far left.'},
   azul:{lido:'Try the shell at the west end of the plaza.',assay:'Look for the green lamp west of the Arsenal steps.',arsenal:'Take the steps near the middle of the plaza.',heights:'Climb to the top of the east stair.',supper:'Knock at the blue door.',alcove:'Take the red door by the stair.'},
   patio:{lowChoir:'Look for the iron ring at the far end of the garden.'},
   heights:{lucero:'Take the linen stair on the washing floor.',relay:'Cross the highest landing to the east.'},
   relay:{sixth:'Take the wire cage down from the proof lamp.'},
   sixth:{relay:'Ride the cage up from the middle landing.',arsenal:'Swim through the west outfall.'},
   arsenal:{azul:'Take the stairs above the western jetty.',assay:'Find the workshop on the west pier.',sixth:'Dive to the foot of the eastern wall.',lowChoir:'Cross the east pier on foot or swim out below it.'},
   lowChoir:{hours:'Dive to the wheel below the Little Mouths. Look for a blue tie.',patio:'Rise on the Roses main. Turn west to the iron ring.',arsenal:'Walk west on the pier or dive below it and swim west.',shore:'Swim under the lightship to East Lantern.'},
   liria:{roofs:'Take the tile stair, west of the ferry.',azul:'Enter the plaza by the chalk hand.',saltPans:'Take the salt boat east of the ferry, once the fort is yours.',lowerBell:'Board the ferry at the centre of the quay.',soundings:'Take the blue stair by the orange tree.',atrium:'Ask for the salt boat to the theatre.',weighHouse:'Ask for the baker’s stair at the salt boat.'},
   shore:{undertow:'Look for the reflection at the last post.',lowChoir:'Descend at East Lantern, east of the post.'},
   lowerBell:{liria:'Take the ferry from the eastern landing.',loft:'Take the door just west of the ferry.'},
   loft:{hours:'Ride the laundry lift on the east side.',loftway:'Take the cage in the middle of the loft.'},
   atrium:{belfry:'Climb the west shell to the high door.',undertow:'Take the low door, east of the harp.',emporium:'Climb the east shell to the high door.'},
   undertow:{shaft:'Find the winged hatch near the east end.'}
 };
 function bearing(path){
   const [a,b]=path;
   if(arc.journey.rehearsal)return 'Fencing rehearsal    ·    The west door returns to the title.';
   if(a==='court')return flags.won?'Carry the last prayer back to the gunsmith.':'The office is sealed until the keeper falls.';
   if(!b&&!arc.journey.after&&['wood','roofs'].includes(a))
     return 'Beyond the trees, the watch bell opens the way down to Santa Liria.';
   if(!b)return 'Blue   explored      ·      Outline   unvisited      ·      Gold   route';
   return turns[a]?.[b]||(rooms[a].west===b?'Leave by the west end.':rooms[a].east===b?'Leave by the east end.':'First crossing    ·    '+rooms[b].name)
 }
 function toggle(){
   cursor=0;show=!show;choiceRects=[];infoUpdate();beep('move')
 }
 function turn(d){
   const n=atlas().ids.length;cursor=(cursor+d+n)%n;beep('move')
 }
 function handle(change){
   if(hit('brace')){toggle();return true}
   if(!show)return false;
   if(hit('pause')||confirm()){toggle();return true}
   if(change)turn(change);
   return true
 }
 // Cut a small view from the actual scene before the overlay. It shows
 // the local landmark and tide without loading a second room for the map.
 let vista;
 function capture(){
   if(vista)return;
   vista=document.createElement('canvas');vista.width=298;vista.height=168;
   const ctx=vista.getContext('2d');
   ctx.imageSmoothingQuality='high';
   const w=Math.min(c.width,1280),h=w*168/298;
   ctx.drawImage(c,(c.width-w)*.5,(c.height-h)*.5,w,h,0,0,298,168)
 }
 function frame(pic,x,y,w,h,level=.5){
   if(!pic)return;
   const scale=Math.max(w/pic.width,h/pic.height);
   const sw=w/scale,sh=h/scale;
   cartouche(x-5,y-5,w+10,h+10,false);
   g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(pic,(pic.width-sw)*.5,(pic.height-sh)*level,sw,sh,x,y,w,h);
   g.restore()
 }
 function paint(){
   const {edges,paths,ids}=atlas(),target=ids[cursor]||place,path=paths.get(target),k=arc.journey.choir;
   const C=11.3,X=a=>58+(a+27)*C,Y=b=>128+b*18;
   const centre=id=>{
     const [x,y,w=1,h=1,drop]=nodes[id];
     return drop!=null?[X(x+w/2),Y(y+w/2*drop+.5)]:[X(x+w/2),Y(y+h/2)]
   };
   const active=(a,b)=>path.includes(a)&&path.includes(b)&&abs(path.indexOf(a)-path.indexOf(b))===1;
   const early=ids.length===2&&(place==='wood'||place==='roofs');
   if(!early)capture();
   dark(.77);box(39,28,882,664,'#060e25fd','#b78654');copper(46,810,75);
   pix('World',480,64,4,gold);
   for(let j=0;j<=14;j++)for(let i=-27;i<=48;i++){
     g.fillStyle='#243452';g.fillRect(X(i),Y(j),2,2)
   }
   // Routes run along the source's row, then down or up to the target.
   // A route into the coast drops to the top of the sounding chart and runs
   // along it to the real door.
   const route=(a,b,on)=>{
     if(!paths.has(a)||!paths.has(b))return;
     const main=b==='lowChoir',[x,y]=centre(a);
     const colour=on?gold:heard(a)&&heard(b)?'#50a9b4':'#48526c';
     g.beginPath();g.moveTo(x,y);
     if(main){
       const u=X((ports[a]?.[0]??0)/W);
       g.lineTo(x,404);g.lineTo(u,404);g.lineTo(u,409)
     }else{
       const [u,v]=centre(b);
       if(abs(v-y)<12)g.lineTo(u,v);
       else{g.lineTo(u,y);g.lineTo(u,v)}
     }
     g.strokeStyle='#071129';g.lineWidth=on?7:5;g.stroke();
     g.strokeStyle=colour;g.lineWidth=on?3:2;g.stroke()
   };
   for(const high of [false,true])for(const [a,b] of edges)if(active(a,b)===high)route(a,b,high);
   const order=Object.entries(nodes).sort(([,a],[,b])=>(b[4]!=null)-(a[4]!=null)||(b[5]?1:0)-(a[5]?1:0));
   for(const [id,[x,y,w=1,h=1,drop,under]] of order){
     const known=heard(id),here=id===place,to=id===target;
     if(!known&&!paths.has(id))continue;
     const outline=here?cream:to||path.includes(id)?gold:known?'#68dbea':'#5a6d90';
     const cell=(u,v,lit)=>{
       g.fillStyle=lit?here?'#cd6c42':'#36709c':known?'#173855':'#101732';
       g.fillRect(u+1,v+1,C-3,14)
     };
     if(drop!=null){
       // A stair: one cell per column, stepping down.
       for(let i=0;i<w;i++){
         const u=X(x+i),v=Y(y+i*drop);
         g.fillStyle=outline;g.fillRect(u,v,C-1,16);
         cell(u,v,known&&arc.cells[id+i])
       }
       if(here){const i=clamp(Math.floor(hero.x/(rooms[id].wide/w)),0,w-1);gem(X(x+i)+C/2,Y(y+i*drop)+8,6,cream)}
       if(paths.has(id))choiceRects.push([X(x)-1,Y(y)-1,w*C,(w*drop+1)*18,()=>{cursor=ids.indexOf(id);beep('move')}]);
       continue
     }
     const u=X(x),v=Y(y);
     g.fillStyle=outline;g.fillRect(u,v,w*C-2,h*18-2);
     for(let j=0;j<h;j++)for(let i=0;i<w;i++)
       cell(u+i*C,v+j*18,known&&(w*h===1||arc.cells[id+(j*w+i)]));
     if(here){
       const a=clamp(hero.x/(w===1?rooms[id].wide:inPainted(id)||rooms[id].cell?rooms[id].wide:w*W),0,1),
         b=clamp((hero.y-70)/(inPainted(id)?rooms[id].height:h*H),0,1);
       gem(u+clamp(w*C*a,5,w*C-5),v+clamp(h*18*b,4,h*18-5),6,cream)
     }
     if(paths.has(id))choiceRects.push([u-1,v-1,w*C,h*18,()=>{cursor=ids.indexOf(id);beep('move')}])
   }
   // Labels find a free spot beside their place: below, above, right or left.
   const boxes=Object.entries(nodes).filter(([id])=>heard(id)||paths.has(id)).map(([,[x,y,w=1,h=1,drop]])=>
     drop!=null?[X(x),Y(y),w*C,(w*drop+1)*18]:[X(x),Y(y),w*C,h*18]);
   if(!early)boxes.push([56,296,157,138]);
   const clear=(l,t,w,h,low=402)=>l>44&&l+w<916&&t>86&&t+h<low&&!boxes.some(([a,b,c,d])=>l<a+c&&a<l+w&&t<b+d&&b<t+h);
   for(const [id,name] of [['wood','Saltwood'],['roofs','Tile Sea'],['hours','Mill'],['loftway','Night Line'],
      ['azul','Plaza'],['liria','Quay'],['arsenal','Arsenal'],['lowerBell','Lower Bell'],['heights','Calle del Aire'],
      ['saltPans','Serein'],['atrium','Orpheum'],['belfry','Belfry'],['crown','Crown'],['undertow','Procession'],
      ...paintedLabels()]){
     if(!nodes[id]||!(paths.has(id)||heard(id)))continue;
     const [x,y,w=1,h=1,drop]=nodes[id],width=name.length*7.2+6,tall=drop!=null?w*drop+1:h;
     // Nearest first, then a little further out, so a crowded quarter still names its new places.
     const cx=X(x+w/2),r=X(x+w)+width/2+3,l=X(x)-width/2-3,spots=[[cx,Y(y+tall)+9],[cx,Y(y)-9],[r,Y(y+tall/2)],[l,Y(y+tall/2)],
       [r,Y(y)-9],[l,Y(y)-9],[r,Y(y+tall)+9],[l,Y(y+tall)+9],[cx,Y(y+tall)+27],[cx,Y(y)-27]];
     const low=Y(y)>402?506:402,spot=spots.find(([u,v])=>clear(u-width/2,v-8,width,16,low));
     if(!spot)continue;
     const [u,v]=spot;boxes.push([u-width/2,v-8,width,16]);
     g.fillStyle='#060e25ef';g.fillRect(u-width/2,v-8,width,16);
     write(name,u,v,15,heard(id)?cream:dim)
   }
   if(early){
     const pic=place==='wood'?art.wood:openingLight.get('tileSea');
     frame(pic,84,212,816,257,place==='wood'?.49:.32);
     pix('Santa Liria',795,430,2,cream)
   }else{
     frame(vista,60,300,149,84);
     pix('Here',134,396,2,gold);
     write(onChoir()?basinAt(hero.x,hero.y-70)[2]:rooms[place].name,134,426,16,cream,'center',151)
   }
   if(early){
     pix('The watch stair',670,147,2,dim);
     pix('Closed',670,169,2,gold)
   }else if(k||paths.has('lowChoir')){
     bathymetry(k,X(0),410,48*C,71,0,choirWidth,true);
     // Mark the exact depth and column of the selected return, even
     // if that end of the coast is well beyond the local chart.
     for(const [id,[x,y]] of Object.entries(ports)){
       if(!active(id,'lowChoir'))continue;
       const u=clamp(X(x/W),X(0)+6,X(48)-6),v=410+71*y/5760;
       g.strokeStyle=gold;g.lineWidth=2;g.beginPath();g.arc(u,v,7,0,rad);g.stroke()
     }
     if(target==='lowChoir'){g.strokeStyle=gold;g.strokeRect(X(0),410,48*C,71)}
     if(paths.has('lowChoir'))choiceRects.push([X(0),410,48*C,71,()=>{cursor=ids.indexOf('lowChoir');beep('move')}])
   }else{
     for(let j=0;j<4;j++)for(let i=0;i<200;i++){
       const u=84+i*4,v=434+j*9+Math.sin(i*.18+j)*5;
       line(u,v,u+4,v+.5,'#153358',2)
     }
   }
   write(rooms[place].name+'    /    '+(target===place?'Here':heard(target)?'Surveyed':'Unvisited'),480,107,18,dim);
   btn('<',123,495,76,41,false,()=>turn(-1),3);
   btn('>',837,495,76,41,false,()=>turn(1),3);
   pix(rooms[target].name,480,508,3,target===place?cream:gold);
   const routeNames=path.map(id=>rooms[id].name.replace(/^The /,''));
   const road=target===place?'White marks your position. Select a room to trace the connections.':
     routeNames.length>6?routeNames.slice(0,4).join('   ›   ')+'   ›   …   ›   '+routeNames.at(-1):routeNames.join('   ›   ');
   write(road,480,560,20,cream,'center',795);
   write(bearing(path),480,600,19,cold,'center',794);
   btn('Local'+(wasTouch?'':controller?'   R3':'   G'),480,643,217,35,true,toggle,2)
 }
 return {get landCells(){return countCells()},
   addNode(id,rect){nodes[id]=rect},addEdges(fn){extraEdges.push(fn)},
   addTurns(from,map){turns[from]={...turns[from],...map}},
   reset(){show=false;cursor=0;vista=null},get show(){return show},paint,handle,atlas,toggle}
})();
