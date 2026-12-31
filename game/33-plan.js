function fortHUD(){
 const f=arc.fort;
 if(f.charter){pix('Free port',480,29,3,cold);return}
 const danger=yard().alarm,quiet=yard().cut;
 const title=danger?'Alarm':quiet?'Line cut':f.surf?'Surf':'Watch';
 const col=danger?red:quiet||f.surf?cold:gold;
 const x=336,w=288;
 peg(x-8,10,w+16,60,'#03071fdf');
 pix((quietStory()?'':garrison()+' left   /   ')+title,480,19,2,col);
 line(x,48,x+w,48,'#616077',3);
 for(const e of list)if(!quietStory()&&!e.dead){
   const u=x+Math.round(e.x*w/span());
   peg(u-2,44,5,9,e.seen?red:e.captain?gold:cream)
 }
 gem(x+hero.x*w/span(),48,7,cold);
 const progress=T%9.6/9.6;
 peg(x,61,w,3,'#303752');peg(x+213,61,75,3,'#197b98');peg(x,61,w*progress,3,cold);
 if(mode!=='play')return;
 const action=cupAction();
 peg(641,14,150,40,'#070925dd');
 if(action)drawCup(661,46,action==='Douse');else saltIcon('coin',663,33,.81);
 pix(action?(wasTouch?'':controller?'Back ':'R ')+action:wasTouch?'Throw':controller?'Back':'R Toss',732,27,2,action?cold:gold);
 choiceRects.push([638,9,154,49,()=>press.add('register')]);
 if(f.sack)saltIcon('salt',693,81);
 if(worn('felt'))saltIcon('felt',741,81);
 if(worn('pelican'))saltIcon('eye',789,81)
}
function fortMap(){
 const f=arc.fort;
 dark(.65);box(39,28,882,664,'#070d25fa','#8b9fb9');
 pix('Fort Serein',480,56,4,gold);
 write(f.charter||!garrison()?fortTask():shiftGuide(),480,114,23,cream,'center',812);
 for(const [i,id] of ['saltPans','weighHouse'].entries()){
   const x=77+410*i,r=rooms[id],row=f[id];
   const name=i?'Weigh House':'Salt Pans';
   pix(name+'   '+(f.charter?'Open':fortLeft(id)+' left'),x+183,153,2,id===place?gold:dim);
   box(x,179,386,118,'#060922',id===place?cold:'#55496d');
   const px=u=>x+9+Math.round(u*.19),py=v=>Math.round(186+v*.154);
   for(const [a,b,y] of r.platforms)line(px(a),py(y),px(b),py(y),'#947b70',3);
   if(!f.charter){
     for(let j=0;j<duties[id].length+Number(row.alarm);j++){
       if(row.out[j])continue;
       let [u,v]=duties[id][j]||[1790,610];
       const e=place===id?list[j]:row.posted?.[j];
       if(e){u=e.x;v=e.floor}
       gem(px(u),py(v)-8,5,red)
     }
     if(!row.cut&&!row.alarm)saltIcon('bell',px(i?960:1194),202,.59)
   }
   if(!i&&!flags.felt)saltIcon('felt',px(225),234,.64);
   if(i&&!flags.pelican)saltIcon('eye',px(1348),233,.62);
   if(place===id)gem(px(hero.x),py(hero.y)-6,7,cold)
 }
 pix(f.quiet+' quiet   '+f.spotted+' seen   '+(anyAlarm()?'Alarm raised':'No alarm')+'   '+coins+' G',480,316,2,cold);
 const key=wasTouch?'Use':controller?'Y':'E',coin=wasTouch?'Tap coin':controller?'Back':'R';
 const guide=f.charter?[
  f.charter==='boat'?'The fleet pays 18 G per new route to a holder of a net share.':'Alma packs one heart for the first wound of each hostile room.',
  'A salt boat sails from the red pennant to the Orpheum once visited.',
  flags.mantle?'Mantle equipped. Kick off the outside walls of the Arcade.':'The mantle went to the reserve when the bell rang.',
  'Unopened chests can still be looted. Take the desk boat back.'
 ]:[
  'Down to hide at blue crates. Up climbs brass. Jump kicks away.',
  'Hold '+key+' from behind or above. Pull back to drag while binding.',
  coin+' tosses 1 G. Surf masks noise. Cut the line or use surf for the captain.',
  flags.cup?'Crouch + '+coin+' to fill at the Salt Pans in surf, then toss to douse a lamp.':
    'Take the payroll without killing any of the ten or being seen. That earns the mantle.'
 ];
 for(let i=0;i<4;i++)write(guide[i],480,367+32*i,21,cream,'center',805);
 for(const [i,kind,name,has] of [[0,'felt','Felt soles',flags.felt],[1,'eye','Pelican Eye',flags.pelican],[2,'mantle','Mantle',flags.mantle]]){
   const x=145+i*262;
   g.save();if(!has)g.globalAlpha=.42;saltIcon(kind,x,523);g.restore();
   pix(name,x+25,517,2,has?gold:dim,'left')
 }
 const labels=['Resume',muted?'Sound off':'Sound on','Recover','Quit',f.charter?'Town':'Reset'];
 labels.forEach((l,i)=>btn(l,151+pauseSlot(i)*164,581,149,47,menuIndex===i,()=>actPause(i),2));
 write([hero.bind?'Resume with '+key+' held to keep your grip.':'Resume the crossing.','Toggle sound.','Return to this entrance. Downed guards stay down.','Unsaved progress will be lost.',f.charter?'Sail back to Santa Liria.':'Offer to restart both patrols with loot kept.'][menuIndex],584,660,21,dim,'center',548)
}
