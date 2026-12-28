// Atlas registration at the soles. Each figure is drawn at 1/3 source scale.
const lirianCast={
 inez:{feet:[175,476,778,1081],base:406,height:135,period:4.6,offset:.31,hold:1.36},
 nico:{feet:[172,473,775,1079],base:827,height:137,period:7.7,offset:3.5,hold:.87},
 alma:{feet:[161,466,770,1075],base:1246,height:137,period:6.1,offset:1.8,hold:1.1}
};
function drawLirian(id,x,ground,face,talking=false){
 const person=lirianCast[id];
 if(!person||!art.lirians)return;
 const {feet,base,height,period,offset,hold}=person;
 // T stops while the text box is up. Only the speaker keeps moving.
 let pose;
 if(talking){
  const beat=(clock+offset)%3.9;
  const lift=id==='nico'?1:2;
  pose=beat<1.34?3:beat<1.78?lift:beat<2.58?3:beat<2.87?lift:beat<3.69?1:lift;
 }else{
  const beat=(T+offset)%period;
  pose=beat<.24?1:beat<.24+hold?2:beat<.54+hold?1:0;
 }
 g.save();
 g.translate(Math.round(x),Math.round(ground));
 if(face<0)g.scale(-1,1);
 g.imageSmoothingEnabled=false;
 g.drawImage(art.lirians,feet[pose]-120,base-height*3,294,height*3,-40,-height,98,height);
 g.restore()
}
