// The only light painted over the figures comes from moving steel and
// collisions. Draw the narrow edge last, leaving faces and the hands clear.
function lightSteel(g,game,p){
  const {s,foe:w,fx}=game;
  g.save();g.globalCompositeOperation='lighter';
  function star(x,y,r,col,angle){
    g.save();g.translate(x,y);g.rotate(angle);
    const aura=g.createRadialGradient(0,0,0,0,0,r);
    aura.addColorStop(0,col+'ea');aura.addColorStop(.25,col+'55');aura.addColorStop(1,col+'00');
    g.fillStyle=aura;g.fillRect(-r,-r,r*2,r*2);
    g.fillStyle=col;g.beginPath();
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,R=j%2?r*.08:j%4?r*.58:r;
      g.lineTo(Math.cos(a)*R,Math.sin(a)*R);
    }
    g.fill();g.restore();
  }
  function streak(x,y,u,v,r,col){
    const k=r/Math.max(1,Math.hypot(x-u,y-v)),dx=(v-y)*k,dy=(x-u)*k;
    g.fillStyle=col;g.beginPath();g.moveTo(x,y);
    g.lineTo(.34*x+.66*u+dx,.34*y+.66*v+dy);g.lineTo(u,v);
    g.lineTo(.34*x+.66*u-dx,.34*y+.66*v-dy);g.fill();
  }
  if(s.duel&&!s.win&&!w.feint&&w.pose in wardenSteel&&w.phase>.30&&w.phase<.5){
    const u=(w.phase-.3)*5;
    star(w.x+w.dir*49,w.y-(w.pose==='high'?174:w.pose==='low'?70:130),Math.sin(u*Math.PI)*18,'#ff9d41',u*.6-.65);
  }
  const a=s.age;
  if(w.yieldStep&&w.yieldStep>=18/22){
    // The boot stops before the buckler. A short scrape follows the heel.
    const t=(w.yieldStep*22-18)/5;
    for(let i=0;i<4;i++)streak(w.x-w.dir*44,w.y-2,
      w.x-w.dir*(46+t*(i*9+11)),w.y-2-(i*2+3)*Math.sin(t*3),1-t,'#ffcc877b');
  }
  if(s.action==='cut'||s.action==='air'||s.action==='plunge'){
    const d=s.dir;
    const trail=(t,from,via,to,r)=>{
      if(t<0||t>=1)return;
      g.save();g.translate(p.x,p.y);g.scale(d,1);
      const arc=u=>[0,1].map(j=>from[j]*(1-u)**2+2*via[j]*u*(1-u)+to[j]*u**2);
      const f=Math.min(1,t*2.65),l=t*t;
      for(let n=0;n<18;n++){
        const u=l+(f-l)*n/18,b=arc(u),c=arc(l+(f-l)*(n+1)/18);
        const w=(1-t)*Math.sin(n*Math.PI/18);
        for(const [offset,width,col]of [[0,1,'#78ceff48'],[0,.25,'#fffadcde'],[-5,.09,'#b6ffff9c']]){
          g.lineWidth=Math.max(.35,width*w*r);
          g.strokeStyle=col;g.beginPath();g.moveTo(b[0]+offset,b[1]);g.lineTo(c[0]+offset,c[1]);g.stroke();
        }
      }
      const [x,y]=arc(f);
      star(x,y,9*(1-t),'#abfaff',-.38);
      g.restore();
    };
    // Coordinates in the same side camera as the painted keys. Light
    // follows the point through contact, with a short wake AFTER it passes.
    if(s.action==='cut'){
      if(!s.index){
        if(s.draw&&a>=5&&a<=12){
          const t=(a-5)/7;
          star(p.x+d*(s.take?-12+22*t:1),p.y-91,Math.sin(Math.PI*t)*11,'#ffdc86',t*2);
        }
        if(s.answer){
          trail((a-2)/15,[22,-171],[66,-206],[123,-121],8);
          if(a>=11&&a<=20)star(p.x+125*d,p.y-122,Math.sin((a-11)*Math.PI/9)*10,'#a8ffff',-.27);
        }else trail((a-12)/13,[60,-77],[105,-103],[132,-118],6);
      }else if(s.index===1&&s.volte){
        trail((a-13)/22,[81,-18],[157,-48],[105,-150],10);
      }else if(s.index===1){
        trail((a-18)/23,[91,-4],[145,-59],[97,-168],14);
        const t=(a-13)/13;
        if(t>0&&t<1){
          // Just the point scoring the floor on the pickup.
          const x=p.x+d*90,y=p.y-2;
          for(let n=0;n<4;n++)streak(x,y,x-d*(8+n*6)*t,y-(n*7+5)*4*t*(1-t),1-t,'#ffd687d6');
        }
      }else{
        trail((a-21)/23,[-54,-170],[50,-289],[121,-105],20);
      }
    }else trail((a-9)/20,[108,-147],[142,-75],[73,-39],11);
  }
  for(const f of fx){
    const t=f.life/120,k=f.kind,ice=k==='parry',big=k==='break'||ice;
    const col=ice?'#93efff':k==='hurt'?'#e55339':'#ffc05b';
    if(t<.112)star(f.x,f.y,(1-t/.112)*(big?51:28),col,-.6*f.d+1.6*t);
    for(let j=1;j<(big?31:15);j++){
      const age=t/(.105+.276*(j*.618%1));if(age>=1)continue;
      const a=j*2.4+f.n*1.8,v=125+384*(j*.479%1);
      const u=Math.cos(a)*v+f.d*42,h=Math.sin(a)*v-73;
      const x=f.x+u*t,y=f.y+h*t+498*t*t;
      const l=(1-age)*.07;
      streak(x-u*l,y-(h+t*996)*l,x,y,1.56*(1-age),j%4?col:'#fffcd9');
    }
  }
  g.restore();
}
function duelPanel(g,game,pad,demo,touch=false){
  const {s,foe:w}=game;
  if(!s.duel)return;
  g.save();
  const z=g.canvas.width/1280;g.setTransform(z,0,0,z,0,0);
  const fog=g.createLinearGradient(0,0,0,120);
  fog.addColorStop(0,'#110818dc');fog.addColorStop(1,'#170f2600');
  g.fillStyle=fog;g.fillRect(0,0,1280,120);
  function row(x,dir,label,n,left,color){
    g.save();g.translate(x,35);g.textAlign=dir===1?'left':'right';
    g.fillStyle='#ffe4b5';g.font='17px Georgia,serif';
    g.shadowColor='#130d17';g.shadowBlur=4;g.fillText(label,0,0);
    g.translate(0,12);g.scale(dir,1);
    g.shadowBlur=0;
    for(let i=0;i<n;i++){
      const l=216/n,xx=i*l;
      g.beginPath();g.moveTo(xx,0);g.lineTo(xx+l-3,0);g.lineTo(xx+l-9,8);g.lineTo(xx-6,8);
      g.closePath();g.fillStyle=i<left?color:'#1f1122';g.fill();g.strokeStyle='#efbe85';g.stroke();
    }
    if(dir===1){
      for(let i=0;i<2;i++){
        g.fillStyle=s.guard>i?'#b6eaea':'#452f3f';g.fillRect(i*36-5,14,32,3);
      }
    }
    g.restore();
  }
  row(42,1,'C E L I A',3,s.hp,'#db4749');
  row(1238,-1,'T H E   R E D   P L U M E',7,w.hp,'#ca7836');
  g.textAlign='center';g.fillStyle='#ffe7ba';g.shadowBlur=5;g.shadowColor='#190e20';
  g.font='15px Georgia,serif';
  g.fillText((demo?'PERFORMANCE    ·    ':'')+['I    /    THE POINT','II    /    THE SECOND INTENTION','III    /    THE FALSE BEAT','IV    /    THE MEASURE'][s.round],640,41);
  if(s.win){
    const y=177;
    const wash=g.createLinearGradient(315,0,965,0);
    ['#170a2000','#170a20df','#170a20ef','#170a20df','#170a2000'].forEach((c,i)=>wash.addColorStop(i*.25,c));
    g.fillStyle=wash;g.fillRect(315,y-49,650,91);
    g.fillStyle='#ffe1ad';g.font='italic 32px Georgia,serif';
    g.fillText(s.win<0?'Celia yields':s.coached?'End of practice':s.hp===3?'Untouched':'The Warden yields',640,y-6);
    g.font='17px Georgia,serif';g.fillStyle='#fff3d6';
    g.fillText((touch?'Duel':pad?'R3':'Enter')+'    ·    '+(s.coached?'Try it yourself':s.win<0?'Another pass':s.round===3?'Return to the first bout':'Next bout'),640,y+23);
  }
  g.restore();
}
