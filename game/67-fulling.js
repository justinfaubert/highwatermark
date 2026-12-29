const inFulling=()=>place==='fulling';
// Two trestles are driven in opposition. The deck comes down flush with
// the floor. A rise takes anyone standing on the planks up with it.
const fullFloor=566, trestles=[[139,471,566],[809,1141,566]];
rooms.fulling={name:'Fulling Room',wide:1280,floor:fullFloor,s:850,
   platforms:[...trestles,[0,1280,fullFloor]],ledges:[]};
arcRooms.fulling=true;
function pressHeight(t){
 const u=clamp((2.95-Math.abs((t%8)-4))/1.84,0,1);
 return fullFloor-Math.round(188*u*u*(3-2*u)*16)/16
}
function trestleStep(dt,restore=false){
 const e=list[0],p=hero;
 for(const [i,plank] of trestles.entries()){
   const [l,r,y]=plank,h=plank[2]=pressHeight(local+i*4);
   if(restore||h===y)continue;
   if(h===fullFloor||h===fullFloor-188)millSound('lift',(l+r)/2);
   if(p.ground&&p.y===y&&p.x>=l-12&&p.x<=r+12)p.y=h;
   if(e.ground&&e.y+75===y&&e.x>=l&&e.x<=r)e.y=h-75
 }
}
function millSound(key,x){SFX.mill(key,clamp((x-leftEdge())*2/frameWidth()-1,-1,1))}
function enterFulling(first){
 list=[{type:'keeper',x:685,y:fullFloor-75,ground:true,w:98,hp:1,max:1,
   face:-1,vx:0,vy:0,age:0,clock:0,cool:0,id:0,walk:0,span:1,turn:0,
   phase:'idle',duel:false,hard:false,you:0,him:0,beat:0,lineHeight:0}];
 hero.inv=0;hero.ready=hero.readyHold=0;resetSight();trestleStep(0,true);
 SFX.scene('mill');SFX.wet(false);setMode('play');recordNote('nelo');
 if(first)banner('Fulling Room',1.4)
}
// A title shortcut is a rehearsal. It cannot overwrite either real journey.
function visitNelo(){
 route=4;start(selected);flags.spurs=true;arc.journey.rehearsal=true;
 arrive('fulling',506,fullFloor);
}
function fullingObjects(near){
 const e=list[0],j=arc.journey;
 if(!e)return;
 const door=(x,name,id,fn)=>near(x,fullFloor-65,name,id,fn,true,85,70);
 if(e.duel){
   if(e.phase!=='point')door(54,'Yield','yield',()=>finishBout(e,true));
   return
 }
 door(54,j.rehearsal?'Title':'Wash floor','washExit',()=>j.rehearsal?resetTitle():arrive('hours',1210,430,-1));
 if(!j.rehearsal&&j.backStair)door(1226,'Rosa’s stair','rosaStair',()=>arrive('hours',209,514,-1));
 near(e.x,e.y,'Nelo','nelo',()=>meetNelo(e),true,224,110)
}
function meetNelo(e){
 const j=arc.journey;
 const invite=()=>{
   const options=[['Fence to three',()=>beginBout(e,false)]];
   if(flags.shuttle)options.push(['Second shift',()=>beginBout(e,true)]);
   options.push(['Show me the strokes',()=>say([
    ['Nelo','Three separate cuts, close together. Even if I catch the first two, you can turn my wrist on the third.'],
    ['Nelo','Or watch my point. When it goes blue, cut at the same height. Then touch me before I recover.'],
    ['Nelo','And if you get behind my shoulder, for pity’s sake don’t wait for me to turn round.'],
    ['Nelo','After you score, I remember the height. If I lean away, change the last cut.']
   ],invite)]);
   if(flags.cuff&&!j.backStair&&!j.rehearsal)options.push(['Show him the cuff',()=>backStair(j)]);
   askLiria('Nelo',flags.shuttle?'Second shift? I get a return stroke. And I’ve seen how you finish.':
    'Three touches. Tap three cuts or turn my stick on blue, then strike. West door if you’ve had enough.',options)
 };
 if(j.nelo){invite();return}
 j.nelo=true;
 say(which==='celia'?[
   ['Nelo','Mind your hair.'],
   ['Celia','You used to send me home to tie it up.'],
   ['Nelo','I used to send you home to fetch your sister. She kept a beautiful score.'],
   ['Celia','She let me win.'],
   ['Nelo','I know. She let me win too.']
 ]:[
   ['Silvio','You’ve still got my name up there.'],
   ['Nelo','Had to cut it out of the beam when we moved. Your father said you’d be back to finish.'],
   ['Silvio','What was the score?'],
   ['Nelo','Depends which side of the beam you read.']
 ],invite)
}
function backStair(j){
 j.backStair=true;recordNote('backStair');
 say([['Nelo','Inez has done that on the little machine. You can tell. The stitches get closer at the corners.'],
  ['Nelo','Go down the far stair. Tell Rosa her girl still slows down to turn.']])
}
function clearMeasure(p){
 Object.assign(p,{attack:0,lag:0,queue:0,cutEdge:null,combo:0,links:0,last:-10,
  finish:false,contact:false,inv:0,hurt:0,dash:0,cool:0,guard:0,guardFace:p.face,
  strain:0,relax:0,readyHold:1.35,ready:1,turnCut:false});
 p.dodgeQueue=0;p.vx=0
}
function beginBout(e,hard){
 const p=hero;
 flush();clearMeasure(p);toastTime=noticeTime=0;
 Object.assign(e,{duel:true,hard,you:0,him:0,beat:0,breaking:false,feint:false,checkStep:0,slip:0,returning:false,read:null,tip:'',
   catchAt:-10,vx:0,parried:false,face:Math.sign(p.x-e.x)||-1});
 p.face=-e.face;
 setPhase(e,'salute',.84);infoUpdate()
}
function finishBout(e,yielded=false){
 const j=arc.journey,won=e.you===3;
 e.duel=false;e.breaking=false;e.slip=e.turn=0;e.vx=0;e.recoil=0;e.catchAt=-10;
 setPhase(e,'idle',1);clearMeasure(hero);infoUpdate();
 if(yielded)return;
 if(won){
   const first=!flags.shuttle;
   flags.shuttle=true;j.backStair=true;
   recordNote('shuttle');if(!j.rehearsal)recordNote('backStair');
   if(e.hard){j.lateWin=true;recordNote('secondShift')}
   millSound('win',e.x);
   if(first){
     say([['Nelo','Hold out your sword hand. Make a fist.'],
       [localHero(),'You’ve tied it too tight.'],
       ['Nelo','Now open it.'],
       ['Nelo',j.rehearsal?'That bit of slack buys you time between cuts.':'There. Take the far stair to Rosa. It comes out behind the sheets.']],
       ()=>prize('Shuttle knot'));
     return
   }
 }
 const text=won?e.hard?'Right. I’ll have to turn the beam over.':'Leave it there or take the late shift?':
   e.tip||'Step past my shoulder as I go forward. Turn and cut while my foot is still down.';
 askLiria((won?localHero():'Nelo')+'   '+Math.max(e.you,e.him)+' / '+Math.min(e.you,e.him),text,
   [['Again',()=>beginBout(e,e.hard)],['Talk to Nelo',()=>meetNelo(e)]])
}
