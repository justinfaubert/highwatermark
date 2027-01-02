// Shared with tools/light-table.html. Saturation, contrast and exposure,
// in percent. Grade the source once at native resolution, before framing
// or making a registered cut from it. Never filter the UI or the live canvas.
const openingLight=(()=>{
 const grades={
   supperTiles:[71,97,102],bowlVesper:[96,99,105],basinMan:[97,99,102],
   basinAnswer2:[82,98,100],
   basinCat:[93,99,100],bowlLiria:[95,99,100],
   bertaRoom:[84,98,100],bertaDawn:[93,99,100],luceroWater:[87,98,101],luceroDawn:[93,99,100],
   bayNight:[76,98,104],celiaSill:[83,98,102],bellKitchen:[94,98,101],
   roomHem:[75,98,99],seaJar:[93,99,100],
   twoSisters:[83,98,100],pearHands:[81,98,100],pearCelia:[82,98,100],pearRest:[82,98,100],
   pearTesa:[83,98,100],pearPause:[83,98,100],pearAnswer:[83,98,100],
   crossSea:[83,98,99],terraceHouses:[78,97,89],tileSea:[84,98,100],tileRoofs:[85,98,100],tileWork:[86,98,100]
 };
 const filter=([s,c,b])=>'saturate('+s+'%) contrast('+c+'%) brightness('+b+'%)';
 const cache=new Map();
 // A single grade for all exposures of a take. Meter the full final frame.
 const shared={birdyLinen:"pearAnswer",birdyPress:"pearHands",basinAnswer0:"basinAnswer2",basinAnswer1:"basinAnswer2",pearLiftTesa:"pearAnswer",pearLiftCelia:"pearCelia"};
 function get(key){
   const src=art[key],grade=grades[shared[key]||key];
   if(!src||!grade||!src.width)return src;
   const old=cache.get(key);
   if(old?.src===src){cache.delete(key);cache.set(key,old);return old.cv}
   const cv=document.createElement('canvas');cv.width=src.width;cv.height=src.height;
   const q=cv.getContext('2d');
   q.filter=filter(grade);q.drawImage(src,0,0);
   // No reference to a discarded stream asset beyond the current working set.
   if(cache.size>=6)cache.delete(cache.keys().next().value);
   cache.set(key,{src,cv});return cv
 }
 return {get,grades,filter}
})();
