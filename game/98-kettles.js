// A ship takes one pair per watch. The cargo remains in the wet drawer's
// inventory right up to the point of seizure or delivery. The lift and
// the tap share one tank. The drum cannot turn while the main is held.
Object.assign(facePlates,{
 Amadeo:['nightFaces',0,'shell'],Lidia:['nightFaces',1,'rose'],
 Ruy:['nightFaces',2,'wheel'],Tomasín:['nightFaces',3,'jar']
});
Object.assign(fieldNotes,{
 saltBill:['The Lido bill','Amadeo wants two night salts a watch. Bring them to the chain on the Linen Walk. Twelve gold for the first and eighteen for the second. The cage upstairs goes down. The flywheel in the Brass Main comes up.'],
 brassCuff:['Sounding cuff','A pair of shells with a weight running free. The warden hears the valves in his wrists. I can feel the kick under the music now.'],
 porterBill:['Hot water included','I drew the pressure off the baths. Amadeo charges for the water twice. I saw the second lot come up the stairs in two kettles.'],
 bakersLine:['The outside line','Lidia has a standing order with the ovens in Lucero. Follow the water up from the bread shop, or take the bucket down from her balcony.'],
 ruyBook:['The seal inspector','Three windows on the Linen Walk. Wait under the stone before each crossing. Keep out of his light, even in the air. He takes the stamped sack or anything outside the sealed pockets.'],
 tiedSalt:['One for the room','One sack up. The second pays better on the same watch. Amadeo settles at the scale.'],
 freightPaid:['Thirty gold','Two measures to one ship. Amadeo put the little brass weights back in the velvet box. One had the bottom filed out.']
});
const freight=(()=>{
 const blank=()=>({met:false,intro:false,stairs:false,permit:false,deal:false,referred:false,
   day:0,sold:0,survey:false,carrying:false,seen:0,seized:0,letter:0,
   tank:100,cold:0,round:0,line:false,paid:0});
 const lens=()=>place==='lidoGallery'?1.73:place==='backPassage'?1.22:1;
 const get=h=>h.lidoNight.freight??={...blank(),day:h.day};
 const house=()=>arc.journey.home;
 function valid(h,id){
   const f=h.lidoNight?.freight;
   if(f===undefined)return true;
   if(!f||typeof f!=='object'||Array.isArray(f))return false;
   const bounds={day:h.day,sold:2,seized:1e8,letter:2,tank:100,cold:h.day,round:3,paid:h.day};
   return Object.keys(blank()).every(k=>k==='seen'?Number.isFinite(f.seen)&&f.seen>=0&&f.seen<=1:
     Object.hasOwn(bounds,k)?Number.isSafeInteger(f[k])&&f[k]>=0&&f[k]<=bounds[k]:typeof f[k]==='boolean')
     &&(!f.carrying||id==='backPassage'&&f.deal&&f.sold<2)
     &&(!f.seen||id==='backPassage')&&(!f.letter||f.intro&&f.deal)&&(!f.paid||f.round>=2)
     &&(!f.sold||f.deal&&f.day>0)&&(!f.line||f.cold>0||f.survey)&&(!f.survey||f.line&&!f.cold&&f.intro&&f.deal)&&(!f.round||f.cold>0)
 }
 // Tick once per street clock and also after an explicit wait. Never
 // advance this in a drawing, a menu or a call to interaction().
 function watch(h){
   const s=h.lidoNight?.freight;
   if(!s)return;
   if(s.cold&&s.cold<h.day&&s.round>=1&&!s.line){
     s.line=true;s.round=3;recordNote('bakersLine')
   }
   if(s.day!==h.day){s.day=h.day;s.sold=0;s.tank=100}
 }
 function upstairs(h){
   const s=get(h);watch(h);
   const go=()=>arrive('lidoGallery',110,604,1);
   if(s.stairs)return go();
   askLiria('Simón','The owner’s back from the funeral. Give him a minute to get those shoes off.',[
     ['Wait on the stairs',()=>{
       s.stairs=true;
       say([['Simón','You can hear him coming. The left one squeaks.'],
         ['Elio','He put the ribbon off his coat on the dead man’s chair. Somebody had to sit there and tell people all night.'],
         [localHero(),'Who did?'],['Elio','Me.']],go)
     }]
   ])
 }
 function cuff(){
   if(flags.tideCuff)return;
   say([['The pump warden','Put your hand there. Feel that? One little knock before the pump lets go.'],
     [localHero(),'How long have you been down here?'],
     ['The pump warden','I could hear it when I started. Here, try these. They go over the leathers.'],
     ['The pump warden','In the Choir they point to air. At the salt comb, watch the weight. Up at the Lido, you can feel the drummer’s foot.']],()=>{
     flags.tideCuff=true;recordNote('brassCuff');prize('Sounding cuff')
   })
 }
 function owner(h){
   const s=get(h);
   if(!s.met){
     s.met=s.stairs=true;
     return say([['Amadeo','Sorry about the smell. I had to take a pair of shoes off a dead man.'],
       [localHero(),'For the funeral?'],
       ['Amadeo','His widow wants them. She put the first soles on those. She used to do all the shoes at the Lido.'],
       ['Amadeo','We won the doubles at San Telmo in those shoes. He led. I weighed nine stone.'],
       [localHero(),'You’re going to have to show me a photograph.'],
       ['Amadeo','You can have the whole bloody album if you’ll tell me what you came for.']],()=>owner(h))
   }
   const offers=[];
   if(!s.deal)offers.push(['Ask about the night boats',()=>{
     say([['Amadeo','The diving crews used to take the stuff to stay awake. Now half my customers come to hear the colour of the lamps.'],
       ['Amadeo','My brother took his pay in salt. Three months dead and the chemist was still giving him credit.'],
       [localHero(),which==='celia'?'I’m selling. What do you pay?':'What did he hear?'],
       ['Amadeo',which==='celia'?'Twelve for one. Thirty for the pair.':'Our mother turning the handle on the mangle. He’d sit an hour holding a wet shirt.'],
       ['Amadeo','Two measures a watch. Only the scale downstairs puts my stamp on a sack. Take the cage to the Linen Walk.']],()=>{
         askLiria('Amadeo','Twelve for the first. Eighteen for the second. Ruy takes what he catches you carrying.',[
           ['Take the work',()=>{s.deal=true;recordNote('saltBill');note('The cage goes down to the scale.',3)}]
         ])
       })
   }]);
   else offers.push(['The next shipment',()=>say([['Amadeo',s.sold===2?'The boat’s gone. Try me again next watch.':
     'Bring night salt from the Low Choir. Down the cage to the big chain. I pay on delivery.'],
     ['Amadeo','If the lift takes all the pressure, the girls have to buy their hot water by the kettle. That’s another four for me.']])]);
   if(s.cold&&!s.round)offers.unshift(['Settle the water bill',()=>bill(h)]);
   offers.push(['The man on the red stairs',()=>say([['Amadeo','Ruy? Came here to weigh a cargo. Stayed till four in the morning.'],
     ['Amadeo','There was a lad in a laundry hamper. I thought he meant to frighten him.'],
     [localHero(),'You left him in there till four?'],
     ['Amadeo','No. I went home at eleven.']])]);
   offers.push(['The empty chair',()=>say([['Amadeo','He was a dreadful bastard to his wife. I miss him most when the band comes in a little early.'],
     ['Amadeo','We’d both look at the drummer.']])]);
   askLiria('Amadeo',s.sold?'He tears the counterfoil off with his teeth.':'There are two pairs of black shoes on the carpet. One pair still has feet in it.',offers)
 }
 function lidia(h){
   const s=get(h);
   if(!s.intro){
     s.intro=true;
     return say([['Lidia','Would you pass me the soap?'],
       [localHero(),'There’s a wedding ring in it.',s.tank?'bath0':'bath1'],
       ['Lidia','The chief engineer’s. He leaves it there so I’ll have to see him on his own time.'],
       ['Lidia','You can get seven years out of a good marriage without ever meeting the wife.']],()=>lidia(h))
   }
   const opts=[];
   if(s.cold&&!s.round)opts.push(['Come with her to the desk',()=>bill(h)]);
   if(!s.cold&&!s.line&&s.sold===2&&s.tank)opts.push(['What are you measuring?',()=>{
     say([['Lidia','Two sacks and there’s still hot water. Go on, feel it.'],
       [localHero(),'What’s the string for?'],
       ['Lidia','The ovens. These curtains came with a lead weight in the hem. I let it down from here. Sixty feet.'],
       ['Lidia','Tomasín’s uncle bakes there. When the tap goes cold I want a way to get the water up. Try the sling.'],
       ['Lidia','If he asks, he’s getting bread up here to feed the band.','bath3']],()=>{
         s.survey=s.line=true;recordNote('bakersLine');note('The bakery line   /   Left balcony',3)
       })
   }]);
   if(s.deal&&s.letter===0)opts.push(['Get me past Ruy',()=>{
     say([['Lidia','At the naval school I used to draw charts for the men who couldn’t. Better money in signatures.'],
       ['Lidia','The purser brings me his wife’s letters. Wants me to read them in bed. I can do her hand right down to the little hook on the g.'],
       [localHero(),'You can get him to call Ruy away?'],
       ['Lidia','Three gold. Once. After that he’ll know your face.']],()=>{
       askLiria('Lidia','Once through. I’ll want the money first.',[
         ['Pay 3 G for her note',()=>{
           if(coins<3)return note('Need 3 G');
           coins-=3;s.letter=1;beep('coin');
           say([['Lidia','Wait for the light to go out. And if he asks, you were here all evening. With me.']])
         }]
       ])
     })
   }]);
   opts.push(['What happened to the charts?',()=>say([
     ['Lidia','I got as far as the entrance to the strait. Little black crosses for the rocks. All that lovely clean paper.'],
     ['Lidia','I pawned my instruments on a Friday. Thought I could get them back by Monday.'],
     ['Lidia','In the port book they crossed out draughtsman and wrote prostitute. Same address.'],
     [localHero(),'Cards?'],['Lidia','I was good at cards. It was the three days between Friday and Monday I couldn’t manage.']
   ])]);
   opts.push(['Ask about the salt',()=>say([
     ['Lidia','First night I had it I could hear the oysters closing up beside the fish market. I laughed till I wet the bed.'],
     ['Lidia','A year later I gave a man my mother’s earrings to get him out of my room. There wasn’t anybody in it.'],
     ['Lidia','I still miss the oysters.']
   ])]);
   if(s.deal&&s.letter===2&&!s.referred)opts.push(['Whose name did you give them?',()=>{
     s.referred=true;
     say([['Lidia','Yours. He’s got the room book down there. He took it with him.'],
       [localHero(),'I never booked a room.'],
       ['Lidia','I had to put somebody on that line. Last time they took my thumb and shut it in the drawer.'],
       ['Lidia','He’ll pick you out twice as quick now. Stay in the stone.']])
   }]);
   askLiria('Lidia',s.line?'If it’s hot water you want, try the balcony.':'Sit down before he charges you for standing in the doorway.',opts)
 }
 function bill(h){
   const s=get(h);
   if(!s.cold||s.round)return;
   say([['Tomasín','Mind your sleeve. I can’t put these down till I get to the top.','bath2'],
     ['Lidia','You’ve charged me twice.','bath1'],['Amadeo','One’s for the boy.'],
     ['Lidia','I gave him his money on the stairs.'],
     ['Amadeo','You there. I saw you with the rope. Want the kettle round? Two for you and two for me.']],()=>{
       const settle=take=>{
         s.round=take?2:1;
         if(take){
           s.paid=h.day;coins+=2;beep('coin');
           say([[localHero(),which==='celia'?'Three on Sundays. I know how many girls you’ve got up here.':'I’ll take my share now.'],
             ['Tomasín','The cloth for the handles is behind the door. You’ll want to double it.']])
         }else say([['Lidia','Help me measure something. From that window to the ovens. I think I can get a line across by tomorrow.']]);
         watch(h)
       };
       askLiria('Amadeo','He pushes two coins up to the edge of the desk.',[
         ['Take the kettle money   +2 G',()=>settle(true)],['Push it back',()=>settle(false)]
       ])
     })
 }
 function basin(h){
   if(['cold','warm'].includes(porter.bath(h)))return porter.wash(h);
   const s=get(h),coldNow=s.tank===0&&!s.line;
   SFX.play(coldNow?'kettle':'yardWater');
   say(coldNow?[['Lidia','Try it. All the way round.','bath1'],
       ['Lidia','Four for the water and one for Tomasín. It says hot water included on the door.'],
       ['Lidia','I want you there when I take him his bill.']]
     :s.line?[['Lidia',s.paid?'I’ve paid for enough of your suppers. Look out there. We buy straight from the ovens now.':'Tomasín can get a whole kettle over here in the time it took him to climb one flight.','bath3']]
     :[['Lidia','Leave it running a moment. It takes a while to come through.','bath0']])
 }
 function pulley(h){
   const s=get(h);recordNote('bakersLine');
   say([['By the sling',s.paid?'A list of prices in Lidia’s hand. Somebody has crossed out the house share.':'A menu, turned over. The fall to the ovens worked out in pencil. A little drawing of a man with his feet in the air.','bath3']],()=>{
     askLiria('The bakery line','A sling for the return trip. The hot orders go up just past the orange tree.',[
       ['Ride to Lucero',()=>{beep('lock');arrive('lucero',483,658,1)}]
     ])
   })
 }
 function officeTask(h){
   const s=h.lidoNight.freight;
   if(s?.cold&&!s.round)return 'Lidia wants a word at the desk. Try the basin.';
   if(s?.line)return 'Ride the line on the left. In Lucero, work the kettles just past the orange tree.';
   if(!s?.deal)return 'Amadeo keeps his books at the far end. Ballroom to the left.';
   if(s.sold===2&&!s.cold)return 'Lidia is measuring the fall to Lucero. Ask her about the string.';
   if(s.sold===2)return 'The ship has sailed. Another comes next watch.';
   return looseSalt()>0?'Loose salt draws Ruy. Come up by the flywheel in the Brass Main to avoid him.':
     'Take the cage to the Linen Walk. The chain weighs night salt.'
 }
 function task(h){
   if(place==='lidoGallery')return officeTask(h);
   const s=h.lidoNight.freight;
   return s?.carrying?'Hide between windows. Take the sack to the linen hatch under the sheet.':
     looseSalt()>0?'Ruy takes loose salt in the light. Use the Brass Main to reach the chain.':
     'Left to the Brass Main. Weigh salt at the chain. Red stairs to the gallery.'
 }
 const windows=[687,923,1159];
 const exposedLoad=s=>s?.carrying||looseSalt()>0;
 function enter(h){
   const s=get(h);watch(h);
   if(looseSalt()>0){
     recordNote('ruyBook');
     hint('Loose salt. Ruy takes everything over '+saltLimitWord()+' in the light. Wait behind the pillars.',5)
   }
 }
 // The inspector sweeps three windows. A second, short look doubles
 // back over the last two. His letter buys one uninterrupted traversal.
 function beam(s){
   const t=local%6.8;
   if(s?.carrying&&s.letter===1)return 1700;
   return t<3.5?1330-235*t:t<5.6?508+391*(t-3.5):1330+125*Math.sin((t-5.6)*Math.PI/1.2)
 }
 function spotted(s){
   if(!exposedLoad(s)||!windows.some(x=>abs(hero.x-x)<92))return false;
   return abs(hero.x-beam(s))<145
 }
 function unload(s){
   if(s.carrying&&s.letter===1)s.letter=2;
   s.carrying=false;s.seen=0
 }
 function patrol(h,dt){
   const s=h.lidoNight.freight;
   if(!s||!exposedLoad(s))return;
   s.seen=clamp(s.seen+dt*(spotted(s)?(s.letter===2?7.4:3.7):-1.15),0,1);
   if(s.seen<1)return;
   const stamped=s.carrying,loss=Math.max(1,looseSalt());
   unload(s);s.seized++;takeNightSalt(loss);
   beep('lock');hero.vx=0;
   say(s.seized===1?[
     ['Ruy',stamped?'Leave it on the grate. Turn the stamp up.':'You can keep what’s sewn in. Let the rest fall through the grate.'],
     ['Ruy','I had to scrub that grate myself. The boy from the laundry. That was a long night.'],
     [localHero(),'I thought you sat here all night.'],
     ['Ruy','Only at the end. His mother came in to identify him. I had to fetch a chair.'],
     [localHero(),'For her?'],
     ['Ruy','For me. She took a long time.']
   ]:[['Ruy','Set it down. I’ll wait.']],()=>note(loss===1?'One measure seized':loss+' measures seized',2.4))
 }
 function deliver(n){
   const h=house(),s=get(h);
   if(!s.deal||n+s.sold>2||!takeNightSalt(n))return false;
   const paid=n*12+(s.sold+n===2?6:0);
   s.sold+=n;coins+=paid;
   recordNote(s.sold===2?'freightPaid':'tiedSalt');
   beep('coin');note('Night boat    +'+paid+' G'+(s.sold===2&&!s.line&&!s.cold?'    /    See Lidia':''),3);
   return true
 }
 function scale(h){
   const s=get(h);watch(h);
   if(!s.deal)return say([['Ruy','No private freight without a signature. Amadeo has his desk upstairs.']]);
   if(s.carrying)return askLiria('The scale',s.letter===1?'Returning the sack costs you the note.':'The stamp is still soft.',[
     ['Put the measure back in your bag',()=>unload(s)]
   ]);
   if(s.sold>=2)return say([['Ruy','That one’s away. Come back next watch.']]);
   const n=Math.min(nightSaltCount(),2-s.sold);
   if(!n)return say([['Tomasín','Nothing to weigh. Sound the underside of the shelf below Nuno in the Low Choir.'],
     ['Tomasín','The steps here go down to the Brass Main. East with the current takes you to the Arsenal. Swim out under the far pier.']]);
   const opts=[
     [mainHeld()?'The main is shut':'Work the hoist   /   '+n+(n===2?' measures':' measure'),()=>{
       if(mainHeld())return say([['Tomasín','You’ve had the main shut off. Tell him to let go or wait till he loses his grip.']]);
       askLiria('Tomasín','Hold to pull. Release inside the gold arc to catch a tooth. Catch it on the drum for two. Every pull takes water from the baths.',[
         ['Take the handle',()=>freightDrum.begin(n,false)],
         ['Try the empty drum',()=>freightDrum.begin(n,true)]
       ])
     }],
     ['Carry one   /   risk seizure',()=>{
       s.carrying=true;s.seen=0;recordNote('ruyBook');beep('lock');
       note(s.letter===1?'Ruy is off the stairs. Go now.':s.letter===2?'He knows your face. Half the time in the light.':'Wait in shadow. Watch the lantern.',3)
     }],
     ['Ask about the water',()=>say([['Tomasín','They let the hot water in once a watch. Six pulls and the tank’s dry. Then I have to carry it.'],
       ['Tomasín','The empty drum runs on its own spring. You can practise all you like.']])]
   ];
   askLiria('The scale',nightSaltCount()+' in your bag. '+(2-s.sold)+' still wanted. '+(worn('saltSleeve')?'Ruy takes a stamped sack even in the sleeve. ':'')+'Carry it to the sheet to spare the baths. Stay out of the light.',opts)
 }
 function finishLift(n,cost,success){
   const h=house(),s=get(h);
   s.tank=Math.max(0,s.tank-cost);
   if(!s.tank&&!s.cold&&!s.line){s.cold=h.day;recordNote('porterBill')}
   if(success&&deliver(n)){
     if(!s.tank&&!s.line)say([['Tomasín','No steam. I’d better find my gloves.'],
       [localHero(),which==='celia'?'What’s he paying you for a flight of stairs?':'Put a cloth round the handles.']])
   }else if(cost)note('Freight held   /   '+s.tank+'% water left')
 }
 function objects(at,h){
   const s=h.lidoNight.freight||blank();
   if(place==='lidoGallery'){
     at(114,'Ballroom','bathStair',()=>arrive('lido',440,604,-1));
     if(s.line)at(315,'Bakery line','kettleLine',()=>pulley(h),67);
     at(465,porter.bath(h)==='warm'?'Your basin':'Run the tap','hotTap',()=>basin(h),65);
     at(617,'Lidia','lidia',()=>lidia(h),78);
     at(810,looseSalt()>0?'Loose salt at risk':'Linen Walk','freightGate',()=>arrive('backPassage',1585,503,-1),87);
     at(1073,'The regulars','regulars',()=>say([
       ['At the window','A table of four. One man is tracing the grain of the table with a match. His supper has gone white at the edges.'],
       ['Lidia','He’s had salt. Don’t put a drink down there. He’ll follow the ring round till it dries.']
     ]));
     at(1322,'Amadeo','amadeo',()=>owner(h),120);
     at(1554,'Private','privateRoom',()=>say([['Behind the door','A bolt slides home. You hear a woman laughing, then the soft thud of a second shoe.']]),62);
   }else{
     at(99,'Brass Main','freightGate',()=>enterPainted('cisternPump',802,684,-1),76);
     at(300,s.carrying?'Unload':'Weigh freight','weighSalt',()=>scale(h),105);
     at(1440,s.carrying?'Deliver sack':'Linen hatch','letterHatch',()=>{
       if(!s.carrying)return say([['Tomasín','Pass one sealed sack at a time under the sheet. Watch the light at those windows.']]);
       unload(s);deliver(1)
     },100);
     at(1589,'Ruy','inspector',()=>{
       if(s.carrying)return note('The white sheet. To your left.');
       say([['Ruy',s.letter===2?'I’ve got a name to put to you now. Room seven, wasn’t it?':'See the spot where they painted over the rust? That’s where you stand when I call you.']])
     },50);
     at(1751,'Bath Gallery','bathStair',()=>arrive('lidoGallery',810,604,1),81)
   }
 }
 function insert(i,text,t){
   const fw=frameWidth(),w=830,h=465,z=1.008+.056*settle01(t/4);
   g.save();g.translate(-uiOrigin(),0);
   const {x,y,s}=taleLook({width:w,height:h},i===3?427:410,192,z);
   g.drawImage(art.bathCuts,i%2*836+3,(i>>1)*470+3,w,h,x,y,w*s,h*s);
   const {rows,size}=faceLines(text,737);
   lacquerStrip(fw/2-434,630,868,rows.length*32+32,false);
   rows.forEach((line,n)=>write(line,fw/2-16,630+32*(n-(rows.length-1)/2),size,cream,'center',738));
   pix(wasTouch?'>':controller?'A':'E',fw/2+392,624,2,gold);
   g.restore();return true
 }
 function paint(h){
   const s=h.lidoNight.freight;
   g.save();g.translate(-leftEdge(),0);
   g.imageSmoothingEnabled=true;
   g.drawImage(art[place],0,0,span(),720);
   const b=lidoBeat(),u=Math.pow(1-b%1,4);
   g.globalCompositeOperation='screen';
   if(place==='lidoGallery'){
     if(s?.line){
       // The counterweight follows a four-bar haul, crossing the real
       // laundry at the balcony. A steam trail gives the direction.
       const phase=(b/16%1+1)%1;
       const d=settle01(phase/.49)-settle01((phase-.56)/.36);
       const x=397-153*d,y=348+121*d,clr='#ffe2a0';
       g.save();g.globalCompositeOperation='source-over';
       line(242,471,403,343,'#2a101d',6);line(242,469,403,341,'#de9d5c',2);
       line(242,475,403,347,'#bd824b',2);
       for(const u of [0,1]){
         const a=242+161*u,v=472-128*u;
         g.fillStyle='#281323';g.beginPath();g.arc(a,v,10,0,rad);g.fill();
         g.strokeStyle='#de9948';g.lineWidth=2;g.stroke();gem(a,v,4,clr)
       }
       line(x,y,x,y+24,'#ffd077',2);
       const bottom=y+30;
       poly([[x-13,bottom-5],[x+10,bottom-7],[x+13,bottom+6],[x+9,bottom+11],[x-10,bottom+11],[x-14,bottom+5]],'#32142a');
       poly([[x-10,bottom-4],[x+8,bottom-5],[x+11,bottom+5],[x+6,bottom+9],[x-9,bottom+7]],'#b75824');
       line(x-8,bottom-3,x-6,bottom+5,clr,4);line(x-11,bottom-5,x+10,bottom-6,clr,2);
       g.restore();
       if(d<.84)for(let i=0;i<6;i++){
         const u=(T*.75+i/6)%1;
         shine(x+9*Math.sin(T*5+u*6),y+23-66*u,4+u*8,'#eadad632')
       }
     }
     for(const x of [287,806,1227,1490])shine(x,344+32*Math.sin(x),81+u*32,'#ed711325');
     for(let i=0;i<13;i++){
       const w=(T*.31+i*.08)%1;
       shine(579-15*Math.sin(6*w+T*.8)-12*w,350-117*w,4+16*w,'#879cc016')
     }
     for(let i=0;i<3;i++){
       const z=290+((T*86+122*i)%1070);
       shine(z,560+35*Math.sin(z/40),82+24*u,i===1?'#02b9d732':'#fa1a6a23')
     }
     if(porter.bath(h)==='cold'||s?.tank===0&&!s.line)shine(482,375,36,'#e65f173a');
     else for(let i=0;i<7;i++){
       const w=(T*.65+i*.14)%1;
       shine(480+Math.sin(T*4+w*6)*8,378-37*w,4+10*w,'#b8faff19')
     }
   }else{
     for(const x of windows)shine(x,346,84+65*u,'#ff8b351b');
     const x=beam(s),exposed=spotted(s);
     // The same shafts and time as detection. No phantom searchlight
     // under the pillars, including for a player carrying a note.
     if(x<1500){
       g.save();g.beginPath();
       for(const v of windows)g.rect(v-92,0,184,510);
       g.clip();
       const cone=g.createLinearGradient(0,140,0,503);
       cone.addColorStop(0,'#ffd5670a');cone.addColorStop(1,exposed?'#fa433487':'#ffcb506a');
       poly([[x-145,0],[x+145,0],[x+145,505],[x-145,505]],cone);
       for(const v of windows){
         const lo=Math.max(x-145,v-92),hi=Math.min(x+145,v+92);
         if(lo<hi)line(lo,502,hi,502,exposed?'#ff735c':'#ffe691',5)
       }
       g.restore()
     }
     shine(1704,252,39+10*u,'#ffb13984');
     if(s&&exposedLoad(s)){
       const a=hero.x,y=Math.max(105,hero.y-240),red=s.seen>.4;
       g.globalCompositeOperation='source-over';
       line(a-36,y,a+36,y,'#0a0922',8);
       line(a-35,y,a-35+70*s.seen,y,red?'#ff8359':gold,4);
       gem(a,y-13,6,exposed?'#ff8359':cold);
       if(!s.carrying)pix('Loose '+looseSalt(),a,y-38,2,gold)
     }
   }
   g.restore()
 }
 function chart(h){
   const s=h.lidoNight.freight;
   pix('Lido   /   freight',480,178,3,gold);
   for(const [name,y,active] of [['Bath Gallery',231,place==='lidoGallery'],['Linen Walk',319,place==='backPassage'],['Brass Main',407,false]]){
     if(y>240)line(480,y-60,480,y-25,dim,3);
     cartouche(336,y-26,288,52,active);pix(name,480,y-9,2,active?gold:cream)
   }
   const n=s?.sold||0;
   pix(s?.deal?('Sold '+n+'/2    Water '+(s.tank)+'%    Salt '+nightSaltCount()+'    Loose '+looseSalt()):'The chain is below the gallery',480,462,2,cold)
 }
 return {lens,enter,task,objects,valid,patrol,paint,insert,chart,watch,unload,upstairs,cuff,finishLift}
})();
