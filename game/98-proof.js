// The Proof House. Only a completed meeting of the two hands can transfer
// custody. The marks travel with the instrument, even out of the workshop.
Object.assign(fieldNotes,{
 glassLoan:['At the Proof House','Roque lent me a glass to prove. Pull the chain in the sea arch. Let go in the gold twice, first shallow, then deep. Bring it back to the bench.'],
 glassPaid:['A crescent in the rim','The tideglass is mine. With it on, a shoal of blue flecks gives away the current. Swim up where the scales turn gold. The pumps are down the east stair.'],
 deepBell:['The diving boat','Names of boats under the paint. San Luis. Emperor of the East. In the little space above the hatch, a name carved with an awl. Martín.']
});
function newAssay(){
 return {paid:false,day:0,loan:false,marks:0,read:false,work:null}
}
const proofX={take:680,give:680,look:680,line:313};
function validAssay(h,id,p){
 const a=h.assay;
 if(!a||!['paid','loan','read'].every(k=>typeof a[k]==='boolean')||
    !Number.isInteger(a.day)||a.day<0||a.day>h.day||a.day&&!a.paid||
    !Number.isInteger(a.marks)||a.marks<0||a.marks>(a.loan?2:0)||a.loan&&a.day===h.day)return false;
 const w=a.work;
 if(w===null)return true;
 if(!w||id!=='assay'||!p.ground||p.y!==554||typeof w.id!=='string'||!Object.hasOwn(proofX,w.id))return false;
 const x=proofX[w.id],n=(k,l=0,r=1)=>Number.isFinite(w[k])&&w[k]>=l&&w[k]<=r;
 if(!n('from',x-120,x+120)||!n('approach',0,1)||!n('t',-w.approach-.001,60)||
    !n('reach')||!n('pull')||!n('zoom')||!n('needle')||!n('lift')||!n('settle')||!n('close')||!n('flash',-1,1)||
    !['ready','returning','done','exit','first','armed'].every(k=>typeof w[k]==='boolean')||
    !Number.isFinite(p.x)||p.x<Math.min(w.from,x)-.01||p.x>Math.max(w.from,x)+.01||w.t>=0&&p.x!==x||
    (!a.paid&&!w.first)||(a.paid&&w.first&&!(w.id==='give'&&w.done)))return false;
 if(w.id==='line')return a.loan&&w.done===(a.marks===2);
 if(w.id==='look')return a.paid&&!a.loan&&w.done;
 if(w.done&&w.reach!==1)return false;
 if(w.id==='take')return w.done===a.loan&&!a.marks;
 return w.done?a.paid&&!a.loan:a.loan&&a.marks===2
}
function visitProof(){
 const trip=decodeRun(pierVisits[selected]);
 if(!trip){registerNotice('Visit unavailable',true);return}
 resumeSnapshot(trip);resume();streetBook(arc.journey);skipStreet(40);arrive('assay',461,554);
 hint('Roque pays for a steady hand. Find him under the green lamp.',5)
}
function leaveProof(d){
 if(d<0)arrive('azul',628,632,-1);
 else arrive('arsenal',320,1160)
}
function proofTask(a){
 if(a.loan)return a.marks===2?'Back to Roque under the green lamp.':'Pull the chain at the arch to the left. Release in the gold.';
 return a.paid?'The east stair leads to the Arsenal pumps.':'Ask for work at the bench under the green lamp.'
}
function assayObjects(at,h){
 const a=h.assay;
 at(80,'Plaza de la Luna','door',()=>leaveProof(-1),68);
 at(313,'Pressure line','proofLine',()=>{
   if(a.loan&&a.marks<2)startAssay(a,'line');
   else if(a.marks===2)hint('Both pins are home. Bring it back to Roque.',3);
   else say([['At the arch','A little brass seat for a shell. Salt has eaten through the varnish under it.'],['Roque','Bring a glass over from my bench first.']])
 },91);
 at(697,a.loan&&a.marks===2?'Bring him the glass':'Roque','roque',()=>benchTalk(h),100);
 at(927,'The brass fish','divingBell',()=>{
   a.read=true;recordNote('deepBell');
   say([['On the hull','Three coats of paint, three names. A fourth, Martín, scratched an inch above the hatch.'],
    ['Roque','My father. Six years he spent in that thing. He could put her nose through a wedding ring.'],
    [localHero(),'What happened to it?'],['Roque','They took out his bunk to make room for the gun. He came home.']])
 },85);
 at(1174,'Down to the Arsenal','arsenalStair',()=>leaveProof(1),89)
}
function benchTalk(h){
 const a=h.assay,start=id=>()=>startAssay(a,id);
 if(a.loan&&a.marks===2)return askLiria('Roque',a.paid?'Let me feel the pins.':'Here. Let me see what you’ve done with her.',[
   ['Pass it back     /     '+(a.paid?6:12)+' G',start('give')]]);
 if(a.loan)return askLiria('Roque',a.marks?'One pin left. Take her deeper this time.':'Under the arch, on your left. Clean linen on the peg. Pull the line and let go in the gold. Twice.',[
   ['How deep?',()=>say([['Roque','Watch the needle. It runs a little behind your hand. Give it a breath to fall back between pulls.']])]]);
 const orders=[];
 if(a.day!==h.day)orders.push([a.paid?'Take a deep glass     /     6 G':'Prove a tideglass     /     12 G',start('take')]);
 if(a.paid)orders.push(['Hold yours to the light',start('look')]);
 orders.push(['What does it measure?',()=>say([['Roque','A diver can’t see a current coming. A little silver in the glass lets you see which way the water wants to go.'],
  [localHero(),'And the nick in the rim?'],['Roque','My file slipped. That’s the one I wear.']])]);
 askLiria('Roque',!a.paid?'Two pins to set before she goes down. I can do the fine work. I can’t feel the line any more.':
   a.day===h.day?'That’s the last for this watch. Take the east stair. You can try yours in the race below the pier.':'Another for the deep boats. Less play in those pins.',orders)
}
function startAssay(a,id){
 const x=proofX[id],d=x-hero.x,approach=abs(d)<1?0:.12+abs(d)/193;
 if(a.work||!hero.ground||abs(d)>120)return;
 Object.assign(hero,{vx:0,vy:0,dash:0,pivot:null,glide:0,dodgeQueue:0,buffer:0,face:d<0?-1:1});
 tipTime=toastTime=0;
 if(!approach)hero.x=x;
 a.work={id,from:hero.x,approach,t:-approach,armed:false,ready:false,exit:false,first:!a.paid,
   reach:id==='look'?1:0,done:id==='look',settle:id==='look'?1:0,returning:false,pull:0,needle:0,flash:0,close:0,zoom:0,lift:0}
}
function proofBand(a){
 const centre=a.paid?(a.marks?.84:.53):(a.marks?.76:.4),r=a.paid?.084:.127;
 return [centre-r,centre+r]
}
function proofPressure(a,w,dt,down){
 const [low,high]=proofBand(a),pull=w.pull;
 w.flash=Math.sign(w.flash)*Math.max(0,abs(w.flash)-dt);
 if(w.done){w.settle=Math.min(1,w.settle+dt);if(w.settle>.37&&hit('use'))w.exit=true}
 else if(w.ready&&!down){
   w.ready=false;
   if(w.needle>=low&&w.needle<=high){
     a.marks++;w.done=a.marks===2;w.flash=1;SFX.play('spoonNote')
   }else{w.flash=-1;SFX.play('knuckle')}
   w.returning=pull===1
 }else if(!pull&&down){w.ready=true;SFX.play('chairChain',{distance:0,side:0})}
 // Once released, the piston has to reach the stop before the next stroke.
 w.pull=clamp(pull+(w.ready?dt/1.49:-dt/.57),0,1);
 if(!w.pull)w.returning=false;
 w.needle=lerp(w.needle,w.pull,1-Math.exp(-dt*(w.ready?19:12)))
}
function tickAssay(dt){
 const h=arc.journey.home,a=h.assay,w=a.work,x=proofX[w.id],line=w.id==='line';
 const leave=any('left','right','jump','dash');
 if(leave)w.exit=true;
 if(w.exit){
   w.close=Math.max(0,w.close-dt/.44);
   if(!w.close){
     hero.vx=0;a.work=null;
     if(w.done&&w.id==='give')hint(w.first?'Tideglass fitted   /   +12 G    •    Try the Arsenal pumps to the right.':'+6 G   /   More work next watch.',5);
     else if(a.loan)hint(proofTask(a),4)
   }
   return
 }
 w.t=Math.min(60,w.t+dt);
 if(w.t<0){
   const step=lerp(w.from,x,settle01(1+w.t/w.approach))-hero.x;
   hero.vx=step/dt;hero.walk+=abs(step)*.004;hero.x+=step;return
 }
 hero.x=x;hero.vx=0;hero.face=1;
 w.close=Math.min(1,w.close+dt/(line?.48:1.04));
 if(!held('use'))w.armed=true;
 if(w.close<.8)return;
 const down=w.armed&&held('use');
 if(line)return proofPressure(a,w,dt,down);
 w.zoom=clamp(w.zoom+(held('down')?1:-1)*dt*1.63,0,1);
 if(!w.done){
   w.reach=clamp(w.reach+(down?1:-1)*dt/1.03,0,1);
   if(w.reach<1)return;
   w.done=true;SFX.play('cupDown');
   if(w.id==='take'){a.loan=true;recordNote('glassLoan')}
   else{
     a.marks=0;a.loan=false;a.day=h.day;
     coins+=a.paid?6:12;a.paid=flags.tideglass=true;beep('coin');recordNote('glassPaid')
   }
 }else{
   const gift=w.id==='give'&&w.first,old=w.settle;
   w.settle=Math.min(1,old+dt*(gift?.385:.8));
   if(gift&&old<.56&&w.settle>=.56)SFX.play('cupDown');
   if(w.settle>.37&&hit('use'))w.exit=true;
   if(w.settle>.66&&(w.id!=='give'||w.first))w.lift=clamp(w.lift+(held('up')?1:-1)*dt*1.9,0,1)
 }
}
