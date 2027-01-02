// The Old Ropewalk · colour and coordinates in the 2172 × 724 painting.
// Only the crests move. The tower, ship and setting sun keep their own
// reflection lanes and each arch interrupts the birds' passage.
const drawTide=(()=>{
  const tau=2*Math.PI, sin=Math.sin, cos=Math.cos;
  let state=13971;
  function unit(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  const water=[], dust=[];
  // x, first open row, spread, warmth, number of broken crests
  for(const [centre,top,width,light,n] of [
    [513,500,32,.78,17],[796,500,23,.41,6],[852,500,17,.38,5],
    [918,496,29,.56,10],[1320,487,65,1,48],[1617,490,19,.68,12],[1645,490,15,.46,7]
  ]){
    for(let i=0;i<n;i++){
      const v=unit(),offset=(unit()+unit()-1)*width*(.57+.58*v);
      water.push({
        x:centre+offset,y:Math.round(top+v*(541-top)),
        length:(2+unit()*7)*(.71+v*.56),a:light*(1-Math.abs(offset)/width*.65),
        phase:unit()*tau,speed:2.7+unit()*2.7,drift:1.4+unit()*2.8
      });
    }
  }
  for(let i=0;i<39;i++) {
    const beam=i<21, y=beam?291+362*unit():205+412*unit();
    dust.push({x:beam?(y-270)*.93+(unit()-.5)*128:158+unit()*1850,y,
      age:unit(),life:4.7+unit()*5.4,size:.65+unit()*.9, a:(beam?.65:.28)*(.55+.45*unit())});
  }

  // A fixed warm core with the moving light confined to the glass.
  function glow(g,x,y,r,a){
    const lens=g.createRadialGradient(x,y,0,x,y,r);
    lens.addColorStop(0,'#fff6b1');
    lens.addColorStop(.27,'#ffb545b8');
    lens.addColorStop(1,'#ff912900');
    g.fillStyle=lens;g.globalAlpha=a;g.fillRect(x-r,y-r,2*r,2*r);
  }
  function lamps(g,t){
    const heat=.5+.24*sin(9*t+.6*sin(3*t))+.16*sin(14*t)+.09*sin(23*t);
    glow(g,175.5,416,21,.12+.28*heat);
    glow(g,175+.7*sin(t*8),416-heat,6,.31+.4*heat);
    // Sun catches the rim of the distant cupola in the left opening.
    const flash=Math.max(0,cos(t*.81-.55))**26;
    if(flash>.008){
      glow(g,516.1,311.9,9,.45*flash);
      g.fillStyle='#fff6b8';g.globalAlpha=.8*flash;g.fillRect(514.8,311.4,2.8,1);
    }
    glow(g,518,336,6,.13+.06*sin(t*3.7));
    glow(g,512.5,453,7,.19+.09*sin(t*4.03+.7));
  }

  // A short burst of asynchronous beats, then gliding on the same air.
  // Wing tips trail the wrists. A low bank turns the far wing edge-on.
  const flight=[[0,0,1,0],[32,11,.79,1.77],[54,-8,.85,3.4],[75,4,.67,5.5]];
  function gulls(g,t){
    const group=1798-37*(t%50);
    if(group<285)return;
    g.save();
    g.beginPath();
    // All three arches cut off the same flight. The west arch has a
    // lower vault, so use its curved silhouette as the gulls climb.
    g.moveTo(382,410);g.lineTo(382,367);
    g.bezierCurveTo(386,308,435,259,516,259);
    g.bezierCurveTo(593,259,642,305,650,367);
    g.lineTo(650,410);g.closePath();
    // Recesses in the capitals and the lip of the east platform.
    g.moveTo(731,442);g.lineTo(731,390);g.lineTo(735,389);g.lineTo(736,377);
    g.lineTo(743,374);g.lineTo(743,358);g.lineTo(1422,358);g.lineTo(1422,375);
    g.lineTo(1429,377);g.lineTo(1429,389);g.lineTo(1434,390);g.lineTo(1434,442);g.closePath();
    g.moveTo(1508,442);g.lineTo(1508,390);g.lineTo(1512,389);g.lineTo(1512,377);
    g.lineTo(1519,375);g.lineTo(1519,358);g.lineTo(1774,358);g.lineTo(1774,375);
    g.lineTo(1780,378);g.lineTo(1780,382);g.lineTo(1738,384);g.lineTo(1736,387);
    g.lineTo(1736,397);g.lineTo(1740,398);g.lineTo(1740,442);g.closePath();
    g.clip();
    for(const [gap,offset,size,p] of flight){
      const x=group+gap+5*sin(.73*t+p);
      const climb=Math.max(0,Math.min(1,(883-x)/302));
      const y=397+offset+11*sin(x*.009)+5*sin(t*.88+p)-66*climb*climb*(3-2*climb);
      const beating=Math.max(0,sin(1.37*t+p*.38));
      const phase=t*(16+p*.25)+p, roll=sin(.63*t+p)*.24;
      const lift=beating*cos(phase);
      g.save();g.translate(x,y+.47*lift);
      g.scale(size,size);g.rotate(roll*.55);
      for(const side of [-1,1]){
        const far=side===1;
        const span=side*(far?5.3:6.6)*(1-.24*Math.abs(lift));
        const elbow=-1.4-2.45*lift+side*roll*3;
        const tip=elbow+.91-2.72*beating*cos(phase-.58)+side*roll*2;
        g.fillStyle=far?'#57406a':'#392747';g.globalAlpha=.91;
        g.beginPath();g.moveTo(-.9,0);
        g.lineTo(span*.53,elbow-.5);g.lineTo(span,tip);
        g.lineTo(span*.46,elbow+.74);g.lineTo(.95,.7);g.fill();
      }
      g.fillStyle='#392342';g.fillRect(-2.5,-.34,5,1.32);
      g.fillStyle='#ffb376';g.globalAlpha=.71;g.fillRect(-2.55,-.68,1.92,.57);
      g.restore();
    }
    g.restore();
  }

  return function drawTide(g,t){
    g.save();g.scale(1.4,1.4);
    gulls(g,t);
    lamps(g,t);
    g.fillStyle='#fff2a7';
    for(const w of water) {
      const pulse=.5+.5*sin(w.phase+w.speed*t+.69*sin(t*1.6-w.y));
      if(pulse<.42)continue;
      const a=pulse*pulse*pulse*w.a, dx=w.drift*cos(t*1.95+w.phase);
      const x=w.x+dx, width=w.length*pulse;
      g.globalAlpha=.26*a;
      g.fillRect(x-width*.45,w.y,width,1.2);
      g.globalAlpha=.64*a;
      g.fillRect(x-width*.17,w.y,width*.42,.95);
    }
    g.fillStyle='#ffdda3';
    for(const d of dust){
      const phase=(t/d.life+d.age)%1, h=sin(phase*Math.PI);
      if(h<.22)continue;
      const x=d.x+29*phase+4*sin(phase*tau+d.age*5);
      const y=d.y-22*phase+2.5*sin(phase*tau*2+d.age*7);
      g.globalAlpha=d.a*h*h*(.72+.28*sin(t*3+d.x));
      g.fillRect(x,y,d.size,d.size);
    }
    g.restore();
  };
})();
