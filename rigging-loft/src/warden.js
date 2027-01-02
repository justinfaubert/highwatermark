// Steel endpoints measured on the three Arsenal paintings, from the sole.
// Left and right attacks share the contact clock and the exact drawing scale.
const wardenScale = .69;
const wardenSteel = {
  high: [111,-219,177,-151],
  mid:  [145,-176,219,-177],
  low:  [120, -92,197, -57]
};

function wardenBlade(foe) {
  const hit = wardenSteel[foe.pose];
  if (!hit || foe.phase < .5 || foe.phase > .6) return null;
  const sx = wardenScale * foe.dir;
  return [foe.x+hit[0]*sx, foe.y+hit[1]*wardenScale,
          foe.x+hit[2]*sx, foe.y+hit[3]*wardenScale];
}

function drawWarden(g, atlas, sprites, foe) {
  const takes = atlas[0].takes;
  const withdraw=foe.yieldStep>0;
  const clip = withdraw?takes.withdraw:takes[foe.pose] || takes.idle;
  const phase=withdraw?foe.yieldStep:foe.phase;
  let i = clip.length-1;
  while (i > 0 && clip[i][0] > phase) i--;
  const id = clip[i][1], a = atlas[id];
  g.save();
  g.translate(foe.x, foe.y);
  g.scale(foe.dir * wardenScale, wardenScale);
  g.imageSmoothingQuality = 'medium';
  g.drawImage(sprites[id], -a.x, -a.y);
  g.restore();
  return id;
}

if(typeof module!=='undefined')module.exports=wardenBlade;
