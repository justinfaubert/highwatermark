// node tests/swim.cjs • run the production integrator at 120 Hz in still
// water or a prescribed current. The campaign tests cover the live shaft.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const env={
 dist:Math.hypot,clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),lerp:(a,b,w)=>a+(b-a)*w,
 place:'shaft',surface:1840,surfaceAt:()=>1840,beep(){},burst(){},cold:''
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../game/02-hydro.js'),'utf8'),env);
const swimmer=(vx=0,vy=0)=>({x:0,y:2400,h:147,vx,vy,stroke:0});
function run(p,n,x=0,y=0,u=0,v=0,speed=310){
 for(let i=0;i<n;i++){
   p.stroke=Math.max(0,p.stroke-1/120);
   env.swimDrive(p,1/120,x,y,speed,u,v);
   p.x+=p.vx/120;p.y+=p.vy/120
 }
 return p
}
const range=(label,value,min,max)=>assert(value>=min&&value<=max,label+' = '+value);
const start=run(swimmer(),12,1);
range('0.1 s thrust',start.vx,145,210);
range('cruise',run(start,108,1).vx,309,311);
range('fine trim',run(swimmer(),120,.15).vx,46,47);
range('Silvio at full diagonal',run(swimmer(),120,.8,-.6,0,0,335).vx,267,269);
const coast=run(swimmer(310),120);
range('coasting distance',coast.x,75,105);
range('sculling at one second',coast.vx,0,8);
const bank=run(swimmer(310),12,0,-1);
range('bank keeps forward momentum',bank.vx,120,200);
range('bank takes new course',bank.vy,-215,-130);
const stop=run(swimmer(310),6,-1);
assert(stop.x<8&&stop.vx<0,'braking must be faster than releasing');
const dash=run(swimmer(1020),24,1);
range('speed carried out of dash',dash.vx,415,570);
const base=run(swimmer(178,-100),22,.8,.6);
const flow=run(swimmer(245,-371),22,.8,.6,67,-271);
assert(Math.abs(flow.vx-base.vx-67)<1e-8&&Math.abs(flow.vy-base.vy+271)<1e-8,'current should translate the trajectory');
const kick=swimmer(0,123);
env.swimKick(kick,1,0);
assert(kick.vx>500&&kick.vy===123,'a directional kick preserves transverse momentum');
assert(run(kick,20,1).vx>485,'the kick has a thrust phase');
const climb=swimmer();
env.swimKick(climb,0,0);assert(climb.vy<0&&climb.vx===0,'neutral kick should climb');
const breach=swimmer(82,-690);breach.y=1970;
env.swimKick(breach,1,0);assert(breach.vy<=-1000&&breach.vx===82,'keep the surface vault while steering');
console.log('PASS • 120 Hz swim. Coast '+coast.x.toFixed(1)+' px, reverse in ≤50 ms after '+stop.x.toFixed(1)+' px, post-dash '+dash.vx.toFixed(1)+' px/s at 200 ms.');
