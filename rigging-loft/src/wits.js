// The Measure. He remembers what actually touched a blade, shield or helm.
// His next invitation is chosen at the start of an exchange. It cannot
// change in response to a button, even during the false line.
'use strict';
function wardenWits(){
  const repertoire=['mid','high','low','mid','low','high'];
  let lesson='',parries=0,beat=0,stop=false,answered=false;
  function saw(result){
    lesson=result;
    if(result==='parry'){
      parries++;
      if(stop)answered=true;
    }
    stop=false;
  }
  function call(){
    const last=lesson,ordinary=repertoire[beat++%repertoire.length];
    lesson='';
    stop=false;
    // If she's been turning his point, show the opposite line first.
    // The false blade never glints, sounds or touches.
    if(last==='parry')return parries%2?['high','low']:['low','high'];
    if(last==='slip')return ['low'];
    if(last==='block')return ['high'];
    if(last==='helm')return ['high','mid'];
    return [ordinary];
  }
  // He can give ground with a rising cut and return under the overhead.
  // Pin him against a pier or get to his back and he loses the step.
  function yieldTo(w,dir,width){
    if(w.dir!==-dir||(dir===1?width-w.x:w.x)<84+112)return false;
    w.yieldFrom=w.x;
    w.yieldStep=1/22;
    w.shove=0;
    w.open=18;
    return true;
  }
  function retreat(w){
    // 18 ticks to land, four to gather. The same projected displacement
    // carries his guard, his hurt box and the registered feet.
    const n=1+Math.round(w.yieldStep*22);
    if(n>22)return false;
    w.yieldStep=n/22;
    const u=Math.min(1,(n-1)/17);
    w.x=w.yieldFrom-w.dir*112*u*(2-u);
    w.open=Math.max(0,19-n);
    w.phase=u;
    if(n===19){w.pose='brace';w.age=0}
    return true;
  }
  function reply(){
    // A fencer who caught the last stop-thrust can bait a false high.
    // The longer answer leaves time to close the gap or break his shield.
    stop=!answered;
    answered=false;
    return stop?['mid']:['high','low'];
  }
  return {saw,call,yieldTo,retreat,reply};
}
if(typeof module!=='undefined')module.exports=wardenWits;
