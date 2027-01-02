// The sleeve borrows the third measure from the same catch bag. It
// never creates a second stock or owns a separate sale or rescue path.
function saltCapacity(){return worn('saltSleeve')?3:2}
function saltLimitWord(){return saltCapacity()===3?'three':'two'}
function looseSalt(count=nightSaltCount()){return Math.max(0,count-saltCapacity())}
const saltSleeve=(()=>{
 const load=()=>nightSaltCount()>2;
 const filled=()=>worn('saltSleeve')&&load();
 const known=()=>nightSaltCount()>0||arc.journey.notes.some(n=>['saltPocket','twoSalts','saltEar','saltLoad'].includes(n));
 const price=own=>own?12:30;
 const materials=()=>sailTrade.stock().wax>0&&sailTrade.stock().thread>0;
 function sew(own){
   if(flags.saltSleeve||place!=='assay'||!arc.journey?.choir||!known())return;
   if(own&&!materials())return note('Need moth wax and silk thread');
   const cost=price(own);
   if(coins<cost)return note('Short by '+(cost-coins)+' G');
   if(own){
     const b=arc.journey.sailBag;
     b.wax--;b.thread--
   }
   coins-=cost;
   flags.saltSleeve=true;recordNote('saltPocket');prize('Salt sleeve');
   say([['Roque','Make a fist. Now turn your hand over.'],
     [localHero(),which==='celia'?'You’ve missed a stitch.':'It pulls just there.'],
     ['Roque','That’s where I put my little finger. Give it here.'],
     ['Roque',filled()?'There. I put your third measure inside. Empty it before you undo the laces.':
       'Listen. Nothing. The third measure goes in there. Come down to two before you undo the laces.']])
 }
 function offer(){
   if(flags.saltSleeve||!known())return;
   recordNote('saltPocket');
   const opts=[];
   if(materials())opts.push(['Use my wax and silk   /   '+price(true)+' G',()=>sew(true)]);
   opts.push(['Use yours   /   '+price(false)+' G',()=>sew(false)]);
   if(!materials())opts.push(['Where do I find both?',()=>say([
     ['Roque','Shake a lamp moth out of its case. Wax on the inside, silk on the hinge. Keep the thread long.'],
     [localHero(),which==='celia'?'My sister used to suck on the empty cases.':'Inez pays five a thread.'],
     ['Roque',which==='celia'?'So did I. It softens the wax.':'She charges me eight.']
   ])]);
   askLiria('Roque','The felt off my press makes a quiet pocket. It’ll hold a third measure. Twelve gold with your moth wax and silk thread, thirty with mine. You have '+coins+' G.',opts)
 }
 function counter(k,choices){
   if(!flags.saltSleeve&&(known()||k.saltAt!==undefined)){
     recordNote('saltPocket');
     choices.push(['A sleeve for a third measure',offer])
   }
 }
 function account(){
   if(!flags.saltSleeve)return ['Press felt','Roque can sew a third pocket at the wet drawer. Bring one moth wax, one silk thread and 12 G. His supplies cost 30 G all told.'];
   const out=looseSalt();
   if(out)return ['Loose cargo',out+' loose. Shrouds hear it and I use air faster. Ruy or a rescue line will leave me '+saltLimitWord()+'. A stamped sack is always at risk.'];
   if(filled())return ['The third measure','I can’t hear a thing when I shake my wrist. The sling will bring all three back. Ruy can still take the stamped sack.'];
   return ['A third pocket',worn('saltSleeve')?'The sleeve is empty. I can bring three up on the line. A fourth will rattle.':
      'The sleeve is in my bag. Only two come back on the line. I can lace it up again before I take a third.']
 }
 function effect(){
   if(load())return (filled()?'Third measure sealed. ':'Sleeve in bag. ')+
     (looseSalt()?looseSalt()+' loose. ':'')+'Use or sell down to two before changing the sleeve.';
   return 'Seals one extra measure. Empty the third pocket before changing. Ruy still takes a stamped sack.'
 }
 function cargo(k){
   const n=k.bag[2],out=looseSalt(n);
   return k.bag[0]+' fennel · '+k.bag[1]+' mussels · '+n+' night salt. '+(n?
     (out?out+' loose. Shrouds hear you. Air drains faster.':'Rescue saves '+saltLimitWord()+'. The next loose measure draws shrouds.'):
     'Sell at the Proof House or cook under a bell.')
 }
 return {load,filled,account,offer,counter,effect,cargo}
})();
// Stable save key, live reading. Older bags retain every existing measure.
Object.defineProperty(fieldNotes,'saltPocket',{enumerable:true,get:saltSleeve.account});
